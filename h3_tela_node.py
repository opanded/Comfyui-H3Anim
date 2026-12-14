"""H3AnimTelaRender — tela 原生 CUDA 引擎渲染节点。

把「标准输入」（我们的参数 → key=value rows，与 H3 Character Studio 内部
tela.options() 完全同格式）喂给 libtela，拿回无损 RGB 帧批（DLL 直出，
不经视频编码），可直接接 H3Anim 的抠像/循环缝合/图集管线。

依赖 H3 Character Studio 的两处随包资源（可用环境变量覆盖）：
  - 源码绑定：  <install>/resources/studio/source      → H3STUDIO_SOURCE
  - 引擎目录：  %APPDATA%/H3 Character Studio/workshop/engines/tela-*  → H3STUDIO_ENGINE

模型三件套按文件名从 ComfyUI 模型目录取（unet/clip/vae 由节点参数指定），
quant=text 默认 auto —— 官方 int8 与 nvfp4 权重都能自动识别，无需改名冒充。
"""
import ctypes
import json
import os
import secrets
import sys
import time
from pathlib import Path

import numpy as np
import torch

import folder_paths

_TELA_MOD = None


def _studio_source():
    env = os.environ.get("H3STUDIO_SOURCE")
    if env and Path(env).is_dir():
        return Path(env)
    appdata = Path(os.environ.get("APPDATA", ""))
    cand = appdata / "H3 Character Studio" / "resources" / "studio" / "source"
    if cand.is_dir():
        return cand
    # 兼容安装在 Program Files / 便携布局
    for root in (Path(os.environ.get("LOCALAPPDATA", "")) / "Programs",
                 Path(r"C:\Program Files"), Path(r"D:\AI")):
        hit = next(root.glob("H3 Character Studio/resources/studio/source"), None) if root.is_dir() else None
        if hit:
            return hit
    return None


def _ffmpeg_bin():
    """Studio 随包的 pinned ffmpeg bin 目录（tela 读首尾帧路径要 ffprobe/ffmpeg）。"""
    env = os.environ.get("H3STUDIO_FFMPEG")
    if env and Path(env).is_dir():
        return Path(env)
    base = Path(os.environ.get("APPDATA", "")) / "H3 Character Studio" / "workshop" / "engines"
    if base.is_dir():
        hits = sorted(base.glob("ffmpeg-*/bin"), reverse=True)
        if hits:
            return hits[0]
    return None


def _engine_root():
    env = os.environ.get("H3STUDIO_ENGINE")
    if env and Path(env).is_dir():
        return Path(env)
    base = Path(os.environ.get("APPDATA", "")) / "H3 Character Studio" / "workshop" / "engines"
    if base.is_dir():
        cands = sorted((p for p in base.glob("tela-*") if p.is_dir()),
                       key=lambda p: p.name, reverse=True)
        if cands:
            return cands[0]
    return None


def _ascii_path(path: str) -> str:
    """tela 在 Windows 上把 rows 里的路径按 ANSI 解释：非 ASCII 路径会坏（ffprobe/加载失败）。

    同卷硬链接别名把文件映到纯 ASCII 路径（零拷贝）；跨卷时退回复制。
    别名落在 <盘符>:\\h3tela-model-links\\（与源文件同卷，硬链接才成立）。
    """
    try:
        path.encode("ascii")
        return path
    except UnicodeEncodeError:
        import hashlib
        import shutil
        src = Path(path)
        link_dir = Path(src.drive + os.sep) / "h3tela-model-links"
        link_dir.mkdir(parents=True, exist_ok=True)
        tag = hashlib.sha1(str(src).encode("utf-8")).hexdigest()[:8]
        alias = link_dir / f"{tag}_{src.name}"
        if not alias.exists():
            try:
                os.link(src, alias)
                print(f"[H3Anim:tela] ASCII alias (hardlink): {alias}")
            except OSError:
                shutil.copy2(src, alias)
                print(f"[H3Anim:tela] ASCII alias (copy): {alias}")
        return str(alias)


