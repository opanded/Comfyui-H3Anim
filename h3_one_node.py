import datetime
import inspect
import json
import os
import random
import re
import shutil
import time
import uuid
import comfy.model_management as mm
import folder_paths
import nodes
import torch
import torch.nn.functional as F
from PIL import Image

from .matting import compute_rgba_frames, stabilize_and_pack, tensor_to_pil_rgba

_PRESETS_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "presets.json")
_MAX_HISTORY = 0  # 0 = 不设上限；如需自动清理改回正整数（标星记录始终受保护）

_RAW_VIDEO_CACHE: dict[tuple, torch.Tensor] = {}
_LAST_RAW_FOR_NODE: dict[str, torch.Tensor] = {}
_STUDIO_RGBA_CACHE: dict[str, torch.Tensor] = {}
_BATCH_CACHE: dict[str, list[dict]] = {}
# node_id -> history_id：历史已按缩略图载入浏览，全尺寸张量尚未读盘（首次导出/重抠时再读）
_PENDING_HISTORY: dict[str, str] = {}

_CACHE_CAP = 12  # 全帧缓存每类上限（批量 10 + 余量），长会话/多节点防止 RAM 无限增长


def _cache_put(store: dict, key: str, value):
    store[key] = value
    while len(store) > _CACHE_CAP:
        for k in list(store.keys()):
            if k != key:
                del store[k]
                break
        else:
            break

# Persistent Model Cache
_MODEL_CACHE: dict[str, tuple] = {}

_LOOP_RULE_TEXT = (
    "The clip forms a strict seamless cycle: <Subject 1> begins at frame 1 in a clean starting phase, "
    "completes whole motion cycles within the clip, and returns on the final frame to the exact same "
    "limb placement, torso angle, head orientation, and silhouette as frame 1, with hair and clothing "
    "settled back to their starting positions, so the first and last frames are identical and the end "
    "loops seamlessly back to the start."
)

# 少步蒸馏配方（本地已验证的组合，来自 舞蹈动链_H3_4步8步 / PikaH3 工作流）
# lora = 文件名子串匹配；steps/sampler/scheduler 覆盖手动设置；CFG 恒为 1.0（蒸馏模型无负向）
TURBO_RECIPES: dict[str, dict | None] = {
    "manual": None,
    "l2v_ref2v_4": {
        "label": "lightx2v 4步 · Ref2VA",
        "lora": "ref2v_lightx2v_turbo_4step",
        "steps": 4, "sampler": "euler", "scheduler": "simple",
    },
    "l2v_fl2v_4": {
        "label": "lightx2v 4步 · FL2VA",
        "lora": "fl2v_lightx2v_turbo_4step",
        "steps": 4, "sampler": "euler", "scheduler": "simple",
    },
    "l2v_fl2v_8": {
        "label": "lightx2v 8步 · FL2VA",
        "lora": "fl2v_lightx2v_turbo_8step",
        "steps": 8, "sampler": "euler", "scheduler": "simple",
    },
    "pika_ref2va_6": {
        "label": "Pika Flex 6步 · Ref2VA",
        "lora": "pika_h3_flex_ref2va",
        "steps": 6, "sampler": "lcm", "scheduler": "simple",
    },
    # pi-H3（LakonLab，需 ComfyUI-piFlow 节点 + pi-H3 适配器）：
    # 适配器只在官方 fl2va base 上训练 → 强制 unet；DWD 直接预测像素，免 VAE 解码；
    # 走 pi-Flow Scheduler（BasicScheduler 表达不了其时间表）；官方建议 dense 或 Spark 稀疏注意力
    "pih3_dwd_2": {
        "label": "pi-H3 2步 DWD（免VAE）",
        "lora": "pi_h3_1_5_2step_dwd_adapter_int8_convrot",
        "unet": "minimax_h3_fl2va_pruned_int8_convrot",
        "steps": 2, "sampler": "euler", "scheduler": "piflow",
        "loader": "lakonlab", "sigma_shift": (12.0, 3.0), "dense": True, "dwd": True,
    },
    "pih3_dwd_4": {
        "label": "pi-H3 4步 DWD（免VAE）",
        "lora": "pi_h3_1_5_4step_dwd_adapter_int8_convrot",
        "unet": "minimax_h3_fl2va_pruned_int8_convrot",
        "steps": 4, "sampler": "euler", "scheduler": "piflow",
        "loader": "lakonlab", "sigma_shift": (12.0, 3.0), "dense": True, "dwd": True,
    },
}


def _load_unet(unet_name: str):
    (base_model,) = _call_core("UNETLoader", unet_name=unet_name, weight_dtype="default")
    return base_model.clone()


def _get_cached_clip(clip_name: str):
    cached = _MODEL_CACHE.get("clip")
    if cached and cached[0] == clip_name:
        return cached[1]
    (clip,) = _call_core("CLIPLoader", clip_name=clip_name, type="minimax", device="default")
    _MODEL_CACHE["clip"] = (clip_name, clip)
    return clip


def _get_cached_vae(vae_name: str):
    cached = _MODEL_CACHE.get("vae")
    if cached and cached[0] == vae_name:
        return cached[1]
    (vae,) = _call_core("VAELoader", vae_name=vae_name)
    _MODEL_CACHE["vae"] = (vae_name, vae)
    return vae


def _get_cached_bg_model(bg_removal_model: str):
    cached = _MODEL_CACHE.get("bg")
    if cached and cached[0] == bg_removal_model:
        return cached[1]
    (bg_model,) = _call_core("LoadBackgroundRemovalModel", bg_removal_name=bg_removal_model)
    _MODEL_CACHE["bg"] = (bg_removal_model, bg_model)
    return bg_model


_RMBG3_LABEL = "rmbg3 (Fibo 2.0 alpha matte)"
_RMBG3_UNET = "rmbg3_int8_convrot.safetensors"
_RMBG3_CLIP = "qwen3vl_4b_int8_convrot.safetensors"
_RMBG3_VAE = "flux2-vae.safetensors"
_RMBG3_INSTRUCTION = (
    '{"edit_instruction": "Generate a detailed grayscale alpha matte. Map the opaque foreground to white '
    'and the background to black. Produce soft, anti-aliased grayscale gradients at the edges of the subject '
    'to represent fine details and transparency."}'
)


def _rmbg3_available() -> bool:
    for node in ("TextEncodeFibo2", "KSampler", "VAEDecode", "ImageToMask"):
        if node not in nodes.NODE_CLASS_MAPPINGS:
            return False
    try:
        return (
            _RMBG3_UNET in folder_paths.get_filename_list("diffusion_models")
            and _RMBG3_CLIP in folder_paths.get_filename_list("text_encoders")
            and _RMBG3_VAE in folder_paths.get_filename_list("vae")
        )
    except Exception:
        return False


def _get_rmbg3_parts():
    cached = _MODEL_CACHE.get("rmbg3")
    if cached:
        return cached
    (unet,) = _call_core("UNETLoader", unet_name=_RMBG3_UNET, weight_dtype="default")
    (clip,) = _call_core("CLIPLoader", clip_name=_RMBG3_CLIP, type="fibo2", device="default")
    (vae,) = _call_core("VAELoader", vae_name=_RMBG3_VAE)
    parts = (unet, clip, vae)
    _MODEL_CACHE["rmbg3"] = parts
    return parts


def _rmbg3_masks(images: torch.Tensor) -> torch.Tensor:
    unet, clip, vae = _get_rmbg3_parts()
    masks = []
    for i in range(images.shape[0]):
        frame = images[i : i + 1, ..., :3].cpu()
        positive, negative, latent = _call_core(
            "TextEncodeFibo2",
            clip=clip,
            prompt=_RMBG3_INSTRUCTION,
            negative_prompt="",
            vae=vae,
            images={"image_1": frame},
            width=0,
            height=0,
            batch_size=1,
        )
        (samples,) = _call_core(
            "KSampler",
            model=unet,
            seed=42,
            steps=4,
            cfg=1.0,
            sampler_name="euler",
            scheduler="simple",
            positive=positive,
            negative=negative,
            latent_image=latent,
            denoise=1.0,
        )
        (matte,) = _call_core("VAEDecode", samples=samples, vae=vae)
        (mask,) = _call_core("ImageToMask", image=matte, channel="red")
        masks.append(mask)
    return torch.cat(masks, dim=0)


def _slugify(text: str, fallback: str = "asset") -> str:
    s = re.sub(r"[^a-zA-Z0-9_-]+", "_", (text or "").strip().lower()).strip("_")
    return s or fallback


def _mirror_action_name(action: str) -> str:
    tokens = _slugify(action, "anim").split("_")
    swap = {
        "right": "left", "left": "right",
        "se": "sw", "sw": "se",
        "ne": "nw", "nw": "ne",
        "e": "w", "w": "e",
    }
    new_tokens = [swap.get(t, t) for t in tokens]
    if new_tokens == tokens:
        return f"{'_'.join(tokens)}_flipped"
    return "_".join(new_tokens)


# --- DISK-BASED PERSISTENT HISTORY ---

def export_history_sequence(history_id: str, out_root: str = "") -> dict:
    """把一条历史动画导出为全尺寸 RGBA PNG 序列（供 H3 Character Studio 等外部管线导入）。

    优先用已抠像的 matted.pt；延迟抠像条目则就地跑键控补出 alpha。
    返回 {paths, frames, width, height, fps, label, preset}。
    """
    hdir = _history_dir()
    entry = next((e for e in _read_history_index() if e.get("id") == history_id), None)
    if not entry:
        raise ValueError(f"History entry not found: {history_id}")
    folder = os.path.join(hdir, history_id)
    matted_p = os.path.join(folder, "matted.pt")
    raw_p = os.path.join(folder, "raw.pt")
    if os.path.isfile(matted_p):
        rgba = _load_pt(matted_p).float() / 255.0
    elif os.path.isfile(raw_p):
        raw = _load_pt(raw_p).float() / 255.0
        rgba, _ = compute_rgba_frames(
            images=raw, external_mask=None, bg_mode="auto_border",
            custom_hex="#ffffff", key_tolerance=0.16, edge_softness=0.08,
            spill_suppression=0.5, protect_interior=True, alpha_erode_px=0)
        rgba = rgba.detach().cpu().clamp(0.0, 1.0)
    else:
        raise ValueError("No frame tensors on disk for this entry")
    root = out_root or os.path.join(folder_paths.get_output_directory(), "H3Anim", "export", history_id)
    os.makedirs(root, exist_ok=True)
    paths = []
    for i in range(int(rgba.shape[0])):
        fp = os.path.join(root, f"{i:05d}.png")
        tensor_to_pil_rgba(rgba[i]).save(fp, format="PNG")
        paths.append(fp)
    label = f"{entry.get('asset_name', '')}/{entry.get('action_tag', '')}".strip("/")
    return {
        "paths": paths,
        "frames": len(paths),
        "width": int(rgba.shape[2]),
        "height": int(rgba.shape[1]),
        "fps": 12,  # H3Anim 管线默认帧率（历史条目不存 fps）
        "label": label,
        "preset": entry.get("prompt_preset", ""),
    }


