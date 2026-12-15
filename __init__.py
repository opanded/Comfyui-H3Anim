import torch
from aiohttp import web
from server import PromptServer

from .h3_one_node import (
    H3AnimOneNode,
    _release_all_models,
    clear_history,
    compute_best_loop_indices,
    delete_history_item,
    export_batch,
    export_from_cache,
    export_history_sequence,
    export_video_from_cache,
    get_all_options,
    list_history,
    load_history_into_node,
    rematte_from_cache,
    toggle_history_star,
)
from .h3_image_studio import H3AnimImageStudio, get_image_options
from .h3_tela_node import H3AnimTelaRender
from .h3_direction_sheet import H3AnimDirectionSheet

NODE_CLASS_MAPPINGS = {
    "H3AnimOneNode": H3AnimOneNode,
    "H3AnimImageStudio": H3AnimImageStudio,
    "H3AnimTelaRender": H3AnimTelaRender,
    "H3AnimDirectionSheet": H3AnimDirectionSheet,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "H3AnimOneNode": "H3Anim One-Node Studio",
    "H3AnimImageStudio": "H3Anim Image Studio (pDMD 2-step)",
    "H3AnimTelaRender": "H3Anim Tela Render (native)",
    "H3AnimDirectionSheet": "H3Anim Direction Sheet (8-way from 1 image)",
}

WEB_DIRECTORY = "./web/js"

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]


@PromptServer.instance.routes.get("/h3anim/options")
async def h3anim_get_options(request):
    return web.json_response({"ok": True, **get_image_options()})


@PromptServer.instance.routes.get("/h3anim/vram")
async def h3anim_vram_status(request):
    """Current VRAM headroom + whether --reserve-vram is active on this server."""
    try:
        free_b, total_b = torch.cuda.mem_get_info()
        reserve = getattr(getattr(__import__("comfy.cli_args", fromlist=["args"]), "args", None), "reserve_vram", None)
        return web.json_response({
            "ok": True,
            "free_gb": round(free_b / 2**30, 1),
            "total_gb": round(total_b / 2**30, 1),
            "reserve_vram_gb": reserve,
            "game_coexist_hint": reserve is None,
        })
    except Exception as exc:
        return web.json_response({"ok": False, "error": str(exc)}, status=400)


@PromptServer.instance.routes.post("/h3anim/vram_release")
async def h3anim_vram_release(request):
    """Manual 'give VRAM back to the game' button."""
    try:
        _release_all_models()
        free_b, total_b = torch.cuda.mem_get_info()
        return web.json_response({"ok": True, "free_gb": round(free_b / 2**30, 1)})
    except Exception as exc:
        return web.json_response({"ok": False, "error": str(exc)}, status=400)


@PromptServer.instance.routes.get("/h3anim/history")
async def h3anim_get_history(request):
    return web.json_response({"ok": True, "items": list_history()})


@PromptServer.instance.routes.post("/h3anim/history_load")
async def h3anim_history_load(request):
    try:
        data = await request.json()
        res = load_history_into_node(
            node_id=str(data.get("node_id", "")),
            history_id=str(data.get("history_id", "")),
            cfg=data.get("config", {}),
        )
        return web.json_response({"ok": True, **res})
    except Exception as exc:
        return web.json_response({"ok": False, "error": str(exc)}, status=400)


@PromptServer.instance.routes.post("/h3anim/history_star")
async def h3anim_history_star(request):
    try:
        data = await request.json()
        res = toggle_history_star(
            history_id=str(data.get("history_id", "")),
            starred=data.get("starred"),
        )
        return web.json_response({"ok": True, **res})
    except Exception as exc:
        return web.json_response({"ok": False, "error": str(exc)}, status=400)


@PromptServer.instance.routes.post("/h3anim/history_delete")
async def h3anim_history_delete(request):
    try:
        data = await request.json()
        hid = str(data.get("history_id", ""))
        if hid == "__ALL__":
            clear_history(keep_starred=True)
        else:
            delete_history_item(hid)
        return web.json_response({"ok": True, "items": list_history()})
    except Exception as exc:
        return web.json_response({"ok": False, "error": str(exc)}, status=400)


@PromptServer.instance.routes.post("/h3anim/rematte")
async def h3anim_rematte(request):
    try:
        data = await request.json()
        result = rematte_from_cache(
            node_id=str(data.get("node_id", "")),
            cfg=data.get("config", {}),
        )
        return web.json_response({"ok": True, **result})
    except Exception as exc:
        return web.json_response({"ok": False, "error": str(exc)}, status=400)


@PromptServer.instance.routes.post("/h3anim/auto_loop")
async def h3anim_auto_loop(request):
    try:
        data = await request.json()
        indices = compute_best_loop_indices(
            node_id=str(data.get("node_id", "")),
            target_frames=int(data.get("target_frames", 12)),
            start_frame=int(data.get("start_frame", 0)),
            end_frame=int(data.get("end_frame", -1)),
        )
        return web.json_response({"ok": True, "indices": indices})
    except Exception as exc:
        return web.json_response({"ok": False, "error": str(exc)}, status=400)


@PromptServer.instance.routes.post("/h3anim/studio_export")
async def h3anim_studio_export(request):
    try:
        data = await request.json()
        node_id = str(data.get("node_id", ""))
        state = data.get("state", {})
        mirrored = bool(data.get("mirrored", False))
        if data.get("video"):
            result = export_video_from_cache(node_id=node_id, state=state, mirrored=mirrored)
            return web.json_response({"ok": True, **result})
        items = data.get("items")
        if items is not None:
            indices = None if items == "all" else [int(x) for x in items]
            result = export_batch(node_id, state, indices=indices, mirrored=mirrored)
            return web.json_response({"ok": True, **result})
        result = export_from_cache(node_id=node_id, state=state, mirrored=mirrored)
        return web.json_response({"ok": True, **result})
    except Exception as exc:
        return web.json_response({"ok": False, "error": str(exc)}, status=400)


@PromptServer.instance.routes.post("/h3anim/export_sequence")
async def h3anim_export_sequence(request):
    """历史动画 → 全尺寸 RGBA PNG 序列（H3 Character Studio「从 H3Anim 导入」用）。"""
    try:
        data = await request.json()
        result = export_history_sequence(str(data.get("history_id") or ""))
        return web.json_response({"ok": True, **result})
    except Exception as exc:
        return web.json_response({"ok": False, "error": str(exc)}, status=400)