def _import_tela():
    """Import Studio's tela binding (structs are ABI-checked by their load())."""
    global _TELA_MOD
    if _TELA_MOD is not None:
        return _TELA_MOD
    src = _studio_source()
    if src is None:
        raise RuntimeError(
            "H3 Character Studio source not found. Install the Studio app or set H3STUDIO_SOURCE "
            "to its resources/studio/source folder.")
    if str(src) not in sys.path:
        sys.path.insert(0, str(src))
    from h3_character_studio.studio import tela as mod  # noqa: PLC0415
    _TELA_MOD = mod
    return mod


def _set_row(rows, prefix, value):
    """Replace (or append) a key=value row — the standard-input override hook."""
    out, hit = [], False
    for r in rows:
        if r.startswith(prefix):
            out.append(prefix + value)
            hit = True
        else:
            out.append(r)
    if not hit:
        out.append(prefix + value)
    return out


def _pil_from_comfy(image):
    """ComfyUI IMAGE (1,H,W,3 float 0-1) → PIL RGB."""
    from PIL import Image
    arr = (image[0].detach().cpu().clamp(0, 1).numpy() * 255.0).round().astype(np.uint8)
    return Image.fromarray(arr, "RGB")


class H3AnimTelaRender:
    """标准输入 → tela 原生渲染 → IMAGE 批 + 标准输入 JSON。"""

    @classmethod
    def INPUT_TYPES(cls):
        import folder_paths as fp
        unets = fp.get_filename_list("diffusion_models")
        clips = fp.get_filename_list("text_encoders")
        vaes = fp.get_filename_list("vae")
        loras = ["none"] + fp.get_filename_list("loras")
        prefer = lambda lst, keys: sorted(lst, key=lambda n: next(
            (i for i, k in enumerate(keys) if k in n), len(keys)))
        return {
            "required": {
                "prompt": ("STRING", {"multiline": True, "default": ""}),
                "width": ("INT", {"default": 768, "min": 256, "max": 2048, "step": 32}),
                "height": ("INT", {"default": 768, "min": 256, "max": 2048, "step": 32}),
                "frames": ("INT", {"default": 56, "min": 4, "max": 256}),
                "steps": ("INT", {"default": 40, "min": 1, "max": 100}),
                "sampler": (["res_multistep", "euler", "euler_ancestral", "dpmpp_2m",
                             "dpmpp_2m_sde", "dpmpp_3m_sde", "er_sde"], {"default": "res_multistep"}),
                "seed": ("INT", {"default": 0, "min": -1, "max": 0xFFFFFFFFFFFFFFFF}),
                "unet_name": (prefer(unets, ["minimax_h3_fl2va_pruned_int8_convrot"]),),
                "clip_name": (prefer(clips, ["qwen3vl_32b_minimax_h3"]),),
                "vae_name": (prefer(vaes, ["minimax_h3_video_vae_int8_convrot"]),),
                "lora_name": (loras,),
                "lora_strength": ("FLOAT", {"default": 1.0, "min": 0.0, "max": 2.0, "step": 0.05}),
                "quant_text": (["auto", "int8", "int4", "w4a8", "nvfp4", "nvfp4a8"], {"default": "auto"}),
                "quant_dit": (["int8", "bf16", "w4a4", "w4a8", "nvfp4", "nvfp4a8"], {"default": "int8"}),
                "spark": ("BOOLEAN", {"default": True}),
                "vram_budget": (["auto", "3gb", "4gb", "6gb", "8gb", "12gb", "16gb", "24gb"],
                                {"default": "auto"}),
                "keep_loaded": ("BOOLEAN", {"default": False}),
            },
            "optional": {
                "ref_image": ("IMAGE",),
                "first_frame": ("IMAGE",),
                "last_frame": ("IMAGE",),
                "engine_root": ("STRING", {"default": ""}),
            },
        }

    RETURN_TYPES = ("IMAGE", "STRING")
    RETURN_NAMES = ("images", "standard_input")
    FUNCTION = "render"
    CATEGORY = "H3Anim"
    OUTPUT_NODE = True

    def render(self, prompt, width, height, frames, steps, sampler, seed,
               unet_name, clip_name, vae_name, lora_name, lora_strength,
               quant_text, quant_dit, spark, vram_budget, keep_loaded,
               ref_image=None, first_frame=None, last_frame=None, engine_root=""):
        tela = _import_tela()
        root = Path(engine_root) if engine_root else _engine_root()
        if root is None or not root.is_dir():
            raise RuntimeError(
                "tela engine not found. Install H3 Character Studio or set H3STUDIO_ENGINE "
                "to its workshop/engines/tela-* folder.")

        def resolve(kind, name):
            """优先选同名的纯 ASCII 路径（多根注册时），否则原路径再走硬链接别名。

            tela 在 Windows 把 rows 里的路径按 ANSI 解释 —— 非 ASCII 路径
            （如 D:\\AI\\anima2反推\\...）会 ffprobe/加载失败；且 models= 根目录
            由 unet 的 parent.parent 推出，必须落在标准布局（diffusion_models/ 同级）。
            """
            prefer_root = None
            try:
                roots = list(folder_paths.folder_names_and_paths.get(kind, (set(), ()))[0])
            except Exception:
                roots = []
            # 先按「与 unet 同根」排序，保证三件套共享一个标准模型根
            if kind != "diffusion_models" and _RESOLVE_ROOT.get("diffusion_models"):
                pr = _RESOLVE_ROOT["diffusion_models"]
                roots.sort(key=lambda d: 0 if str(d).startswith(pr) else 1)
            for d in roots:
                cand = Path(d) / name
                try:
                    if cand.is_file():
                        s = str(cand)
                        s.encode("ascii")
                        if kind == "diffusion_models":
                            _RESOLVE_ROOT[kind] = str(Path(d).parent)  # 模型根 = diffusion_models 的上级
                        return s
                except UnicodeEncodeError:
                    continue
            p = folder_paths.get_full_path(kind, name)
            if p is None:
                raise RuntimeError(f"{kind} model not found: {name}")
            if kind == "diffusion_models":
                _RESOLVE_ROOT[kind] = str(Path(p).parent.parent)
            return _ascii_path(str(p))

        _RESOLVE_ROOT = {}
        models = {
            "minimax_h3_fl2va_pruned_int8_convrot": _ascii_path(resolve("diffusion_models", unet_name)),
            "qwen3vl_32b_minimax_h3_int8_convrot": _ascii_path(resolve("text_encoders", clip_name)),
            "minimax_h3_video_vae_int8_convrot": _ascii_path(resolve("vae", vae_name)),
        }
        settings = {"sampler": sampler, "steps": int(steps)}

        # VRAM 预算：auto 按空闲显存决定（与桌面/游戏共存），显式值直接透传
        budget = None
        if vram_budget == "auto":
            try:
                budget = tela.auto_vram_budget(tela.free_vram_mib(root))
            except Exception:
                budget = None
        else:
            budget = vram_budget

        # ── 标准输入构造：与 Studio 内部完全同一函数 ──
        rows = tela.options(models, settings, str(root), vram_budget=budget,
                            spark=bool(spark), audio="none")
        rows = _set_row(rows, "quant=text=", quant_text)
        rows = _set_row(rows, "quant=dit=", quant_dit)
        if lora_name and lora_name != "none":
            lora_path = folder_paths.get_full_path("loras", lora_name)
            if lora_path is None:
                raise RuntimeError(f"LoRA not found: {lora_name}")
            rows = _set_row(rows, "lora=", f"{_ascii_path(lora_path)}:{float(lora_strength):g}")

        # 参考图 = prompt 编码器参考（与 Studio 相同：sheets + prompt-refs 行）
        from PIL import Image  # noqa: PLC0415
        # 注意：tela/ffprobe 以 ANSI 处理路径，中文路径会坏 —— 落在纯 ASCII 的系统 temp
        import tempfile  # noqa: PLC0415
        tmp_dir = Path(tempfile.gettempdir()) / "h3tela"
        tmp_dir.mkdir(parents=True, exist_ok=True)
        if ref_image is not None:
            rows = _set_row(rows, "prompt-refs=", "s0")
        # 首尾帧锚定（循环动画）：以文件路径传入，tela 用 ffprobe/ffmpeg 读取
        need_ffmpeg = False
        if first_frame is not None:
            fp = tmp_dir / f"first_{secrets.token_hex(4)}.png"
            _pil_from_comfy(first_frame).save(fp)
            rows = _set_row(rows, "first-frame=", str(fp))
            need_ffmpeg = True
        if last_frame is not None:
            lp = tmp_dir / f"last_{secrets.token_hex(4)}.png"
            _pil_from_comfy(last_frame).save(lp)
            rows = _set_row(rows, "last-frame=", str(lp))
            need_ffmpeg = True
        if need_ffmpeg:
            tela.use_tools(_ffmpeg_bin())

        if seed is None or int(seed) < 0:
            seed = secrets.randbits(63)

        standard_input = {
            "schema": "h3anim.tela.standard-input/v1",
            "engine_root": str(root),
            "rows": rows,
            "params": {
                "prompt": prompt, "width": int(width), "height": int(height),
                "frames": int(frames), "seed": int(seed), "sampler": sampler,
                "steps": int(steps), "spark": bool(spark), "vram_budget": budget,
                "ref_image": ref_image is not None,
                "models": models,
                "lora": None if lora_name == "none" else {"file": lora_name, "strength": float(lora_strength)},
                "quant": {"text": quant_text, "dit": quant_dit},
            },
        }

        engine = tela.Engine(str(root), rows)
        t0 = time.perf_counter()
        try:
            sheets = [_pil_from_comfy(ref_image)] if ref_image is not None else []
            frames_rgb, timing = engine.render(
                prompt, int(seed), int(width), int(height), int(frames), sheets=sheets)
            standard_input["timing"] = dict(timing)
            standard_input["elapsed_s"] = round(time.perf_counter() - t0, 2)
        finally:
            if keep_loaded:
                _keep_engine(engine, rows)
            else:
                try:
                    engine.close()
                except Exception:
                    pass
        print(f"[H3Anim:tela] {frames_rgb.shape[1]}x{frames_rgb.shape[2]} x "
              f"{frames_rgb.shape[0]}f seed={seed} in {standard_input['elapsed_s']}s "
              f"(encode {timing.get('encode_ms', 0):.0f}ms · sample {timing.get('sample_ms', 0):.0f}ms · "
              f"decode {timing.get('decode_ms', 0):.0f}ms)")
        out = torch.from_numpy(frames_rgb).contiguous().float().div_(255.0)
        # ComfyUI 的 history/画布只认 ui 输出：把帧批落成 PNG 引用一并返回
        prev_dir = Path(folder_paths.get_temp_directory()) / "h3tela_out" / secrets.token_hex(6)
        prev_dir.mkdir(parents=True, exist_ok=True)
        rel = prev_dir.relative_to(folder_paths.get_temp_directory())
        ui_images = []
        for i, arr in enumerate(frames_rgb):
            fn = f"tela_{i:04d}.png"
            from PIL import Image as _Image  # noqa: PLC0415
            _Image.fromarray(arr).save(prev_dir / fn)
            ui_images.append({"filename": fn, "subfolder": str(rel).replace("\\", "/"), "type": "temp"})
        std_json = json.dumps(standard_input, ensure_ascii=False, indent=2, default=str)
        return {"ui": {"images": ui_images, "standard_input": [std_json]},
                "result": (out, std_json)}


_KEPT = {"engine": None, "rows": None}


def _keep_engine(engine, rows):
    """keep_loaded：保留引擎与权重驻留，同配置的下一次渲染免重载。"""
    prev = _KEPT.get("engine")
    if prev is not None and prev is not engine:
        try:
            prev.close()
        except Exception:
            pass
    _KEPT["engine"] = engine
    _KEPT["rows"] = list(rows)


NODE_CLASS_MAPPINGS = {"H3AnimTelaRender": H3AnimTelaRender}
NODE_DISPLAY_NAME_MAPPINGS = {"H3AnimTelaRender": "H3Anim Tela Render (native)"}
