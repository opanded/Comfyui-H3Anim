"""H3Anim Image Studio — MiniMax-H3-Image + pDMD 2-step batch image generation.

T2I and edit (image_1 + references) with the pDMD 2-NFE LoRA (arXiv 2609.35768,
Apache-2.0), reusing the H3Anim injection registry, model cache and matting
pipeline so stills slot straight into the video studio's asset flow.

Pipeline (mirrors akhaliq/minimax-h3-image-pdmd-2step, verified in stock ComfyUI):
  UNETLoader -> LoraLoaderModelOnly (pDMD, strength 1.0) -> MiniMaxH3SigmaShift
  (shift_video 12 / shift_audio 3) -> MiniMaxH3ImageConditioning -> BasicGuider
  (no CFG — the LoRA is guidance-distilled; negative prompt is ignored)
  -> euler + simple, steps 2, denoise 1.0 -> SamplerCustomAdvanced -> VAEDecode.
"""

import json
import os
import random
import time

import torch
import folder_paths
import nodes
import comfy.model_management as mm

from .h3_one_node import (
    _STUDIO_RGBA_CACHE,
    _call_core,
    _get_cached_clip,
    _get_cached_vae,
    _MODEL_CACHE,
    _list_bg_removal_models,
    _normalize_rgba,
    _retention_keep,
    _run_matting_and_thumbs,
    _selections_from_cfg,
    _resolve_injections,
    _slugify,
    compile_body_desc,
    compile_preset_prompt,
    get_all_options,
    load_presets_bundle,
)

_IMAGE_LORA_LABEL = "pDMD 2-step (H3-Image, guidance-distilled)"
_IMAGE_LORA_HINTS = ("pdmd", "2nfe", "2step")

_INJECTION_AXES = ("camera", "framing", "shot_size")


def _list_image_unets() -> list[str]:
    try:
        names = folder_paths.get_filename_list("diffusion_models")
    except Exception:
        return []
    return [n for n in names if "h3_image" in n.lower() or "h3-image" in n.lower()]


def _list_image_vaes() -> list[str]:
    try:
        names = folder_paths.get_filename_list("vae")
    except Exception:
        return []
    return [n for n in names if "h3_image" in n.lower() or "h3-image" in n.lower()]


def _list_image_loras() -> list[str]:
    try:
        names = folder_paths.get_filename_list("loras")
    except Exception:
        return []
    return ["none"] + [n for n in names if any(h in n.lower() for h in _IMAGE_LORA_HINTS)]


def _image_options() -> dict:
    return {
        "image_unets": _list_image_unets(),
        "image_vaes": _list_image_vaes(),
        "image_loras": _list_image_loras(),
        "bg_models": _list_bg_removal_models(),
    }


def _pick_image_model(items: list[str], keywords: list[str], fallback: str = "") -> str:
    for kw in keywords:
        for it in items:
            if kw in it.lower():
                return it
    return items[0] if items else fallback