def _history_dir() -> str:
    # ComfyUI wipes temp/ on startup and shutdown, so history must live under
    # output/ (served by /view with type=output) to survive server restarts.
    d = os.path.join(folder_paths.get_output_directory(), "H3Anim", "history")
    os.makedirs(d, exist_ok=True)
    return d


def _read_history_index() -> list[dict]:
    idx_path = os.path.join(_history_dir(), "index.json")
    try:
        with open(idx_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, list):
            return data
    except Exception:
        pass
    return []


def _write_history_index(items: list[dict]):
    idx_path = os.path.join(_history_dir(), "index.json")
    with open(idx_path, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2)


def _save_to_history(raw_images: torch.Tensor, matted_rgba: torch.Tensor | None, meta: dict, thumb_files: list[dict], src_w: int, src_h: int, scale: float) -> dict:
    hdir = _history_dir()
    items = _read_history_index()
    hid = f"{int(time.time())}_{uuid.uuid4().hex[:6]}"
    item_folder = os.path.join(hdir, hid)
    os.makedirs(item_folder, exist_ok=True)

    # Save compact tensors directly on disk (CPU)
    raw_u8 = (raw_images.detach().cpu().clamp(0.0, 1.0) * 255.0).round().to(torch.uint8)
    torch.save(raw_u8, os.path.join(item_folder, "raw.pt"))

    if matted_rgba is not None:
        matted_u8 = (matted_rgba.detach().cpu().clamp(0.0, 1.0) * 255.0).round().to(torch.uint8)
        torch.save(matted_u8, os.path.join(item_folder, "matted.pt"))

    # Save summary thumbnail
    mid = int(raw_images.shape[0]) // 2
    pil = tensor_to_pil_rgba(raw_images[mid, ..., :3])
    pil.thumbnail((192, 192), Image.Resampling.BILINEAR)
    thumb_name = f"thumb_{hid}.jpg"
    pil.save(os.path.join(hdir, thumb_name), format="JPEG", quality=86)

    # Copy frame preview pngs so they remain available offline
    temp_dir = folder_paths.get_temp_directory()
    stored_previews = []
    for tf in thumb_files:
        src_path = os.path.join(temp_dir, tf["subfolder"], tf["filename"])
        dst_path = os.path.join(item_folder, tf["filename"])
        if os.path.isfile(src_path):
            shutil.copyfile(src_path, dst_path)
            stored_previews.append({
                "filename": tf["filename"],
                "subfolder": os.path.join("H3Anim", "history", hid).replace("\\", "/"),
                "type": "output"
            })

    entry = {
        "id": hid,
        "created_at": datetime.datetime.now().strftime("%H:%M:%S"),
        "asset_name": meta.get("asset_name", "character"),
        "action_tag": meta.get("action_tag", "anim"),
        "prompt_preset": meta.get("prompt_preset", ""),
        "prompt": meta.get("prompt", ""),
        "seed": int(meta.get("seed", 0)),
        "frames": int(raw_images.shape[0]),
        "width": src_w,
        "height": src_h,
        "thumb_scale": scale,
        "thumb_file": thumb_name,
        "preview_frames": stored_previews,
        "matted": matted_rgba is not None,
        "starred": False,
    }
    items.insert(0, entry)

    # Prune old history entries — starred items are protected; skipped when unlimited
    while _MAX_HISTORY > 0 and len(items) > _MAX_HISTORY:
        victim_idx = None
        for i in range(len(items) - 1, -1, -1):
            if not items[i].get("starred"):
                victim_idx = i
                break
        if victim_idx is None:
            break  # everything starred: keep all
        old = items.pop(victim_idx)
        old_folder = os.path.join(hdir, old.get("id", ""))
        if os.path.isdir(old_folder):
            shutil.rmtree(old_folder, ignore_errors=True)
        old_th = os.path.join(hdir, old.get("thumb_file", ""))
        if os.path.isfile(old_th):
            try:
                os.remove(old_th)
            except OSError:
                pass

    _write_history_index(items)
    return entry


def list_history() -> list[dict]:
    hdir = _history_dir()
    items = _read_history_index()
    valid = [it for it in items if os.path.isdir(os.path.join(hdir, it.get("id", "")))]
    if len(valid) != len(items):
        valid_ids = {it.get("id") for it in valid}
        dropped = [it.get("id", "?") for it in items if it.get("id") not in valid_ids]
        print(f"[H3Anim] history: dropped {len(dropped)} entries with missing folders: {dropped}")
        _write_history_index(valid)
    _cleanup_orphans(hdir, valid)
    return valid


def _cleanup_orphans(hdir: str, valid: list[dict]) -> None:
    """清理 index 之外的残留（崩溃留下的孤儿文件夹/缩略图），只动超过 10 分钟的，
    避免与正在进行的 _save_to_history 竞态。"""
    known_ids = {it.get("id") for it in valid}
    known_thumbs = {it.get("thumb_file") for it in valid}
    now = time.time()
    try:
        names = os.listdir(hdir)
    except OSError:
        return
    for name in names:
        p = os.path.join(hdir, name)
        try:
            if now - os.path.getmtime(p) <= 600:
                continue
            if os.path.isdir(p) and name not in known_ids:
                shutil.rmtree(p, ignore_errors=True)
                print(f"[H3Anim] history: removed orphan folder {name}")
            elif name.startswith("thumb_") and name.endswith(".jpg") and name not in known_thumbs:
                os.remove(p)
                print(f"[H3Anim] history: removed orphan thumb {name}")
        except OSError:
            pass


def toggle_history_star(history_id: str, starred: bool | None = None) -> dict:
    """Star/unstar a history entry. starred=None flips the current value."""
    items = _read_history_index()
    entry = next((it for it in items if it.get("id") == history_id), None)
    if not entry:
        raise ValueError("History entry not found.")
    entry["starred"] = (not entry.get("starred")) if starred is None else bool(starred)
    # starred items float to the top (stable: keep relative order otherwise)
    items.sort(key=lambda it: 0 if it.get("starred") else 1)
    _write_history_index(items)
    return {"id": history_id, "starred": entry["starred"]}


def _forget_history_refs(history_id: str) -> None:
    """删除记录后清掉指向它的懒加载锚点，避免后续 ensure 去读已消失的文件。"""
    for nid, hid in list(_PENDING_HISTORY.items()):
        if hid == history_id:
            _PENDING_HISTORY.pop(nid, None)


def delete_history_item(history_id: str):
    hdir = _history_dir()
    items = _read_history_index()
    kept = []
    for it in items:
        if it.get("id") == history_id:
            old_folder = os.path.join(hdir, it.get("id", ""))
            if os.path.isdir(old_folder):
                shutil.rmtree(old_folder, ignore_errors=True)
            old_th = os.path.join(hdir, it.get("thumb_file", ""))
            if os.path.isfile(old_th):
                try:
                    os.remove(old_th)
                except OSError:
                    pass
        else:
            kept.append(it)
    _write_history_index(kept)
    _forget_history_refs(history_id)


def clear_history(keep_starred: bool = False):
    if not keep_starred:
        for it in _read_history_index():
            delete_history_item(it.get("id", ""))
        return
    hdir = _history_dir()
    kept = []
    for it in _read_history_index():
        if it.get("starred"):
            kept.append(it)
            continue
        old_folder = os.path.join(hdir, it.get("id", ""))
        if os.path.isdir(old_folder):
            shutil.rmtree(old_folder, ignore_errors=True)
        old_th = os.path.join(hdir, it.get("thumb_file", ""))
        if os.path.isfile(old_th):
            try:
                os.remove(old_th)
            except OSError:
                pass
        _forget_history_refs(it.get("id", ""))
    _write_history_index(kept)


def _load_pt(path: str) -> torch.Tensor:
    try:
        return torch.load(path, map_location="cpu", weights_only=True)
    except TypeError:
        return torch.load(path, map_location="cpu")


def _ensure_full_for_node(node_id: str) -> None:
    """历史载入只读缩略图；首次导出 / 重抠 / 自动循环时才把全尺寸张量从磁盘读回。

    单条历史 raw.pt+matted.pt 约 400MB（float 化后 ~1.6GB 内存），浏览不应付这个代价。
    """
    hid = _PENDING_HISTORY.get(node_id)
    if not hid:
        return
    need_mat = node_id not in _STUDIO_RGBA_CACHE
    need_raw = node_id not in _LAST_RAW_FOR_NODE
    if not need_mat and not need_raw:
        _PENDING_HISTORY.pop(node_id, None)
        return
    folder = os.path.join(_history_dir(), hid)
    t0 = time.perf_counter()
    loaded = []
    if need_mat:
        p = os.path.join(folder, "matted.pt")
        if os.path.isfile(p):
            _cache_put(_STUDIO_RGBA_CACHE, node_id, _load_pt(p).float() / 255.0)
            loaded.append("matted")
        else:
            # 延迟抠像条目：盘上无 matted.pt → 占位 = raw + alpha=1，导出/重抠时就地补模型抠像
            pr = os.path.join(folder, "raw.pt")
            if not os.path.isfile(pr):
                raise ValueError("Cached history files no longer exist on disk.")
            raw_t = _load_pt(pr).float() / 255.0
            _cache_put(_LAST_RAW_FOR_NODE, node_id, raw_t)
            _cache_put(_STUDIO_RGBA_CACHE, node_id, _normalize_rgba(raw_t))
            need_raw = False
            loaded.append("raw+placeholder")
    if need_raw:
        p = os.path.join(folder, "raw.pt")
        if os.path.isfile(p):
            _cache_put(_LAST_RAW_FOR_NODE, node_id, _load_pt(p).float() / 255.0)
            loaded.append("raw")
    _PENDING_HISTORY.pop(node_id, None)
    print(f"[H3Anim] lazy-loaded full frames ({', '.join(loaded) or 'none'}) "
          f"for history {hid} in {time.perf_counter() - t0:.1f}s")


