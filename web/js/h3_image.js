/**
 * H3Anim Image Studio (pDMD 2-step) — frontend panel.
 *
 * A compact control panel for the H3AnimImageStudio node: model selectors,
 * prompt preset + injection axes (shared registry with the video studio),
 * batch size, and matting options. The pDMD recipe (euler/simple, 2 steps,
 * no CFG) is enforced by the backend; only steps 2-4 and shift are exposed.
 */
import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

const IMG_NODES = new Map();

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
}

function injectImgStyles() {
    if (document.getElementById("h3anim-image-styles")) return;
    const s = document.createElement("style");
    s.id = "h3anim-image-styles";
    s.textContent = `
.h3img-panel { position: absolute; inset: 0; overflow: auto; padding: 10px 12px;
    font: 11px/1.45 system-ui, sans-serif; color: #dfe3ee; box-sizing: border-box; }
.h3img-sec { margin: 0 0 10px; border: 1px solid #394257; border-radius: 6px; background: #1b1e2a; }
.h3img-sec > summary { padding: 5px 9px; cursor: pointer; font-weight: 600; color: #a9b3cc;
    user-select: none; letter-spacing: .02em; }
.h3img-sec > summary::marker { color: #6f7ba0; }
.h3img-body { padding: 7px 9px 9px; display: flex; flex-direction: column; gap: 6px; }
.h3img-row { display: flex; align-items: center; gap: 6px; }
.h3img-row > label { flex: 0 0 108px; color: #9aa3bd; }
.h3img-row > select, .h3img-row > input { flex: 1; min-width: 0; background: #12141d;
    color: #dfe3ee; border: 1px solid #394257; border-radius: 4px; padding: 3px 6px; }
.h3img-row > input[type="number"] { flex: 0 0 76px; }
.h3img-badge { display: inline-block; padding: 1px 7px; border-radius: 999px;
    background: #2b3350; color: #b9c6ee; font-size: 10px; }
.h3img-note { color: #7f89a6; font-size: 10px; }
.h3img-btn { align-self: flex-start; padding: 4px 14px; border: 1px solid #4a5a8a;
    border-radius: 5px; background: #2b3350; color: #dfe3ee; cursor: pointer; }
.h3img-btn:hover { background: #35406b; }
.h3img-boot { display: flex; align-items: center; justify-content: center; height: 120px;
    color: #7f89a6; font-size: 11px; animation: h3img-pulse 1.2s ease-in-out infinite; }
@keyframes h3img-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
`;
    document.head.appendChild(s);
}

function mkSelect(row, label, options, current, onChange) {
    row.appendChild(el("label", "", label));
    const sel = document.createElement("select");
    const opts = Array.isArray(options) ? options : Object.keys(options || {});
    const vals = opts.map((o) => (typeof o === "string" ? o : o.value ?? o.key));
    const names = opts.map((o) => (typeof o === "string" ? o : o.label ?? o.name ?? o.value));
    vals.forEach((v, i) => {
        const op = document.createElement("option");
        op.value = v; op.textContent = names[i];
        sel.appendChild(op);
    });
    if (current && vals.includes(current)) sel.value = current;
    sel.addEventListener("change", () => onChange(sel.value));
    row.appendChild(sel);
    return sel;
}

function mkNumber(row, label, current, step, onChange) {
    row.appendChild(el("label", "", label));
    const inp = document.createElement("input");
    inp.type = "number"; inp.step = step ?? 1; inp.value = current ?? 0;
    inp.addEventListener("change", () => onChange(Number(inp.value)));
    row.appendChild(inp);
}

function mkText(row, label, current, onChange, multiline) {
    row.appendChild(el("label", "", label));
    const inp = multiline ? document.createElement("textarea") : document.createElement("input");
    inp.style.cssText = multiline
        ? "flex:1;min-width:0;min-height:64px;background:#12141d;color:#dfe3ee;border:1px solid #394257;border-radius:4px;padding:4px 6px;font:11px/1.4 system-ui;resize:vertical;"
        : "";
    if (!multiline) { inp.type = "text"; }
    inp.value = current ?? "";
    inp.addEventListener("change", () => onChange(inp.value));
    row.appendChild(inp);
}

