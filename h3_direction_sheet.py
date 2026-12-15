"""H3AnimDirectionSheet — 一张参考图 → 一次生成八向转面表 → 切片抠像 → 可直入 Studio 项目。

设计要点（对应需求「一次性生成，避免多次生成的细节不一致」）：
  * 单次 H3 Image edit 生成一张 3×3 转面表 —— 所有方向共享同一次采样，
    角色细节（脸/发/服装/比例）天然一致，不存在多次生成的漂移；
  * 网格语义与 H3 Character Studio 的 runtime.DIRECTIONS 完全对齐
    （N=背影视角朝画面上方 … S=正面朝观众），切片即得八向母版；
  * 每格走共享抠像管线（auto_border 键控 → 真透明），满足 Studio
    accept_master 的硬 alpha 要求；
  * project_root 给定（或 "auto"=最近的非示例项目）时，直接调用 Studio 自带的
    Project.import_png + accept_master 入库 —— 用户刷新即可看到 8/8。
"""
import json
import os
import time
from pathlib import Path

import torch

import folder_paths
from .h3_image_studio import H3AnimImageStudio, _image_options
from .h3_one_node import load_presets_bundle

# 与 H3 Character Studio runtime.DIRECTIONS 同一套方向语义（英文原文）
DIR_TEXT = {
    "NW": "the character seen from behind at a three-quarter angle, facing toward the upper-left",
    "N": "the character seen straight from behind, back toward the viewer, facing toward the top",
    "NE": "the character seen from behind at a three-quarter angle, facing toward the upper-right",
    "W": "the character in left side profile, facing toward the left edge",
    "E": "the character in right side profile, facing toward the right edge",
    "SW": "the character seen from the front at a three-quarter angle, facing toward the lower-left",
    "S": "the character seen straight from the front, facing the viewer",
    "SE": "the character seen from the front at a three-quarter angle, facing toward the lower-right",
}
# 3×3 行优先索引（中心 4 = 参考姿势格，不产出方向）
RING_ORDER = ["NW", "N", "NE", "W", "E", "SW", "S", "SE"]
CELL_INDEX = {"NW": 0, "N": 1, "NE": 2, "W": 3, "E": 5, "SW": 6, "S": 7, "SE": 8}

SHEET_PROMPT = (
    "Using the character in image_1 as the exact identity reference, create an 8-direction "
    "turnaround sheet of this same character laid out as a strict 3x3 grid on a plain flat "
    "white background. Every cell shows the full character standing upright in a neutral idle "
    "pose, same face, same hair, same outfit, same body proportions, same lighting, "
    "{style}. Cell layout: top-left cell shows {nw}; top-middle cell shows {n}; "
    "top-right cell shows {ne}; middle-left cell shows {w}; the center cell shows the "
    "character in the exact same pose and framing as image_1; middle-right cell shows {e}; "
    "bottom-left cell shows {sw}; bottom-middle cell shows {s}; bottom-right cell shows {se}. "
    "Every figure fits completely inside its own cell with a clear empty margin; no body parts "
    "or accessories cross the cell boundaries into neighbouring cells. "
    "No text, no letters, no labels, no grid lines, no borders, no extra characters, "
    "only the plain white background."
)


def _recent_project():
    """recent.json 里第一个非示例项目（用户自己的项目优先）。"""
    import json as _json
    p = Path(os.environ.get("APPDATA", "")) / "H3 Character Studio" / "workshop" / "recent.json"
    try:
        rows = _json.loads(p.read_text(encoding="utf-8"))
    except Exception:
        return None
    for r in rows:
        if "\\examples\\" not in str(r) and (Path(r) / "studio.sqlite").is_file():
            return str(r)
    return None


def _studio_project():
    """导入 Studio 的 Project 类（复用其入库/校验/归一化逻辑）。"""
    import sys
    from .h3_tela_node import _studio_source
    src = _studio_source()
    if src is None:
        raise RuntimeError("H3 Character Studio source not found (H3STUDIO_SOURCE).")
    if str(src) not in sys.path:
        sys.path.insert(0, str(src))
    from h3_character_studio.studio.project import Project  # noqa: PLC0415
    return Project