def load_history_into_node(node_id: str, history_id: str, cfg: dict) -> dict:
    hdir = _history_dir()
    items = _read_history_index()
    entry = next((it for it in items if it.get("id") == history_id), None)
    if not entry:
        raise ValueError("History entry not found.")

    item_folder = os.path.join(hdir, history_id)
    if not os.path.isdir(item_folder):
        raise ValueError("Cached history files no longer exist on disk.")

    # 缩略图浏览：不读全尺寸张量，只登记待加载来源（导出/重抠时才读盘）
    _PENDING_HISTORY[node_id] = history_id
    _LAST_RAW_FOR_NODE.pop(node_id, None)
    _STUDIO_RGBA_CACHE.pop(node_id, None)
    # 批量结果属于上一次生成，必须一并作废：否则 Export 会拿旧 item_key 去导
    _BATCH_CACHE.pop(node_id, None)

    return {
        "node_id": node_id,
        "total_frames": int(entry.get("frames", 0)),
        "matted": bool(entry.get("matted", True)),
        "preview_frames": entry.get("preview_frames", []),
        "src_w": int(entry.get("width", 0)),
        "src_h": int(entry.get("height", 0)),
        "thumb_scale": entry.get("thumb_scale", 1.0),
        "cache_bust": int(time.time() * 1000),
        "meta": entry,
    }


_LOCAL_PRESETS_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "presets.local.json")