class H3AnimImageStudio:
    """Batch T2I / edit stills with the pDMD 2-step LoRA and the H3Anim injection axes."""

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "config_json": ("STRING", {"default": "{}", "multiline": False}),
            },
            "optional": {
                "edit_image_1": ("IMAGE",),
                "edit_image_2": ("IMAGE",),
                "edit_image_3": ("IMAGE",),
                "external_mask": ("MASK",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    RETURN_TYPES = ("IMAGE", "MASK", "IMAGE", "STRING")
    RETURN_NAMES = ("images", "alpha_mask", "sprite_sheet", "atlas_json")
    FUNCTION = "run"
    OUTPUT_NODE = True
    CATEGORY = "H3Anim"

    @classmethod
    def IS_CHANGED(cls, config_json="{}", **kwargs):
        return random.random()

    def run(
        self,
        config_json="{}",
        edit_image_1=None,
        edit_image_2=None,
        edit_image_3=None,
        external_mask=None,
        unique_id=None,
    ):
        nid = str(unique_id or "img_default")
        try:
            cfg = json.loads(config_json or "{}")
            if not isinstance(cfg, dict):
                cfg = {}
        except Exception:
            cfg = {}

        opts = get_all_options()
        img_opts = _image_options()
        bundle = load_presets_bundle()

        t_all = time.perf_counter()
        batch = max(1, int(cfg.get("image_batch", 1)))
        images_out, t_load, t_cond, t_sample = self._generate(
            nid, cfg, img_opts, bundle, batch,
            edit_image_1, edit_image_2, edit_image_3,
        )

        # Matting via the shared pipeline (external mask, model backend, or keyer).
        matte_cfg = {k: cfg[k] for k in (
            "bg_removal_model", "bg_mode", "custom_hex", "key_tolerance",
            "edge_softness", "spill_suppression", "protect_interior", "alpha_erode_px",
        ) if k in cfg}
        _run_matting_and_thumbs(nid, images_out, matte_cfg, external_mask=external_mask)
        matted = _normalize_rgba(_STUDIO_RGBA_CACHE.get(nid, images_out))

        # Game-coexist mode: unload everything right after this run.
        if bool(cfg.get("game_coexist", False)):
            from .h3_one_node import _release_all_models
            _MODEL_CACHE.pop("image_model", None)
            _release_all_models()

        # Optional sprite packing of the stills (single sheet, one column per image).
        sheet = None
        atlas_list = []
        if bool(cfg.get("image_pack_sheet", False)):
            from .matting import stabilize_and_pack
            cell_w = int(matted.shape[2])
            cell_h = int(matted.shape[1])
            cols = min(batch, int(cfg.get("sheet_columns", max(1, batch))))
            rows = (batch + cols - 1) // cols
            sheet = torch.zeros((cell_h * rows, cell_w * cols, 4))
            for i in range(batch):
                r, c = divmod(i, cols)
                sheet[r * cell_h:(r + 1) * cell_h, c * cell_w:(c + 1) * cell_w] = matted[i]
            atlas_list = [{
                "meta": {"asset": _slugify(cfg.get("asset_name", "stills"), "stills"), "kind": "image_stills"},
                "cell": {"w": cell_w, "h": cell_h}, "columns": cols, "rows": rows,
                "count": batch,
            }]

        t_total = time.perf_counter() - t_all
        print(f"[H3Anim-Image] {batch} still(s) in {t_total:.1f}s "
              f"(load {t_load:.1f}s | cond {t_cond:.1f}s | sample {t_sample:.1f}s, 2 steps)")

        alpha = matted[..., 3]
        # preview thumbs: _run_matting_and_thumbs writes f_*.png into temp/h3one_<nid>
        preview_files = [
            {"filename": f"f_{i:04d}.png", "subfolder": f"h3one_{nid}", "type": "temp"}
            for i in range(int(matted.shape[0]))
        ]
        return {
            "ui": {
                "h3anim_image": [{
                    "node_id": nid,
                    "preview_frames": preview_files,
                    "cache_bust": int(time.time() * 1000),
                    "t_total": round(t_total, 1),
                }],
            },
            "result": (matted, alpha, sheet, json.dumps(atlas_list[0] if len(atlas_list) == 1 else atlas_list, indent=2)),
        }

    def _generate(self, nid, cfg, img_opts, bundle, batch, edit_image_1, edit_image_2, edit_image_3):
        # --- model selection ---
        unet_name = cfg.get("image_unet") or _pick_image_model(
            img_opts["image_unets"], ["h3_image", "h3-image", "minimax_h3_image"])
        # text encoder: same Qwen3-VL family; reuse the shared clip cache when the name matches
        clip_name = cfg.get("clip_name") or self._pick_clip(img_opts)
        vae_name = cfg.get("image_vae") or _pick_image_model(
            img_opts["image_vaes"], ["h3_image", "h3-image", "image_vae"])
        lora_name = cfg.get("image_lora")
        if lora_name is None:
            cands = [n for n in img_opts["image_loras"] if n != "none"]
            lora_name = cands[0] if cands else "none"
        lora_strength = float(cfg.get("image_lora_strength", 1.0))

        steps = int(cfg.get("image_steps", 2))
        shift_video = float(cfg.get("image_shift_video", 12.0))
        shift_audio = float(cfg.get("image_shift_audio", 3.0))
        seed = int(cfg.get("seed", 123456))

        # --- prompt: preset template + injections, same registry as the video studio ---
        selections = _selections_from_cfg(bundle, cfg)
        injections = _resolve_injections(bundle, selections)
        body_desc = compile_body_desc(cfg.get("char_height", ""), cfg.get("char_build", ""), cfg.get("char_age", ""))
        final_prompt = (cfg.get("prompt") or "").strip()
        anims = bundle.get("animations", {})
        tpl = (anims.get(cfg.get("prompt_preset")) or {}).get("template", "")
        if tpl and not final_prompt:
            final_prompt = compile_preset_prompt(bundle, cfg.get("prompt_preset"), selections,
                                                 bool(cfg.get("loop_lock", False)), body_desc)
        for ph, val in injections.items():
            final_prompt = final_prompt.replace(ph, val)
        final_prompt = final_prompt.replace("{BODY_DESC}", body_desc)
        final_prompt = final_prompt.replace("{RETENTION_KEEP}", _retention_keep(body_desc))

        edit_images = [im for im in (edit_image_1, edit_image_2, edit_image_3) if im is not None]
        w = int(cfg.get("image_width", 2048))
        h = int(cfg.get("image_height", 2048))

        # --- model build (cached) ---
        t0 = time.perf_counter()
        model_key = ("image", unet_name, lora_name, round(lora_strength, 4), shift_video, shift_audio)
        cached = _MODEL_CACHE.get("image_model")
        if cached and cached[0] == model_key:
            model = cached[1]
        else:
            (base,) = _call_core("UNETLoader", unet_name=unet_name, weight_dtype="default")
            model = base.clone()
            if lora_name and lora_name != "none" and abs(lora_strength) > 1e-4:
                (model,) = _call_core("LoraLoaderModelOnly", model=model, lora_name=lora_name,
                                      strength_model=lora_strength)
            if "MiniMaxH3SigmaShift" in nodes.NODE_CLASS_MAPPINGS:
                (model,) = _call_core("MiniMaxH3SigmaShift", model=model,
                                      shift_video=shift_video, shift_audio=shift_audio)
            _MODEL_CACHE["image_model"] = (model_key, model)
        clip = _get_cached_clip(clip_name)
        vae = _get_cached_vae(vae_name) if vae_name else None
        t_load = time.perf_counter() - t0

        # --- conditioning (re-encoded per prompt; cheap vs sampling) ---
        t0 = time.perf_counter()
        ref_dict = {}
        if edit_images:
            for i, im in enumerate(edit_images):
                ref_dict[f"image_{i + 1}"] = im
        positive, latent = _call_core(
            "MiniMaxH3ImageConditioning",
            clip=clip,
            vae=vae,
            prompt=final_prompt,
            width=w,
            height=h,
            images=ref_dict if ref_dict else None,
        )
        t_cond = time.perf_counter() - t0

        # --- 2-step sampling, no CFG (guidance-distilled LoRA) ---
        t0 = time.perf_counter()
        latents = []
        for b in range(batch):
            (noise,) = _call_core("RandomNoise", noise_seed=seed + b)
            (guider,) = _call_core("BasicGuider", model=model, conditioning=positive)
            (sampler,) = _call_core("KSamplerSelect", sampler_name="euler")
            (sigmas,) = _call_core("BasicScheduler", model=model, scheduler="simple",
                                   steps=steps, denoise=1.0)
            sampled, _ = _call_core(
                "SamplerCustomAdvanced",
                noise=noise, guider=guider, sampler=sampler, sigmas=sigmas, latent_image=latent,
            )
            latents.append(sampled)
        if len(latents) > 1:
            # decode each separately: image latents carry a 1-frame video shape
            decoded = []
            for s in latents:
                (img,) = _call_core("VAEDecode", samples=s, vae=vae)
                decoded.append(img)
            images_out = torch.cat(decoded, dim=0)
        else:
            (images_out,) = _call_core("VAEDecode", samples=latents[0], vae=vae)
        t_sample = time.perf_counter() - t0

        return images_out, t_load, t_cond, t_sample

    def _pick_clip(self, img_opts):
        try:
            names = folder_paths.get_filename_list("text_encoders")
        except Exception:
            names = []
        for n in names:
            low = n.lower()
            if ("qwen3vl" in low or "minimax" in low) and "32b" in low:
                return n
        for n in names:
            if "qwen3vl" in n.lower():
                return n
        return names[0] if names else ""



def get_image_options() -> dict:
    return {**get_all_options(), **_image_options()}


def _release_image_model():
    cached = _MODEL_CACHE.pop("image_model", None)
    if cached is not None:
        try:
            mm.unload_model_and_clones(cached[1].patcher)
            mm.soft_empty_cache()
        except Exception:
            pass