def _keep_main_component(rgba: "torch.Tensor") -> "torch.Tensor":
    """每格只保留最大连通域（≥10% 面积），清掉邻格渗入的越界残件（如脚底）。"""
    try:
        from scipy import ndimage  # noqa: PLC0415
    except Exception:
        return rgba
    import numpy as np  # noqa: PLC0415
    out = rgba.clone()
    for i in range(out.shape[0]):
        arr = out[i].numpy()
        mask = arr[..., 3] > 0.35
        if not mask.any():
            continue
        lab, n = ndimage.label(mask)
        if n <= 1:
            continue
        sizes = ndimage.sum(mask, lab, range(1, n + 1))
        keep = int(sizes.argmax()) + 1
        threshold = sizes.max() * 0.10
        good = np.isin(lab, [j + 1 for j in range(n) if sizes[j] >= threshold])
        arr[..., 3] = arr[..., 3] * good
        out[i] = torch.from_numpy(arr)
    return out


class H3AnimDirectionSheet:
    """一次生成八向转面表，切片抠像，可选直接写入 Studio 项目。"""

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "style_hint": ("STRING", {
                    "default": "the same art style as the reference image",
                    "multiline": False}),
                "sheet_width": ("INT", {"default": 1536, "min": 768, "max": 2048, "step": 64}),
                "sheet_height": ("INT", {"default": 1920, "min": 768, "max": 2560, "step": 64}),
                "seed": ("INT", {"default": 0, "min": 0, "max": 0xFFFFFFFFFFFFFFFF}),
                "project_root": ("STRING", {
                    "default": "",
                    "tooltip": "Studio 项目目录；留空=只出图；auto=最近的非示例项目"}),
                "save_name": ("STRING", {"default": ""}),
            },
            "optional": {
                "ref_image": ("IMAGE",),
                "ref_path": ("STRING", {
                    "default": "",
                    "tooltip": "参考图绝对路径（ref_image 为空时使用，供外部程序编排）"}),
                "prompt_extra": ("STRING", {"default": "", "multiline": True}),
            },
        }

    RETURN_TYPES = ("IMAGE", "IMAGE", "STRING")
    RETURN_NAMES = ("directions", "sheet", "manifest")
    FUNCTION = "render"
    CATEGORY = "H3Anim"
    OUTPUT_NODE = True

    def render(self, ref_image=None, style_hint="", sheet_width=1536, sheet_height=1920, seed=0,
               project_root="", save_name="", prompt_extra="", ref_path=""):
        # 参考图二选一：IMAGE 输入，或外部编排传入的绝对路径（Studio 按钮走这条）
        if ref_image is None:
            rp = (ref_path or "").strip()
            if not rp or not Path(rp).is_file():
                raise ValueError("ref_image or ref_path is required (one reference image)")
            import numpy as np  # noqa: PLC0415
            from PIL import Image  # noqa: PLC0415
            with Image.open(rp) as im:
                ref_image = torch.from_numpy(np.asarray(im.convert("RGB"))).float().div_(255.0).unsqueeze(0)
        t_all = time.perf_counter()
        prompt = SHEET_PROMPT.format(
            style=style_hint.strip() or "the same art style as the reference image",
            nw=DIR_TEXT["NW"], n=DIR_TEXT["N"], ne=DIR_TEXT["NE"],
            w=DIR_TEXT["W"], e=DIR_TEXT["E"],
            sw=DIR_TEXT["SW"], s=DIR_TEXT["S"], se=DIR_TEXT["SE"],
        )
        if prompt_extra.strip():
            prompt += " " + prompt_extra.strip()

        # ── 单次生成转面表（复用 Image Studio 的 edit 管线：2步 pDMD、无 CFG）──
        cfg = {
            "prompt": prompt,
            "image_width": int(sheet_width),
            "image_height": int(sheet_height),
            "seed": int(seed),
            "image_steps": 2,
            "image_batch": 1,
        }
        nid = f"dirsheet_{int(time.time())}"
        studio = H3AnimImageStudio()
        sheet_batch, t_load, t_cond, t_sample = H3AnimImageStudio._generate(
            studio, nid, cfg, _image_options(), load_presets_bundle(),
            1, ref_image, None, None,
        )
        sheet = sheet_batch[0]  # (H,W,3)

        # ── 3×3 切片 → 环向 8 格 ──
        h, w = int(sheet.shape[0]), int(sheet.shape[1])
        ch, cw = h // 3, w // 3
        cells = []
        for d in RING_ORDER:
            i = CELL_INDEX[d]
            r, c = divmod(i, 3)
            cells.append(sheet[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw])
        cell_batch = torch.stack(cells, dim=0)  # (8,ch,cw,3)

        # ── 抠像：auto_border 键控 → 真透明（accept_master 要求硬 alpha）──
        from .matting import compute_rgba_frames  # noqa: PLC0415
        rgba, _ = compute_rgba_frames(
            images=cell_batch, external_mask=None, bg_mode="auto_border",
            custom_hex="#ffffff", key_tolerance=0.16, edge_softness=0.08,
            spill_suppression=0.5, protect_interior=True, alpha_erode_px=0,
        )
        rgba = rgba.detach().cpu().clamp(0.0, 1.0)
        rgba = _keep_main_component(rgba)
        sheet = sheet.detach().cpu()

        # ── 落盘（带 alpha 的 PNG 才是产品）──
        name = (save_name or "directions").strip() or "directions"
        safe = "".join(ch2 if ch2.isalnum() or ch2 in "-_" else "_" for ch2 in name)
        out_root = Path(folder_paths.get_output_directory()) / "H3Directions" / safe
        out_root.mkdir(parents=True, exist_ok=True)
        from PIL import Image  # noqa: PLC0415
        import numpy as np  # noqa: PLC0415
        cell_paths = {}
        for i, d in enumerate(RING_ORDER):
            arr = (rgba[i].numpy() * 255.0).round().astype(np.uint8)
            fp = out_root / f"{d}.png"
            Image.fromarray(arr, "RGBA").save(fp)
            cell_paths[d] = str(fp)
        sheet_fp = out_root / "sheet.png"
        Image.fromarray((sheet.numpy() * 255.0).round().astype(np.uint8), "RGB").save(sheet_fp)

        # ── 可选：直接入库 Studio 项目（复用其 import_png + accept_master）──
        manifest = {
            "schema": "h3anim.direction-sheet/v1",
            "sheet": str(sheet_fp),
            "cells": cell_paths,
            "order": RING_ORDER,
            "grid": "3x3 row-major; index4=center(reference pose); sliced ring=8 directions",
            "seed": int(seed),
            "prompt": prompt,
            "timing": {"load": round(t_load, 2), "cond": round(t_cond, 2),
                       "sample": round(t_sample, 2), "total": round(time.perf_counter() - t_all, 2)},
            "project": {"root": None, "imported": [], "errors": {}},
        }
        root = (project_root or "").strip()
        if root.lower() == "auto":
            root = _recent_project() or ""
        if root:
            try:
                Project = _studio_project()
                proj = Project(root)
                for d in RING_ORDER:
                    try:
                        rec = proj.import_png(
                            cell_paths[d], name=f"{safe}-{d}",
                            provenance={"provider": "generated-turnaround", "sheet": str(sheet_fp)})
                        proj.accept_master(rec["id"], d)
                        manifest["project"]["imported"].append(d)
                    except Exception as exc:  # noqa: BLE001 —单方向失败不拖垮其余
                        manifest["project"]["errors"][d] = f"{type(exc).__name__}: {exc}"
                manifest["project"]["root"] = root
            except Exception as exc:  # noqa: BLE001
                manifest["project"]["errors"]["_open"] = f"{type(exc).__name__}: {exc}"

        imported = manifest["project"]["imported"]
        print(f"[H3Anim:dirsheet] {sheet_width}x{sheet_height} sheet -> 8 cells in "
              f"{manifest['timing']['total']}s | saved {out_root} | imported {len(imported)}/8"
              + (f" | errors: {manifest['project']['errors']}" if manifest["project"]["errors"] else ""))

        std_json = json.dumps(manifest, ensure_ascii=False, indent=2)
        # ui 输出：转面表预览 + manifest（ComfyUI history 只记录 ui）
        prev_dir = Path(folder_paths.get_temp_directory()) / "h3dirsheet"
        prev_dir.mkdir(parents=True, exist_ok=True)
        fn = f"sheet_{int(time.time())}.png"
        Image.fromarray((sheet.numpy() * 255.0).round().astype(np.uint8), "RGB").save(prev_dir / fn)
        return {"ui": {"images": [{"filename": fn, "subfolder": "h3dirsheet", "type": "temp"}],
                       "manifest": [std_json]},
                "result": (rgba[..., :3], sheet, std_json)}


NODE_CLASS_MAPPINGS = {"H3AnimDirectionSheet": H3AnimDirectionSheet}
NODE_DISPLAY_NAME_MAPPINGS = {"H3AnimDirectionSheet": "H3Anim Direction Sheet (8-way from 1 image)"}