function section(root, title, open) {
    const d = el("details", "h3img-sec");
    d.open = !!open;
    d.appendChild(el("summary", "", title));
    const body = el("div", "h3img-body");
    d.appendChild(body);
    root.appendChild(d);
    return body;
}

// 与后端 _pick_image_model / _pick_clip 相同的偏好顺序：
// 配置为空时先在前端把"下拉会显示的值"写进 cfg，保证所见即所用
function pickMatch(items, keywords, fallback = "") {
    for (const kw of keywords) {
        const hit = (items || []).find((s) => String(s).toLowerCase().includes(kw));
        if (hit) return hit;
    }
    return fallback || ((items && items[0]) || "");
}

app.registerExtension({
    name: "H3Anim.ImageStudio",
    async nodeCreated(node) {
        if (node.comfyClass !== "H3AnimImageStudio") return;
        injectImgStyles();

        const cfgWidget = node.widgets?.find((w) => w.name === "config_json");
        if (cfgWidget) {
            cfgWidget.type = "hidden";
            cfgWidget.computeSize = () => [0, -4];
        }

        let saved = {};
        try { saved = JSON.parse(cfgWidget?.value || "{}"); } catch { saved = {}; }

        const cfg = {
            asset_name: saved.asset_name || "stills",
            image_unet: saved.image_unet || "",
            clip_name: saved.clip_name || "",
            image_vae: saved.image_vae || "",
            image_lora: saved.image_lora || "",
            image_lora_strength: Number(saved.image_lora_strength ?? 1.0),
            image_steps: Number(saved.image_steps ?? 2),
            image_shift_video: Number(saved.image_shift_video ?? 12.0),
            image_batch: Number(saved.image_batch ?? 1),
            image_width: Number(saved.image_width ?? 2048),
            image_height: Number(saved.image_height ?? 2048),
            prompt_preset: saved.prompt_preset || "",
            prompt: saved.prompt || "",
            style_preset: saved.style_preset || "Realistic Pixel Art (Daggerfall 2.5D)",
            backdrop_preset: saved.backdrop_preset || "Neutral Gray (#808080)",
            camera_preset: saved.camera_preset || "Eye-Level",
            shot_size_preset: saved.shot_size_preset || "Full-Body",
            char_height: saved.char_height || "",
            char_build: saved.char_build || "",
            bg_removal_model: saved.bg_removal_model || "none (use bg_mode keyer)",
            bg_mode: saved.bg_mode || "auto_border",
            edge_softness: Number(saved.edge_softness ?? 0.06),
            spill_suppression: Number(saved.spill_suppression ?? 0.65),
            image_pack_sheet: Boolean(saved.image_pack_sheet),
            game_coexist: Boolean(saved.game_coexist),
            sheet_columns: Number(saved.sheet_columns ?? 4),
            seed: Number(saved.seed ?? 123456),
            preview_height: Math.max(48, Math.min(640, Number(saved.preview_height ?? 160) || 160)),
            preview_height_last: Number(saved.preview_height_last ?? 160),
        };
        const save = () => { if (cfgWidget) cfgWidget.value = JSON.stringify(cfg); };

        let OPTS = null;
        let lastBust = 0; // survived buildPanel rebuilds
        const refresh = async () => {
            try {
                const res = await fetch("/h3anim/options");
                const j = await res.json();
                OPTS = j.ok ? j : null;
            } catch { OPTS = null; }
            buildPanel();
        };

        const root = el("div", "h3img-panel");
        root.appendChild(el("div", "h3img-boot", "正在加载模型列表…"));
        const ui = node.addDOMWidget("h3anim_image_ui", "custom", root, {
            serialize: false,
            getValue: () => undefined,
            setValue: () => {},
        });
        ui.computeSize = () => [node.size[0], node.size[1] - 32];

        const setNum = (k, lo, hi) => (v) => { cfg[k] = Math.min(hi, Math.max(lo, Number(v) || 0)); save(); };
        const setStr = (k) => (v) => { cfg[k] = v; save(); };

        function buildPanel() {
            root.innerHTML = "";
            const O = OPTS || {};

            const head = section(root, "图像工作室 · pDMD 2 步（H3-Image）", true);
            const badge = el("span", "h3img-badge", "2 步 · 无 CFG · euler/simple");
            head.appendChild(el("div", "h3img-row")).appendChild(badge);
            const note = el("div", "h3img-note",
                "pDMD LoRA 已做引导蒸馏：负向提示词会被忽略。建议 2 步；仅当 2 步出现漂移时改用 3–4 步。");
            head.appendChild(note);
            mkNumber(head, "批量张数", cfg.image_batch, 1, setNum("image_batch", 1, 16));
            mkNumber(head, "随机种子", cfg.seed, 1, setNum("seed", 0, 2 ** 48));

            const gen = section(root, "生成", true);
            // 空配置先按后端同款偏好挑好，避免"下拉显示 A、后端用 B"
            if (!cfg.image_unet) { cfg.image_unet = pickMatch(O.image_unets, ["h3_image", "h3-image", "minimax_h3_image"]); save(); }
            if (!cfg.clip_name) { cfg.clip_name = pickMatch(O.clips, ["qwen3vl_32b", "qwen3vl", "minimax"]); save(); }
            if (!cfg.image_vae) { cfg.image_vae = pickMatch(O.image_vaes, ["h3_image", "h3-image", "image_vae"]); save(); }
            if (!cfg.image_lora) {
                // 默认挂上 pDMD LoRA（工作室的核心配方；与后端缺省行为一致）
                const cands = (O.image_loras || []).filter((s) => s && s !== "none");
                cfg.image_lora = cands[0] || "none";
                save();
            }
            mkSelect(gen, "扩散模型", O.image_unets || [], cfg.image_unet, setStr("image_unet"));
            mkSelect(gen, "文本编码器", O.clips || [], cfg.clip_name, setStr("clip_name"));
            mkSelect(gen, "图像 VAE", O.image_vaes || [], cfg.image_vae, setStr("image_vae"));
            mkSelect(gen, "pDMD LoRA", O.image_loras || ["none"], cfg.image_lora, setStr("image_lora"));
            mkNumber(gen, "LoRA 强度", cfg.image_lora_strength, 0.05, setNum("image_lora_strength", 0, 2));
            mkNumber(gen, "步数", cfg.image_steps, 1, setNum("image_steps", 1, 6));
            mkNumber(gen, "Shift（视频）", cfg.image_shift_video, 0.5, setNum("image_shift_video", 1, 100));
            mkNumber(gen, "宽度", cfg.image_width, 16, setNum("image_width", 256, 4096));
            mkNumber(gen, "高度", cfg.image_height, 16, setNum("image_height", 256, 4096));

            const pr = section(root, "提示词（共享注入轴）", true);
            mkSelect(pr, "预设", Object.keys(O.animations || {}), cfg.prompt_preset, setStr("prompt_preset"));
            mkSelect(pr, "风格", Object.keys(O.styles || {}), cfg.style_preset, setStr("style_preset"));
            mkSelect(pr, "背景", Object.keys(O.backdrops || {}), cfg.backdrop_preset, setStr("backdrop_preset"));
            mkSelect(pr, "机位", Object.keys(O.cameras || {}), cfg.camera_preset, setStr("camera_preset"));
            mkSelect(pr, "景别", Object.keys(O.shot_sizes || {}), cfg.shot_size_preset, setStr("shot_size_preset"));
            mkText(pr, "手动提示词", cfg.prompt, setStr("prompt"), true);

            const mt = section(root, "抠像与图集", false);
            mkSelect(mt, "背景移除", O.bg_models || [], cfg.bg_removal_model, setStr("bg_removal_model"));
            mkNumber(mt, "边缘柔化", cfg.edge_softness, 0.01, setNum("edge_softness", 0, 0.5));
            mkNumber(mt, "溢色抑制", cfg.spill_suppression, 0.05, setNum("spill_suppression", 0, 1));
            const packRow = el("div", "h3img-row");
            packRow.appendChild(el("label", "", "打包图集"));
            const chk = document.createElement("input");
            chk.type = "checkbox"; chk.checked = cfg.image_pack_sheet;
            chk.addEventListener("change", () => { cfg.image_pack_sheet = chk.checked; save(); });
            packRow.appendChild(chk);
            mt.appendChild(packRow);
            mkNumber(mt, "图集列数", cfg.sheet_columns, 1, setNum("sheet_columns", 1, 16));
            const coexistRow2 = el("div", "h3img-row");
            coexistRow2.appendChild(el("label", "", "游戏共存"));
            const chkCo = document.createElement("input");
            chkCo.type = "checkbox"; chkCo.checked = cfg.game_coexist;
            chkCo.addEventListener("change", () => { cfg.game_coexist = chkCo.checked; save(); });
            coexistRow2.appendChild(chkCo);
            mt.appendChild(coexistRow2);
            mt.appendChild(el("div", "h3img-note",
                "勾选后每次生成完自动卸载全部模型，把显存还给游戏（下次生成重新加载）。建议配合 --reserve-vram 8 启动。"));

            const conn = section(root, "接线说明", false);
            conn.appendChild(el("div", "h3img-note",
                "edit_image_1..3：参考 / 编辑输入（对应提示词里的 <Picture 1..n>）；external_mask 优先于抠像设置。" +
                "输出 images_rgba 可接视频工作室的 ref_image_1，或直接用于图集导出。"));

            // ================= PREVIEW (adjustable height) =================
            const prev = section(root, "预览", true);
            const prevRow = el("div", "h3img-row");
            prevRow.appendChild(el("label", "", "预览高度"));
            const sldH = document.createElement("input");
            sldH.type = "range"; sldH.min = "48"; sldH.max = "640"; sldH.step = "8";
            sldH.value = String(cfg.preview_height); sldH.style.flex = "1";
            const btnCollapse = el("button", "h3img-btn", "展开 ⬆");
            btnCollapse.style.padding = "2px 8px";
            const prevBox = el("div");
            const applyH = (h) => {
                cfg.preview_height = h;
                prevBox.style.height = `${h}px`;
                const inner = prevBox.querySelector(".h3img-strip");
                if (inner) inner.style.height = `${h}px`;
                btnCollapse.textContent = h <= 48 ? "展开 ⬆" : `收起 ⬇ ${h}px`;
                save();
            };
            sldH.addEventListener("input", () => applyH(Number(sldH.value)));
            btnCollapse.onclick = () => {
                if (cfg.preview_height <= 48) applyH(Number(cfg.preview_height_last) || 160);
                else {
                    cfg.preview_height_last = cfg.preview_height;
                    applyH(48);
                }
                sldH.value = String(cfg.preview_height);
            };
            prevRow.append(sldH, btnCollapse);
            const strip = el("div", "h3img-strip");
            strip.style.cssText = `display:flex;gap:6px;overflow-x:auto;height:${cfg.preview_height}px;` +
                "background:#0a0c11;border:1px solid #394257;border-radius:6px;padding:6px;align-items:center;flex:0 0 auto;";
            prevBox.appendChild(strip);
            prev.append(prevRow, prevBox);

            // render thumbs when a run finishes — bound once per node, not per buildPanel
            if (!node._h3img_preview_bound) {
                node._h3img_preview_bound = true;
                api.addEventListener("executed", (ev) => {
                    const info = ev.detail?.output?.h3anim_image?.[0];
                    if (!info || info.node_id !== String(node.id)) return;
                    const strip = root.querySelector(".h3img-strip");
                    if (!strip) return;
                    strip.innerHTML = "";
                    const bust = info.cache_bust || Date.now();
                    lastBust = bust;
                    for (const f of (info.preview_frames || [])) {
                        const img = document.createElement("img");
                        const q = new URLSearchParams({ filename: f.filename, subfolder: f.subfolder, type: f.type, t: String(bust) });
                        img.src = api.apiURL(`/view?${q.toString()}`);
                        img.style.cssText = "max-height:100%;max-width:100%;object-fit:contain;border-radius:3px;";
                        strip.appendChild(img);
                    }
                });
            }
        }

        // re-fetch options when the graph loads (model lists are dynamic)
        setTimeout(refresh, 300);

        IMG_NODES.set(node.id ?? node._id ?? Math.random().toString(36).slice(2), {
            node, cfg, save,
        });
    },
});