def _load_local_overlay() -> dict:
    """Project-private preset overlay (gitignored): adult/project-specific
    categories and the partners axis. Merged over the release presets."""
    try:
        with open(_LOCAL_PRESETS_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def load_presets_bundle() -> dict:
    try:
        with open(_PRESETS_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, dict) and "animations" in data:
            overlay = _load_local_overlay()
            if overlay:
                for key in ("animations", "styles", "backdrops", "cameras",
                            "partners", "damage_variants", "framings", "shot_sizes"):
                    extra = overlay.get(key)
                    if isinstance(extra, dict) and extra:
                        merged = dict(data.get(key) or {})
                        merged.update(extra)
                        data[key] = merged
                local_inj = overlay.get("injections")
                if isinstance(local_inj, list) and local_inj:
                    known = {i.get("key") for i in data.get("injections", []) if isinstance(i, dict)}
                    data["injections"] = list(data.get("injections", [])) + [
                        i for i in local_inj if isinstance(i, dict) and i.get("key") not in known
                    ]
            return data
    except Exception:
        pass
    return {
        "styles": {
            "Match Reference (Auto)": {
                "subject_tag": "character",
                "style_line": "preserving <Picture 1>",
                "desc_style": "The target video matches <Picture 1>,",
            }
        },
        "backdrops": {
            "Neutral Gray (#808080)": "soft even lighting and a solid flat neutral gray (#808080) studio backdrop"
        },
        "animations": {
            "Custom (Use Prompt Box)": {
                "category": "Custom",
                "tag_words": "custom_anim",
                "tag_compass": "custom_anim",
                "duration_sec": 2.0,
                "cyclic": False,
                "template": "",
            }
        },
    }


_BUILD_MAP = {
    "平胸": "flat-chested", "贫乳": "flat-chested", "扁平": "flat-chested",
    "普通": "average build", "适中": "average build",
    "纤细": "slender", "瘦": "slender", "清瘦": "slender",
    "丰满": "full-busted", "饱满": "full-busted",
}


def compile_body_desc(height: str, build: str, age: str = "") -> str:
    height = (height or "").strip()
    build = (build or "").strip()
    age = (age or "").strip()
    if not build and not height and not age:
        return ""
    segs = []
    am = re.search(r"\d+", age)
    if am:
        segs.append(f"{am.group()} years old")
    else:
        segs.append("an adult")
    if build:
        segs.append(_BUILD_MAP.get(build, build))
    m = re.search(r"\d+", height)
    if m:
        segs.append(f"about {m.group()} cm tall")
    return " <Subject 1> is " + ", ".join(segs) + "."


def _retention_keep(body_desc: str) -> str:
    if body_desc:
        return ("face, hairstyle or headgear and build stay consistent; "
                "height and age follow the stated figures")
    return "face, hairstyle or headgear and proportions stay consistent"


def _selections_from_cfg(bundle: dict, cfg: dict) -> dict:
    """Map registry axes to the option names stored in ``cfg`` (one entry per axis)."""
    return {
        spec["key"]: cfg.get(spec.get("config_key", spec["key"] + "_preset")) or spec.get("default")
        for spec in bundle.get("injections", [])
    }


def _resolve_injections(bundle: dict, selections: dict) -> dict:
    """Resolve every registry axis to a {placeholder: text} map.

    The ``injections`` list in presets.json is the single source of truth for
    injectable axes; adding an axis is a data change only. Selection keys map to
    ``config_key`` in the registry, so callers never name axes in code.
    """
    out: dict[str, str] = {}
    for spec in bundle.get("injections", []):
        src = bundle.get(spec.get("source", ""), {})
        choice = selections.get(spec.get("key"))
        if "fields" in spec:
            obj = src.get(choice) or (next(iter(src.values()), {}) if spec.get("fallback_first") else {})
            for f in spec["fields"]:
                out[f["placeholder"]] = obj.get(f["field"], f.get("fallback", ""))
        else:
            val = src.get(choice) or (next(iter(src.values()), "") if spec.get("fallback_first") else spec.get("fallback", ""))
            out[spec["placeholder"]] = val
    return out


def compile_preset_prompt(
    bundle: dict, anim_name: str, selections: dict, loop_lock: bool = True, body_desc: str = ""
) -> str:
    anims = bundle.get("animations", {})
    anim = anims.get(anim_name) or {}
    tpl = anim.get("template", "")
    if not tpl:
        return ""
    loop_rule = _LOOP_RULE_TEXT if (loop_lock and anim.get("cyclic", False)) else ""
    variants = (bundle.get("damage_variants") or {}).get(anim.get("state", ""), [])
    damage = random.choice(variants) if variants else ""
    partners = bundle.get("partners") or {}
    partner = partners.get(anim.get("category", "")) or partners.get("Uncle") or {}
    injections = _resolve_injections(bundle, selections)

    # partner_desc may inject {STYLE_MATCH}, so it must run before the axes;
    # {STYLE_MATCH} may inject {PARTNER_PRONOUN}/{PARTNER_POSS}, so those run after.
    text = tpl.replace("{PARTNER_DESC}", partner.get("desc", ""))
    text = text.replace("{PARTNER_RETENTION}", partner.get("retention", ""))
    for placeholder, value in injections.items():
        text = text.replace(placeholder, value)
    text = text.replace("{PARTNER_PRONOUN}", partner.get("pronoun", "he"))
    text = text.replace("{PARTNER_POSS}", partner.get("poss", "his"))
    text = text.replace("{LOOP_RULE}", loop_rule)
    text = text.replace("{DAMAGE}", damage)
    text = text.replace("{BODY_DESC}", body_desc)
    text = text.replace("{RETENTION_KEEP}", _retention_keep(body_desc))
    return re.sub(r"  +", " ", text).strip()


def _list_bg_removal_models() -> list[str]:
    models = []
    try:
        models = folder_paths.get_filename_list("background_removal")
    except Exception:
        bg_dir = os.path.join(folder_paths.models_dir, "background_removal")
        if os.path.isdir(bg_dir):
            models = [f for f in os.listdir(bg_dir) if f.endswith((".safetensors", ".pt", ".pth"))]
    return ["none (use bg_mode keyer)"] + sorted(models) + ([_RMBG3_LABEL] if _rmbg3_available() else [])


def get_all_options() -> dict:
    bundle = load_presets_bundle()
    return {
        "unets": folder_paths.get_filename_list("diffusion_models"),
        "clips": folder_paths.get_filename_list("text_encoders"),
        "vaes": folder_paths.get_filename_list("vae"),
        "loras": ["none"] + folder_paths.get_filename_list("loras"),
        "bg_models": _list_bg_removal_models(),
        "styles": bundle.get("styles", {}),
        "backdrops": bundle.get("backdrops", {}),
        "cameras": bundle.get("cameras", {}),
        "framings": bundle.get("framings", {}),
        "shot_sizes": bundle.get("shot_sizes", {}),
        "injections": bundle.get("injections", []),
        "partners": bundle.get("partners", {}),
        "animations": bundle.get("animations", {}),
        "damage_variants": bundle.get("damage_variants", {}),
        "loop_rule_text": _LOOP_RULE_TEXT,
    }


def _pick_match(items: list[str], keywords: list[str], fallback: str = "") -> str:
    for kw in keywords:
        for it in items:
            if kw in it.lower():
                return it
    return items[0] if items else fallback


def _call_core(node_name: str, **kwargs):
    if node_name not in nodes.NODE_CLASS_MAPPINGS:
        raise RuntimeError(f"[H3Anim] Required ComfyUI node '{node_name}' was not found.")
    cls = nodes.NODE_CLASS_MAPPINGS[node_name]
    if hasattr(cls, "execute"):
        sig = inspect.signature(cls.execute)
        valid = {k: v for k, v in kwargs.items() if k in sig.parameters}
        res = cls.execute(**valid)
        return res.result if hasattr(res, "result") else res
    inst = cls()
    fn = getattr(inst, cls.FUNCTION)
    sig = inspect.signature(fn)
    valid = {k: v for k, v in kwargs.items() if k in sig.parameters}
    return fn(**valid)


def _snap_h3_length(duration_sec: float, exact_frames_override: int) -> int:
    raw = (
        int(exact_frames_override)
        if (exact_frames_override and exact_frames_override >= 5)
        else max(5, int(round(float(duration_sec) * 24.0)))
    )
    rem = raw % 17
    if rem != 5:
        raw += (5 - rem) % 17
    return max(5, raw)


def _snap_dim(val: int) -> int:
    return max(256, int(round(val / 32.0) * 32))


def _tensor_sig(t: torch.Tensor | None):
    if t is None:
        return None
    return (tuple(t.shape), round(float(t.sum().item()), 3), round(float(t[0, ::16, ::16, :3].mean().item()), 5))


def _normalize_rgba(images: torch.Tensor) -> torch.Tensor:
    if images.shape[-1] == 4:
        return images.float().clamp(0.0, 1.0)
    alpha = torch.ones((*images.shape[:-1], 1), dtype=torch.float32, device=images.device)
    return torch.cat([images[..., :3].float().clamp(0.0, 1.0), alpha], dim=-1)


def _video_frames(rgba: torch.Tensor) -> torch.Tensor:
    bg_prev = torch.tensor([0.14, 0.15, 0.18], dtype=torch.float32).view(1, 1, 1, 3)
    a = rgba[..., 3:4]
    return (rgba[..., :3] * a + bg_prev * (1.0 - a)).clamp(0.0, 1.0)


def _run_matting_and_thumbs(nid: str, raw_images: torch.Tensor, cfg: dict, external_mask=None,
                            do_matte: bool = True):
    """do_matte=False = 延迟抠像的生成时占位：只跑色键 keyer（~1-2s），不加载抠像模型。"""
    bg_removal_model = cfg.get("bg_removal_model", "none (use bg_mode keyer)")
    bg_mode = cfg.get("bg_mode", "auto_border")
    custom_hex = cfg.get("custom_hex", "#808080")
    key_tolerance = float(cfg.get("key_tolerance", 0.14))
    edge_softness = float(cfg.get("edge_softness", 0.06))
    spill_suppression = float(cfg.get("spill_suppression", 0.65))
    protect_interior = bool(cfg.get("protect_interior", True))
    alpha_erode_px = int(cfg.get("alpha_erode_px", 0))

    sel_mask = external_mask
    if sel_mask is None and do_matte and bg_removal_model and not bg_removal_model.startswith("none"):
        try:
            # 全局显存保护：抠像前检查空闲显存，不足先卸载缓存模型，再按余量收缩 batch；
            # 极度不足直接放弃模型抠像；任何 CUDA/运行时错误都降级为色键占位，绝不把服务打挂。
            free_gb = 999.0
            if torch.cuda.is_available():
                free_gb = torch.cuda.mem_get_info()[0] / 1e9
                if free_gb < 4.0:
                    print(f"[H3Anim] matte: low VRAM ({free_gb:.1f}GB free) - releasing cached models first")
                    _release_all_models()
                    torch.cuda.empty_cache()
                    free_gb = torch.cuda.mem_get_info()[0] / 1e9
                if free_gb < 1.5:
                    raise RuntimeError(f"only {free_gb:.1f}GB VRAM free - skipping model matte")
            if bg_removal_model == _RMBG3_LABEL:
                sel_mask = _rmbg3_masks(raw_images[..., :3])
            elif "LoadBackgroundRemovalModel" in nodes.NODE_CLASS_MAPPINGS and "RemoveBackground" in nodes.NODE_CLASS_MAPPINGS:
                # 超时看门狗：CUDA 卡死调用无法从主线程中断，但服务必须活着返回。
                # 正常 birefnet 22-30s，240s 仍无结果视为卡死 → 降级色键占位。
                import threading as _th
                box: dict = {}

                def _infer():
                    try:
                        bg_model = _get_cached_bg_model(bg_removal_model)
                        chunk = 4 if free_gb >= 8.0 else (2 if free_gb >= 4.0 else 1)
                        out = []
                        for i0 in range(0, raw_images.shape[0], chunk):
                            batch = raw_images[i0 : i0 + chunk, ..., :3]
                            (m_out,) = _call_core("RemoveBackground", bg_removal_model=bg_model, image=batch)
                            if m_out.dim() == 4 and m_out.shape[1] == 1:
                                m_out = m_out.squeeze(1)
                            elif m_out.dim() == 2:
                                m_out = m_out.unsqueeze(0)
                            out.append(m_out.cpu())
                        box["mask"] = torch.cat(out, dim=0)
                    except Exception as e:  # noqa: BLE001
                        box["err"] = e

                worker = _th.Thread(target=_infer, daemon=True)
                worker.start()
                worker.join(240)
                if worker.is_alive():
                    raise RuntimeError("model matte timed out after 240s (CUDA stall?)")
                if "err" in box:
                    raise box["err"]
                sel_mask = box["mask"]
        except Exception as exc:
            print(f"[H3Anim] matte: model matte failed ({type(exc).__name__}: {exc}); "
                  f"falling back to keyer placeholder")
            if torch.cuda.is_available():
                torch.cuda.empty_cache()
            sel_mask = None

    matted_rgba, _ = compute_rgba_frames(
        images=raw_images,
        external_mask=sel_mask,
        bg_mode=bg_mode,
        custom_hex=custom_hex,
        key_tolerance=key_tolerance,
        edge_softness=edge_softness,
        spill_suppression=spill_suppression,
        protect_interior=protect_interior,
        alpha_erode_px=alpha_erode_px,
    )
    matted_rgba = _normalize_rgba(matted_rgba.detach().cpu())
    _cache_put(_STUDIO_RGBA_CACHE, nid, matted_rgba)

    total = int(matted_rgba.shape[0])
    temp_dir = folder_paths.get_temp_directory()
    sub_dir = f"h3one_{nid}"
    thumb_dir = os.path.join(temp_dir, sub_dir)
    os.makedirs(thumb_dir, exist_ok=True)
    for f in os.listdir(thumb_dir):
        if f.startswith("f_") and f.endswith(".png"):
            try:
                os.remove(os.path.join(thumb_dir, f))
            except OSError:
                pass

    src_h, src_w = int(matted_rgba.shape[1]), int(matted_rgba.shape[2])
    scale = min(1.0, 384.0 / max(1, max(src_h, src_w)))
    pw, ph = max(32, int(round(src_w * scale))), max(32, int(round(src_h * scale)))

    preview_files = []
    for i in range(total):
        fname = f"f_{i:04d}.png"
        tensor_to_pil_rgba(matted_rgba[i]).resize((pw, ph), Image.Resampling.BILINEAR).save(
            os.path.join(thumb_dir, fname), format="PNG"
        )
        preview_files.append({"filename": fname, "subfolder": sub_dir, "type": "temp"})

    return matted_rgba, preview_files, src_w, src_h, scale


def rematte_from_cache(node_id: str, cfg: dict) -> dict:
    hid = _PENDING_HISTORY.get(node_id)
    _ensure_full_for_node(node_id)
    if node_id not in _LAST_RAW_FOR_NODE:
        raise ValueError("No cached video for this node yet. Generate once first.")
    raw_images = _LAST_RAW_FOR_NODE[node_id]
    matted_rgba, preview_files, src_w, src_h, scale = _run_matting_and_thumbs(node_id, raw_images, cfg or {})
    # 延迟抠像条目：把 matted.pt 写回盘并翻转索引标志，后续导出不再重抠
    if hid:
        mp = os.path.join(_history_dir(), hid, "matted.pt")
        if not os.path.isfile(mp):
            matted_u8 = (matted_rgba.detach().cpu().clamp(0.0, 1.0) * 255.0).round().to(torch.uint8)
            torch.save(matted_u8, mp)
            items = _read_history_index()
            for e in items:
                if e.get("id") == hid:
                    e["matted"] = True
            _write_history_index(items)
            print(f"[H3Anim] rematte: matted.pt written back for {hid}")
    return {
        "node_id": node_id,
        "total_frames": int(matted_rgba.shape[0]),
        "preview_frames": preview_files,
        "src_w": src_w,
        "src_h": src_h,
        "thumb_scale": scale,
        "cache_bust": int(time.time() * 1000),
    }


def _best_window_indices(frames: torch.Tensor, target_frames: int = 12,
                         start_frame: int = 0, end_frame: int = -1) -> list[int]:
    """在 [start,end] 内找首尾相位最接近的一段（姿态差 + 速度差打分）。"""
    total = frames.shape[0]
    s = max(0, min(total - 1, int(start_frame)))
    e = total - 1 if end_frame < 0 or end_frame >= total else max(s + 1, int(end_frame))
    m = e - s + 1
    if m <= 4:
        return list(range(s, e + 1))

    sub = frames[s : e + 1, ..., :3].permute(0, 3, 1, 2)
    small = F.interpolate(sub, size=(96, 96), mode="bilinear", align_corners=False).reshape(m, -1)

    req = max(4, int(target_frames))
    stride = 2 if (req * 2 <= m - 2 and req <= 16) else 1
    if req * 3 <= m - 2 and req <= 10:
        stride = 3

    min_k = max(4, req - 2)
    max_k = min((m - 1) // stride, req + 4)
    if min_k > max_k:
        stride = 1
        min_k = max(4, min(m - 1, req))
        max_k = m - 1

    best_i, best_j, best_score = 0, min_k * stride, float("inf")
    for i in range(1, m - min_k * stride):
        for k in range(min_k, max_k + 1):
            j = i + k * stride
            if j >= m - 1:
                break
            pose_diff = float(torch.mean(torch.abs(small[j] - small[i])).item())
            vel_diff = 0.5 * (
                float(torch.mean(torch.abs(small[j - 1] - small[i - 1])).item())
                + float(torch.mean(torch.abs(small[j + 1] - small[i + 1])).item())
            )
            score = 0.45 * pose_diff + 0.55 * vel_diff
            motion = float(torch.mean(torch.abs(small[i + 1 : j] - small[i : j - 1])).item())
            if motion < 0.004:
                score += 0.5
            score += abs(k - req) * 0.002
            if score < best_score:
                best_score = score
                best_i, best_j = i, j

    return [s + idx for idx in range(best_i, best_j, stride)]


def compute_best_loop_indices(
    node_id: str,
    target_frames: int = 12,
    start_frame: int = 0,
    end_frame: int = -1,
) -> list[int]:
    _ensure_full_for_node(node_id)
    if node_id not in _STUDIO_RGBA_CACHE:
        raise ValueError("Run the node once first so frames are cached.")
    return _best_window_indices(_STUDIO_RGBA_CACHE[node_id], target_frames, start_frame, end_frame)


def _build_from_state(raw_rgba: torch.Tensor, state: dict, mirrored: bool = False, build_sheet: bool = True):
    total = int(raw_rgba.shape[0])
    seq = state.get("sequence") or []
    valid_seq = []
    for item in seq:
        if isinstance(item, dict):
            idx, dx, dy = int(item.get("idx", 0)), int(item.get("dx", 0)), int(item.get("dy", 0))
        else:
            idx, dx, dy = int(item), 0, 0
        if 0 <= idx < total:
            valid_seq.append((idx, -dx if mirrored else dx, dy))
    if not valid_seq:
        if int(state.get("seam_blend_frames", 0)) > 0 and state.get("auto_loop_window", True) and total >= 8:
            # 导出自动选窗：先找首尾相位匹配的一段，再做轻量缝合。
            # 高强度动作（双人场景）直接对全片做交叉淡化会产生半透明重影——
            # 选窗后首尾本就接近，需要的 morph 强度自然很小。
            win = _best_window_indices(raw_rgba, int(state.get("auto_loop_frames", 12)), 0, -1)
            if len(win) >= 4:
                valid_seq = [(i, 0, 0) for i in win]
        if not valid_seq:
            valid_seq = [(i, 0, 0) for i in range(total)]

    indices = [x[0] for x in valid_seq]
    offsets = [(x[1], x[2]) for x in valid_seq]
    sel = raw_rgba.index_select(0, torch.tensor(indices, dtype=torch.long, device=raw_rgba.device))
    if mirrored:
        sel = torch.flip(sel, dims=[2])

    fps = max(1, min(60, int(state.get("fps", 12))))
    aligned_rgba, sheet_rgba, atlas = stabilize_and_pack(
        rgba_frames=sel,
        stabilize_mode=state.get("stabilize_mode", "foot_baseline_center"),
        cell_padding_px=max(0, int(state.get("cell_padding_px", 16))),
        output_cell_size=max(0, int(state.get("output_cell_size", 0))),
        target_char_height=max(0, int(state.get("target_char_height", 0))),
        columns=max(0, int(state.get("columns", 0))),
        fps=fps,
        frame_indices=indices,
        frame_offsets=offsets,
        seam_blend_frames=max(0, min(8, int(state.get("seam_blend_frames", 0)))),
        build_sheet=build_sheet,
    )
    return aligned_rgba, sheet_rgba, atlas


def _update_combined_manifest(
    manifest_dir: str, asset_slug: str, anim_key: str, sheet_file: str, atlas_file: str, atlas: dict, loop_anim: bool
):
    manifest_path = os.path.join(manifest_dir, f"{asset_slug}_animations.json")
    manifest = {"asset": asset_slug, "updated_at": "", "animations": {}}
    if os.path.isfile(manifest_path):
        try:
            with open(manifest_path, "r", encoding="utf-8") as f:
                loaded = json.load(f)
            if isinstance(loaded, dict) and isinstance(loaded.get("animations"), dict):
                manifest = loaded
        except Exception:
            pass

    meta = atlas.get("meta", {})
    manifest["asset"] = asset_slug
    manifest["updated_at"] = datetime.datetime.now().isoformat(timespec="seconds")
    manifest["animations"][anim_key] = {
        "sheet": sheet_file,
        "atlas": atlas_file,
        "fps": meta.get("fps", 12),
        "frame_count": meta.get("frame_count", 0),
        "columns": meta.get("columns", 1),
        "rows": meta.get("rows", 1),
        "cell_width": meta.get("cell_width", 0),
        "cell_height": meta.get("cell_height", 0),
        "sheet_width": meta.get("sheet_width", 0),
        "sheet_height": meta.get("sheet_height", 0),
        "pivot": {"x": 0.5, "y": 1.0 if meta.get("stabilize_mode") == "foot_baseline_center" else 0.5},
        "loop": bool(loop_anim),
    }

    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    return manifest_path


def export_from_cache(node_id: str, state: dict, mirrored: bool = False, item_key: str | None = None,
                      action_tag: str | None = None) -> dict:
    hid_pending = _PENDING_HISTORY.get(node_id)
    _ensure_full_for_node(node_id)
    cache_key = item_key or node_id
    if cache_key not in _STUDIO_RGBA_CACHE:
        raise ValueError("No cached frames yet. Run the node once first.")
    st = dict(state or {})
    if action_tag:
        st["action_tag"] = action_tag
    # 延迟抠像：条目盘上无 matted.pt → 导出配置里的抠像模型就地生效（单条导出）
    if hid_pending and cache_key == node_id and _LAST_RAW_FOR_NODE.get(node_id) is not None:
        mp = os.path.join(_history_dir(), hid_pending, "matted.pt")
        if not os.path.isfile(mp):
            t0 = time.perf_counter()
            _run_matting_and_thumbs(node_id, _LAST_RAW_FOR_NODE[node_id], st, do_matte=True)
            matted_u8 = (_STUDIO_RGBA_CACHE[cache_key].detach().cpu().clamp(0.0, 1.0) * 255.0).round().to(torch.uint8)
            torch.save(matted_u8, mp)
            items = _read_history_index()
            for e in items:
                if e.get("id") == hid_pending:
                    e["matted"] = True
            _write_history_index(items)
            print(f"[H3Anim] export: deferred matte applied in {time.perf_counter() - t0:.1f}s (matted.pt written back)")
    raw_rgba = _STUDIO_RGBA_CACHE[cache_key]
    aligned_rgba, sheet_rgba, atlas = _build_from_state(raw_rgba, st, mirrored=mirrored)

    asset_slug = _slugify(st.get("asset_name", "character"), "character")
    raw_action = _slugify(st.get("action_tag", "anim"), "anim")
    action_slug = _mirror_action_name(raw_action) if mirrored else raw_action

    preset = st.get("prompt_preset") or ""
    anim_def = (load_presets_bundle().get("animations", {}) or {}).get(preset) or {}
    state_slug = _slugify(anim_def.get("state", ""), "")
    category_slug = _slugify(anim_def.get("category", ""), "")
    if state_slug == "custom":
        state_slug = category_slug = ""

    root_folder = (st.get("export_root") or "H3Anim").strip().strip("/\\") or "H3Anim"
    out_dir = folder_paths.get_output_directory()
    asset_root = os.path.normpath(os.path.join(out_dir, root_folder, asset_slug))
    asset_dir = os.path.normpath(os.path.join(asset_root, state_slug, category_slug)) if state_slug and category_slug else asset_root
    os.makedirs(asset_dir, exist_ok=True)

    base_stem = f"{asset_slug}_{action_slug}"
    if bool(st.get("overwrite_export", True)):
        run_stem = base_stem
    else:
        run_num = 1
        while any(fn.startswith(f"{base_stem}_{run_num:04d}") for fn in os.listdir(asset_dir)):
            run_num += 1
        run_stem = f"{base_stem}_{run_num:04d}"

    only_sheet_json = bool(st.get("only_sheet_and_json", True))
    save_seq = (not only_sheet_json) and bool(st.get("save_png_sequence", False))
    save_sheet = True if only_sheet_json else bool(st.get("save_sprite_sheet", True))
    save_atlas = True if only_sheet_json else bool(st.get("save_atlas_json", True))

    atlas["meta"]["asset"] = asset_slug
    atlas["meta"]["action"] = action_slug
    atlas["meta"]["mirrored"] = mirrored

    saved = []
    sheet_filename = f"{run_stem}_sheet.png"
    atlas_filename = f"{run_stem}_atlas.json"

    if save_seq:
        for i in range(aligned_rgba.shape[0]):
            p = os.path.join(asset_dir, f"{run_stem}_f{i:03d}.png")
            tensor_to_pil_rgba(aligned_rgba[i]).save(p, format="PNG")
            saved.append(p)
    if save_sheet:
        p = os.path.join(asset_dir, sheet_filename)
        tensor_to_pil_rgba(sheet_rgba[0]).save(p, format="PNG")
        saved.append(p)
    if save_atlas:
        p = os.path.join(asset_dir, atlas_filename)
        with open(p, "w", encoding="utf-8") as f:
            f.write(json.dumps(atlas, indent=2))
        saved.append(p)

    if st.get("update_manifest", True) and save_sheet and save_atlas:
        sheet_rel = os.path.relpath(os.path.join(asset_dir, sheet_filename), asset_root).replace(os.sep, "/")
        atlas_rel = os.path.relpath(os.path.join(asset_dir, atlas_filename), asset_root).replace(os.sep, "/")
        mp = _update_combined_manifest(
            manifest_dir=asset_root,
            asset_slug=asset_slug,
            anim_key=action_slug,
            sheet_file=sheet_rel,
            atlas_file=atlas_rel,
            atlas=atlas,
            loop_anim=bool(st.get("loop_anim", True)),
        )
        saved.append(mp)

    return {
        "export_dir": asset_dir,
        "run_prefix": run_stem,
        "saved_count": len(saved),
        "mirrored": mirrored,
    }


def export_batch(node_id: str, state: dict, indices=None, mirrored: bool = False) -> dict:
    items = _BATCH_CACHE.get(node_id) or []
    if not items:
        result = export_from_cache(node_id, state, mirrored=mirrored)
        return {"results": [{"index": 0, "preset": "", "action_tag": "", **result}], "count": 1,
                "export_dir": result.get("export_dir", "")}
    selected = items if indices is None else [
        items[i] for i in indices if isinstance(i, int) and 0 <= i < len(items)
    ]
    st = dict(state or {})
    if len(items) > 1:
        st["sequence"] = []
    results = []
    for it in selected:
        st_item = dict(st)
        st_item["prompt_preset"] = it.get("preset") or st.get("prompt_preset", "")
        res = export_from_cache(
            node_id, st_item, mirrored=mirrored, item_key=it["item_key"], action_tag=it["action_tag"]
        )
        results.append({
            "index": it["index"],
            "preset": it["preset"],
            "action_tag": it["action_tag"],
            **res,
        })
    return {
        "results": results,
        "count": len(results),
        "export_dir": results[0]["export_dir"] if results else "",
    }


def export_video_from_cache(node_id: str, state: dict, mirrored: bool = False) -> dict:
    _ensure_full_for_node(node_id)
    if node_id not in _STUDIO_RGBA_CACHE:
        raise ValueError("No cached frames yet. Run the node once first.")
    if "CreateVideo" not in nodes.NODE_CLASS_MAPPINGS:
        raise RuntimeError("[H3Anim] ComfyUI node 'CreateVideo' was not found.")
    st = dict(state or {})
    rgba = _STUDIO_RGBA_CACHE[node_id]
    # 与 sheet 导出同路：选帧序列 + 稳定化 + 循环缝合都要生效（原先直接拿原始缓存，
    # 导出的 mp4 既没有选帧也没有循环闭合）
    aligned, _, _ = _build_from_state(rgba, st, mirrored=mirrored, build_sheet=False)
    fps = max(1, min(60, int(st.get("fps", 12))))
    (video,) = _call_core("CreateVideo", images=_video_frames(aligned), fps=fps)

    root = (st.get("export_root") or "H3Anim").strip().strip("/\\") or "H3Anim"
    prefix = f"{root}/loop_{_slugify(st.get('asset_name', 'character'), 'character')}_{_slugify(st.get('action_tag', 'anim'), 'anim')}"
    width, height = video.get_dimensions()
    full_folder, filename, counter, subfolder, _ = folder_paths.get_save_image_path(
        prefix, folder_paths.get_output_directory(), width, height
    )
    name = f"{filename}_{counter:05}_.mp4"
    video.save_to(os.path.join(full_folder, name))
    return {
        "filename": name,
        "subfolder": subfolder,
        "type": "output",
        "fps": fps,
        "frame_count": int(aligned.shape[0]),
        "width": width,
        "height": height,
    }


def _build_model(unet_name, sparse_attention, sparse_keep_percent, lora_name, lora_strength, recipe=None):
    recipe = recipe or {}
    model = _load_unet(unet_name)
    if sparse_attention != "none" and "BlockSparseAttention" in nodes.NODE_CLASS_MAPPINGS:
        (model,) = _call_core(
            "BlockSparseAttention",
            model=model,
            selection={"selection": sparse_attention, "keep_percent": sparse_keep_percent},
            start_percent=0.2,
            end_percent=1.0,
            dense_blocks="",
            min_tokens=12288,
            extra_tokens=256,
            sink_conditioning="exact_kv_and_rows",
            verbose=False,
        )

    if lora_name and lora_name != "none" and abs(lora_strength) > 1e-4:
        if recipe.get("loader") == "lakonlab" and "Load LakonLab Adapter" in nodes.NODE_CLASS_MAPPINGS:
            # pi-H3 适配器带 key 重映射与 DWD 头，必须走专用加载器而非普通 LoRA 节点
            (model,) = _call_core(
                "Load LakonLab Adapter",
                model=model, adapter_name=lora_name, adapter_strength=lora_strength,
            )
        else:
            (model,) = _call_core(
                "LoraLoaderModelOnly", model=model, lora_name=lora_name, strength_model=lora_strength
            )
    if recipe.get("sigma_shift") and "MiniMaxH3SigmaShift" in nodes.NODE_CLASS_MAPPINGS:
        sh = recipe["sigma_shift"]
        (model,) = _call_core("MiniMaxH3SigmaShift", model=model, shift_video=sh[0], shift_audio=sh[1])
    return model


def _release_clip():
    cached = _MODEL_CACHE.pop("clip", None)
    if cached is None:
        return
    mm.unload_model_and_clones(cached[1].patcher)
    mm.soft_empty_cache()


def _release_all_models():
    """Unload every cached model (UNET/CLIP/VAE/bg/RMBG3/image) and clear caches.

    Used by game-coexist mode: after a generation batch finishes, hand all VRAM
    back to the game instead of keeping weights resident.
    """
    released = []
    for key in ("clip", "vae", "bg", "rmbg3", "image_model"):
        cached = _MODEL_CACHE.pop(key, None)
        if cached is None:
            continue
        obj = cached[-1] if key != "image_model" else cached[1]
        try:
            patcher = getattr(obj, "patcher", None)
            if patcher is not None:
                mm.unload_model_and_clones(patcher)
            elif hasattr(obj, "model") and hasattr(getattr(obj, "model", None), "patcher"):
                mm.unload_model_and_clones(obj.model.patcher)
            released.append(key)
        except Exception:
            released.append(f"{key}?")
    # any remaining resident weights (base UNET clones, samplers' leftovers)
    mm.unload_all_models()
    mm.soft_empty_cache()
    if released:
        print(f"[H3Anim] game-coexist: released models ({', '.join(released)}); VRAM returned")


def _encode_one(nid, cfg, opts, bundle, ref_image_1, ref_image_2, ref_image_3,
                first_frame, last_frame, external_mask, model_cache):
    t_all = time.perf_counter()
    anims = bundle.get("animations", {})
    anim_names = list(anims.keys())

    unet_name = cfg.get("unet_name") or _pick_match(opts["unets"], ["triprism", "10eros", "ref2va", "minimax_h3", "h3"])
    clip_name = cfg.get("clip_name") or _pick_match(opts["clips"], ["qwen3vl", "minimax"])
    video_vae_name = cfg.get("video_vae_name") or _pick_match(opts["vaes"], ["minimax_h3_video_vae_int8", "minimax_h3_video_vae_fp16", "video_vae"])
    lora_name = cfg.get("lora_name") or "none"
    lora_strength = float(cfg.get("lora_strength", 1.0))
    mode = cfg.get("mode", "Reference to Video (Ref2VA)")
    prompt_preset = cfg.get("prompt_preset") or (anim_names[1] if len(anim_names) > 1 else anim_names[0])
    selections = _selections_from_cfg(bundle, cfg)
    loop_lock = bool(cfg.get("loop_lock", True))
    hard_loop_fl2va = bool(cfg.get("hard_loop_fl2va", True))

    body_desc = compile_body_desc(cfg.get("char_height", ""), cfg.get("char_build", ""), cfg.get("char_age", ""))
    final_prompt = (cfg.get("prompt") or "").strip()
    tpl = (anims.get(prompt_preset) or {}).get("template", "")
    if tpl and not final_prompt:
        final_prompt = compile_preset_prompt(bundle, prompt_preset, selections, loop_lock, body_desc)
    if "{BODY_DESC}" in final_prompt:
        final_prompt = final_prompt.replace("{BODY_DESC}", body_desc)
    if "{RETENTION_KEEP}" in final_prompt:
        final_prompt = final_prompt.replace("{RETENTION_KEEP}", _retention_keep(body_desc))
    if "{CAMERA}" in final_prompt:
        final_prompt = final_prompt.replace("{CAMERA}", _resolve_injections(bundle, selections).get("{CAMERA}", ""))
    if "<Subject 2>" not in final_prompt:
        if ref_image_2 is not None or ref_image_3 is not None:
            print("[H3Anim] Prompt defines <Subject 1> only; ref_image_2/3 skipped.")
        ref_image_2 = None
        ref_image_3 = None

    w = _snap_dim(int(cfg.get("width", 768)))
    h = _snap_dim(int(cfg.get("height", 768)))
    duration_sec = float(cfg.get("duration_sec", 2.0))
    exact_frames = int(cfg.get("exact_frames_override", 0))
    length = _snap_h3_length(duration_sec, exact_frames)

    steps = int(cfg.get("steps", 8))
    sampler_name = cfg.get("sampler_name", "res_multistep")
    scheduler = cfg.get("scheduler", "simple")

    # 少步蒸馏配方：覆盖 lora/steps/sampler/scheduler/unet（缺件时整体回退手动配置）
    recipe = TURBO_RECIPES.get(cfg.get("turbo_recipe") or "manual")
    if recipe:
        try:
            _loras = folder_paths.get_filename_list("loras")
        except Exception:
            _loras = []
        _unets = opts.get("unets") or []
        _lora_hit = next((n for n in _loras if recipe["lora"] in n), None)
        _unet_hit = None
        if recipe.get("unet"):
            _unet_hit = next((n for n in _unets if recipe["unet"] in n), None)
        if _lora_hit and (not recipe.get("unet") or _unet_hit):
            lora_name = _lora_hit
            lora_strength = 1.0
            steps = recipe["steps"]
            sampler_name = recipe["sampler"]
            scheduler = recipe["scheduler"]
            if _unet_hit:
                unet_name = _unet_hit
            if recipe.get("dense"):
                sparse_attention = "none"
            if recipe.get("dwd") and mode != "Image to Video (FL2VA)":
                print("[H3Anim] pi-H3 recipe is trained for text/first/last-frame conditioning; "
                      "Ref2VA (reference images) is untested with it — expect drift")
        else:
            missing = []
            if not _lora_hit:
                missing.append(f"LoRA~'{recipe['lora']}'")
            if recipe.get("unet") and not _unet_hit:
                missing.append(f"UNET~'{recipe['unet']}'")
            print(f"[H3Anim] recipe '{cfg.get('turbo_recipe')}': missing {', '.join(missing)} "
                  f"— running with manual settings")
            recipe = None
    sparse_attention = cfg.get("sparse_attention", "sla")
    sparse_keep_percent = float(cfg.get("sparse_keep_percent", 10.0))
    seed = int(cfg.get("seed", 123456))

    effective_last = (
        (first_frame if first_frame is not None else ref_image_1)
        if (hard_loop_fl2va and last_frame is None)
        else last_frame
    )

    gen_key = (
        unet_name,
        clip_name,
        video_vae_name,
        lora_name,
        round(lora_strength, 4),
        mode,
        final_prompt,
        w,
        h,
        length,
        steps,
        sampler_name,
        scheduler,
        sparse_attention,
        round(sparse_keep_percent, 2),
        seed,
        _tensor_sig(ref_image_1),
        _tensor_sig(ref_image_2),
        _tensor_sig(ref_image_3),
        _tensor_sig(first_frame),
        _tensor_sig(effective_last),
    )

    if gen_key in _RAW_VIDEO_CACHE:
        print("[H3Anim] Reusing cached H3 video frames.")
        return {
            "nid": nid,
            "cfg": cfg,
            "raw_images": _RAW_VIDEO_CACHE[gen_key],
            "prompt_preset": prompt_preset,
            "final_prompt": final_prompt,
            "seed": seed,
            "gen_key": gen_key,
            "is_new": False,
            "gen_parts": [],
            "t_all": t_all,
        }

    t0 = time.perf_counter()
    model_key = (unet_name, sparse_attention, round(sparse_keep_percent, 2), lora_name, round(lora_strength, 4),
                 cfg.get("turbo_recipe") or "")
    if model_cache.get("key") == model_key:
        model = model_cache["model"]
    else:
        model = _build_model(unet_name, sparse_attention, sparse_keep_percent, lora_name, lora_strength, recipe=recipe)
        model_cache["key"] = model_key
        model_cache["model"] = model
    clip = _get_cached_clip(clip_name)
    vae = _get_cached_vae(video_vae_name)
    t_load = time.perf_counter() - t0

    t0 = time.perf_counter()
    if mode == "Image to Video (FL2VA)" and "MiniMaxH3ImageToVideo" in nodes.NODE_CLASS_MAPPINGS:
        img_start = first_frame if first_frame is not None else ref_image_1
        positive, latent = _call_core(
            "MiniMaxH3ImageToVideo",
            clip=clip,
            vae=vae,
            audio_vae=None,
            first_frame=img_start,
            last_frame=effective_last,
            prompt=final_prompt,
            width=w,
            height=h,
            length=length,
        )
    else:
        ref_dict = {}
        if ref_image_1 is not None:
            ref_dict["ref_image_0"] = ref_image_1
        if ref_image_2 is not None:
            ref_dict["ref_image_1"] = ref_image_2
        if ref_image_3 is not None:
            ref_dict["ref_image_2"] = ref_image_3

        positive, latent = _call_core(
            "MiniMaxH3ReferenceToVideo",
            clip=clip,
            vae=vae,
            audio_vae=None,
            ref_images=ref_dict if ref_dict else None,
            prompt=final_prompt,
            width=w,
            height=h,
            length=length,
            ref_image_size="match",
        )
    t_cond = time.perf_counter() - t0

    return {
        "nid": nid,
        "cfg": cfg,
        "model": model,
        "vae": vae,
        "positive": positive,
        "latent": latent,
        "prompt_preset": prompt_preset,
        "final_prompt": final_prompt,
        "seed": seed,
        "sampler_name": sampler_name,
        "scheduler": scheduler,
        "steps": steps,
        "dwd": bool(recipe and recipe.get("dwd")),
        "gen_key": gen_key,
        "is_new": True,
        "gen_parts": [f"load {t_load:.1f}s", f"cond {t_cond:.1f}s"],
        "t_all": t_all,
    }


def _sample_one(job):
    t0 = time.perf_counter()
    (noise,) = _call_core("RandomNoise", noise_seed=job["seed"])
    (guider,) = _call_core("BasicGuider", model=job["model"], conditioning=job["positive"])
    (sampler,) = _call_core("KSamplerSelect", sampler_name=job["sampler_name"])
    if job.get("scheduler") == "piflow" and "pi-Flow Scheduler" in nodes.NODE_CLASS_MAPPINGS:
        # pi-Flow v2 时间表（max_raw_t / final_step_size_scale），BasicScheduler 表达不了
        (sigmas,) = _call_core(
            "pi-Flow Scheduler",
            model=job["model"], steps=job["steps"],
            min_raw_t=0.0, max_raw_t=1.0, final_step_size_scale=0.5,
        )
    else:
        (sigmas,) = _call_core("BasicScheduler", model=job["model"], scheduler=job["scheduler"], steps=job["steps"], denoise=1.0)
    sampled_latent, _ = _call_core(
        "SamplerCustomAdvanced",
        noise=noise,
        guider=guider,
        sampler=sampler,
        sigmas=sigmas,
        latent_image=job["latent"],
    )
    job["gen_parts"].append(f"sample {time.perf_counter() - t0:.1f}s")

    t0 = time.perf_counter()
    if job.get("dwd") and "DWD Decode" in nodes.NODE_CLASS_MAPPINGS:
        # DWD：适配器在最后一步直接把像素编码进 latent，免 VAE 解码
        (raw_images,) = _call_core("DWD Decode", samples=sampled_latent)
    else:
        (raw_images,) = _call_core("VAEDecode", samples=sampled_latent, vae=job["vae"])
    job["gen_parts"].append(f"{'dwd' if job.get('dwd') else 'vae'} {time.perf_counter() - t0:.1f}s")
    raw_images = raw_images.detach().cpu()

    if len(_RAW_VIDEO_CACHE) >= 2:
        _RAW_VIDEO_CACHE.pop(next(iter(_RAW_VIDEO_CACHE)))
    _RAW_VIDEO_CACHE[job["gen_key"]] = raw_images
    job["raw_images"] = raw_images


def _write_sheet_image(sheet_rgba: torch.Tensor, cfg: dict) -> dict:
    fmt = "png" if str(cfg.get("sheet_format", "webp")).strip().lower() == "png" else "webp"
    quality = max(1, min(100, int(cfg.get("sheet_quality", 80))))
    prefix = str(cfg.get("sheet_prefix") or "H3Anim/sheet").strip() or "H3Anim/sheet"
    height, width = int(sheet_rgba.shape[0]), int(sheet_rgba.shape[1])
    full_folder, filename, counter, subfolder, _ = folder_paths.get_save_image_path(
        prefix, folder_paths.get_output_directory(), width, height
    )
    name = f"{filename}_{counter:05}_.{fmt}"
    path = os.path.join(full_folder, name)
    image = Image.fromarray((sheet_rgba.clamp(0.0, 1.0) * 255.0).round().to(torch.uint8).numpy(), "RGBA")
    if fmt == "webp":
        image.save(path, "WEBP", quality=quality, method=0)
    else:
        image.save(path, "PNG", compress_level=4)
    return {"filename": name, "subfolder": subfolder, "bytes": os.path.getsize(path)}


def _finish_one(nid, raw_images, cfg, pack_cfg, keep_aligned, prompt_preset, final_prompt, seed,
                is_new_generation, external_mask, gen_parts, t_all):
    matte_at_gen = bool(cfg.get("matte_at_gen", True))
    t0 = time.perf_counter()
    matted_rgba, preview_files, src_w, src_h, scale = _run_matting_and_thumbs(
        nid, raw_images, cfg, external_mask=external_mask, do_matte=matte_at_gen
    )
    t_matte = time.perf_counter() - t0

    # Save to disk history only when H3 produced new frames.
    if is_new_generation:
        t0 = time.perf_counter()
        _save_to_history(
            raw_images=raw_images,
            matted_rgba=matted_rgba if matte_at_gen else None,
            meta={
                "asset_name": _slugify(cfg.get("asset_name", "character"), "character"),
                "action_tag": _slugify(cfg.get("action_tag", "anim"), "anim"),
                "prompt_preset": prompt_preset,
                "prompt": final_prompt,
                "seed": seed,
            },
            thumb_files=preview_files,
            src_w=src_w,
            src_h=src_h,
            scale=scale,
        )
        t_save = time.perf_counter() - t0
        parts = gen_parts + [f"matte {t_matte:.1f}s{'(placeholder)' if not matte_at_gen else ''}", f"save {t_save:.1f}s"]
    else:
        parts = gen_parts + [f"matte {t_matte:.1f}s{'(placeholder)' if not matte_at_gen else ''}"]
    # Build and write this run's sprite sheet here so both overlap the next item's sampling.
    t0 = time.perf_counter()
    aligned_rgba, sheet_rgba, atlas = _build_from_state(matted_rgba, pack_cfg)
    t_pack = time.perf_counter() - t0

    t0 = time.perf_counter()
    sheet_file = _write_sheet_image(sheet_rgba[0], cfg)
    t_write = time.perf_counter() - t0

    parts.append(f"pack {t_pack:.1f}s")
    parts.append(f"write {t_write:.1f}s")
    print(f"[H3Anim] timing | {prompt_preset} | {' · '.join(parts)} | total {time.perf_counter() - t_all:.1f}s")
    print(f"[H3Anim] sheet: {sheet_file['subfolder']}/{sheet_file['filename']} ({sheet_file['bytes'] / 1e6:.1f}MB)")

    return {
        "matted_rgba": matted_rgba,
        "aligned_rgba": aligned_rgba if keep_aligned else None,
        "sheet": sheet_rgba,
        "atlas": atlas,
        "raw_images": raw_images,
        "preview_files": preview_files,
        "src_w": src_w,
        "src_h": src_h,
        "scale": scale,
    }


def _generate_pipeline(queue, nid, cfg, pack_cfg, opts, bundle, ref_image_1, ref_image_2, ref_image_3,
                       first_frame, last_frame, external_mask):
    import queue as queue_mod
    import threading

    keep_aligned = len(queue) == 1
    model_cache = {}
    jobs = []
    t_encode = time.perf_counter()
    for i, item in enumerate(queue):
        item_cfg = dict(cfg)
        item_cfg["prompt_preset"] = item["preset"]
        item_cfg["action_tag"] = item["tag"]
        # A compiled/manual prompt belongs to the selected preset only; batch items
        # (or a batch_queue entry pointing elsewhere) must compile their own template.
        if len(queue) > 1 or item["preset"] != cfg.get("prompt_preset"):
            item_cfg["prompt"] = ""
        nid_item = nid if len(queue) == 1 else f"{nid}_{i + 1}"
        jobs.append(_encode_one(
            nid_item, item_cfg, opts, bundle,
            ref_image_1, ref_image_2, ref_image_3,
            first_frame, last_frame, external_mask, model_cache,
        ))
    print(f"[H3Anim] pipeline: encoded {len(queue)} item(s) in {time.perf_counter() - t_encode:.1f}s")
    _release_clip()

    pending = queue_mod.Queue()
    results = {}
    errors = []

    matte_model = str(cfg.get("bg_removal_model") or "").strip().lower()
    if matte_model and not matte_model.startswith("none"):
        # Model matting (BiRefNet/rmbg3) shares the dynamic loader with sampling; running it on
        # another thread while the DiT samples crashes (access violation). Keep it inline.
        print("[H3Anim] pipeline: model matte selected - matting runs inline")
        for i, job in enumerate(jobs):
            if job["is_new"]:
                _sample_one(job)
            results[i] = _finish_one(
                job["nid"], job["raw_images"], job["cfg"], pack_cfg, keep_aligned,
                job["prompt_preset"], job["final_prompt"], job["seed"],
                job["is_new"], external_mask, job["gen_parts"], job["t_all"],
            )
        return [results[i] for i in range(len(queue))]

    def matte_worker(stream):
        with torch.cuda.stream(stream):
            while True:
                idx = pending.get()
                if idx is None:
                    break
                job = jobs[idx]
                try:
                    results[idx] = _finish_one(
                        job["nid"], job["raw_images"], job["cfg"], pack_cfg, keep_aligned,
                        job["prompt_preset"], job["final_prompt"], job["seed"],
                        job["is_new"], external_mask, job["gen_parts"], job["t_all"],
                    )
                except Exception as exc:
                    errors.append((idx, exc))

    worker = threading.Thread(target=matte_worker, args=(torch.cuda.Stream(),), daemon=True)
    worker.start()
    print("[H3Anim] pipeline: sampling with matting overlapped")
    for i, job in enumerate(jobs):
        if job["is_new"]:
            _sample_one(job)
        pending.put(i)
    pending.put(None)
    worker.join()

    for idx, exc in errors:
        job = jobs[idx]
        print(f"[H3Anim] matte thread failed on {job['prompt_preset']}: {exc}; retrying on main stream")
        results[idx] = _finish_one(
            job["nid"], job["raw_images"], job["cfg"], pack_cfg, keep_aligned,
            job["prompt_preset"], job["final_prompt"], job["seed"],
            job["is_new"], external_mask, job["gen_parts"], job["t_all"],
        )
    # Game-coexist mode: drop all resident weights as soon as the batch is done,
    # so the GPU is free between runs (models reload on the next run).
    if cfg.get("game_coexist", False):
        model_cache.clear()
        _RAW_VIDEO_CACHE.clear()
        _release_all_models()
    return [results[i] for i in range(len(queue))]


def _preset_tag(anim: dict, name_style: str) -> str:
    words = anim.get("tag_words") or anim.get("tag_compass") or "anim"
    compass = anim.get("tag_compass") or anim.get("tag_words") or "anim"
    return compass if name_style == "compass" else words


def _queue_from_cfg(cfg: dict, anims: dict) -> list[dict]:
    style = cfg.get("name_style") or "words"
    items = []
    queue = cfg.get("batch_queue")
    hidden = set(cfg.get("preset_hidden") or [])
    if isinstance(queue, list):
        for entry in queue:
            if isinstance(entry, str):
                preset, tag = entry, ""
            elif isinstance(entry, dict):
                preset, tag = entry.get("preset"), entry.get("action_tag") or entry.get("tag") or ""
            else:
                continue
            if preset not in anims:
                continue
            if preset in hidden:
                # user deleted this preset from the dropdown — don't generate it
                continue
            anim = anims[preset]
            stored = str(tag or "").strip()
            if stored and stored not in (anim.get("tag_words"), anim.get("tag_compass")):
                out_tag = stored
            else:
                out_tag = _preset_tag(anim, style)
            items.append({"preset": preset, "tag": _slugify(out_tag or "anim", "anim")})
    if not items:
        preset = cfg.get("prompt_preset")
        if preset not in anims:
            preset = next(iter(anims), "Custom (Use Prompt Box)")
        anim = anims.get(preset, {})
        custom_tag = str(cfg.get("action_tag") or "").strip()
        if custom_tag and custom_tag not in (anim.get("tag_words"), anim.get("tag_compass")):
            out_tag = custom_tag
        else:
            out_tag = _preset_tag(anim, style) if anim else (custom_tag or "anim")
        items.append({"preset": preset, "tag": _slugify(out_tag or "anim", "anim")})
    return items


def _pack_runs(runs: list[dict], all_frames: torch.Tensor, pack_cfg: dict):
    """Stack the per-run sheets built in the matte worker; only the aligned pass is left here."""
    if len(runs) == 1:
        return runs[0]["aligned_rgba"], runs[0]["sheet"], [runs[0]["atlas"]]
    aligned_all, _, _ = _build_from_state(all_frames, pack_cfg, build_sheet=False)
    sheets = [run["sheet"][0] for run in runs]
    atlases = [run["atlas"] for run in runs]
    if len({tuple(s.shape) for s in sheets}) > 1:
        max_h = max(s.shape[0] for s in sheets)
        max_w = max(s.shape[1] for s in sheets)
        padded = []
        for s in sheets:
            canvas = torch.zeros((max_h, max_w, s.shape[2]), dtype=s.dtype, device=s.device)
            canvas[:s.shape[0], :s.shape[1]] = s
            padded.append(canvas)
        sheets = padded
    return aligned_all, torch.stack(sheets, dim=0), atlases


class H3AnimOneNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "config_json": ("STRING", {"default": "{}", "multiline": False}),
            },
            "optional": {
                "ref_image_1": ("IMAGE",),
                "ref_image_2": ("IMAGE",),
                "ref_image_3": ("IMAGE",),
                "first_frame": ("IMAGE",),
                "last_frame": ("IMAGE",),
                "external_mask": ("MASK",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    RETURN_TYPES = ("IMAGE", "MASK", "IMAGE", "VIDEO", "STRING", "IMAGE")
    RETURN_NAMES = ("frames_rgba", "alpha_mask", "sprite_sheet", "loop_video", "atlas_json", "raw_frames")
    FUNCTION = "run"
    OUTPUT_NODE = True
    CATEGORY = "H3Anim"

    @classmethod
    def IS_CHANGED(cls, config_json="{}", **kwargs):
        try:
            cfg = json.loads(config_json or "{}")
        except Exception:
            cfg = {}
        if isinstance(cfg, dict) and cfg.get("reroll_damage", True):
            return random.random()
        return ""

    def run(
        self,
        config_json="{}",
        ref_image_1=None,
        ref_image_2=None,
        ref_image_3=None,
        first_frame=None,
        last_frame=None,
        external_mask=None,
        unique_id=None,
    ):
        nid = str(unique_id or "default")
        try:
            cfg = json.loads(config_json or "{}")
            if not isinstance(cfg, dict):
                cfg = {}
        except Exception:
            cfg = {}

        opts = get_all_options()
        bundle = load_presets_bundle()
        anims = bundle.get("animations", {})
        queue = _queue_from_cfg(cfg, anims)

        pack_cfg = dict(cfg)
        if len(queue) > 1:
            pack_cfg["sequence"] = []

        t_queue = time.perf_counter()
        runs = _generate_pipeline(
            queue, nid, cfg, pack_cfg, opts, bundle,
            ref_image_1, ref_image_2, ref_image_3,
            first_frame, last_frame, external_mask,
        )
        t_pipeline = time.perf_counter() - t_queue

        matted_rgba = torch.cat([r["matted_rgba"] for r in runs], dim=0)
        raw_images = torch.cat([r["raw_images"] for r in runs], dim=0)
        preview_files = [f for r in runs for f in r["preview_files"]]
        _PENDING_HISTORY.pop(nid, None)   # 新生成覆盖了历史懒加载锚点
        _cache_put(_LAST_RAW_FOR_NODE, nid, raw_images)
        _cache_put(_STUDIO_RGBA_CACHE, nid, matted_rgba)

        _BATCH_CACHE[nid] = [
            {
                "index": i,
                "preset": item["preset"],
                "action_tag": item["tag"],
                "item_key": nid if len(queue) == 1 else f"{nid}_{i + 1}",
                "frames": int(run["matted_rgba"].shape[0]),
            }
            for i, (item, run) in enumerate(zip(queue, runs))
        ]
        # matted_rgba now holds every frame; drop the per-run copies before stacking sheets.
        for run in runs:
            run["matted_rgba"] = None

        t_pack = time.perf_counter()
        aligned_rgba, sheet_rgba, atlas_list = _pack_runs(runs, matted_rgba, pack_cfg)
        t_pack = time.perf_counter() - t_pack
        print(f"[H3Anim] queue: {len(queue)} item(s) generated in {t_pipeline:.1f}s | pack {t_pack:.1f}s")
        asset_slug = _slugify(cfg.get("asset_name", "character"), "character")
        for item, atlas in zip(queue, atlas_list):
            atlas.setdefault("meta", {})
            atlas["meta"]["asset"] = asset_slug
            atlas["meta"]["action"] = item["tag"]
        aligned_mask = aligned_rgba[..., 3]
        atlas_str = json.dumps(atlas_list[0] if len(atlas_list) == 1 else atlas_list, indent=2)
        fps = max(1, min(60, int(pack_cfg.get("fps", 12))))

        loop_video = None
        # loop_video="off" keeps the mp4 out of the graph entirely; export it on demand instead.
        if str(cfg.get("loop_video", "on")).strip().lower() != "off" and "CreateVideo" in nodes.NODE_CLASS_MAPPINGS:
            (loop_video,) = _call_core("CreateVideo", images=_video_frames(aligned_rgba), fps=fps)

        return {
            "ui": {
                "h3anim_one": [
                    {
                        "node_id": nid,
                        "total_frames": int(matted_rgba.shape[0]),
                        "preview_frames": preview_files,
                        "src_w": runs[0]["src_w"],
                        "src_h": runs[0]["src_h"],
                        "thumb_scale": runs[0]["scale"],
                        "batch_count": len(runs),
                        "batch_items": _BATCH_CACHE.get(nid, []),
                        "cache_bust": int(time.time() * 1000),
                    }
                ]
            },
            "result": (aligned_rgba, aligned_mask, sheet_rgba, loop_video, atlas_str, raw_images),
        }
