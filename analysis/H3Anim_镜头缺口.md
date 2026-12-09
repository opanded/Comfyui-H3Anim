# H3Anim 镜头 / taxonomy 缺口分析（对照 種付都市へようこそ体験版）

> 目的：以種付都市的精灵镜头设计为基准，逐条查出 H3Anim 现有 camera/taxonomy 表达不了的镜头轴，给出证据、影响与最小修法。
>
> 证据来源：`presets.json`（315 动画 × 模板全文实测）、`h3_one_node.py`（camera 注入路径）、`web/js/h3_one.js`（Camera Injection UI）。
> 基准来源：`analysis/種付都市_镜头设计.md`（精灵条几何 / 机位 / 时序实测）。

---

## 0. 结论速览

H3Anim 目前只有 **3 条注入轴**：Style / Backdrop / **Camera(角度)**。種付都市的镜头系统是 **7 条正交轴**。逐条对齐后，**8 个缺口**：

| # | 缺口 | 種付都市侧 | H3Anim 现状 | 级别 |
|---|---|---|---|---|
| G1 | **双人同框机位** | `m` 机位 = 侧向双人 / 背后抱，2×2 矩阵的一等轴 | 搭档是 `<Picture 2>`，双人构图**硬编码散文**（56 泛用 + 24 侧影），**无可选机位** | ★★★ 结构性 |
| G2 | **景别轴未参数化** | 条高即景别：全身 180–200px / 下半身特写 93–117px | 景别**写死在散文里**，且**与 Closeup 动作耦合**（274 全身 / 20 detail / 16 中近 / 4 低细节） | ★★★ |
| G3 | **局部特写机位** | 矮条 = 胯/腿特写、种付亭窥视 POV | Closeup 40 条 **0/40 有 `{CAMERA}`**（不能调角度），且无"极端下半身 POV"构图 | ★★ |
| G4 | **逐场景取景网格** | 6 场景各独立构图，同场景 4 变体共尺寸 | **全 315 条共用一套 camera 网格**，无逐场景预设 | ★★ |
| G5 | **循环 appeal 机位** | `aj` 弱点(5格循环) / `am` 邀请(4格循环) | Charm 层 8 条全是**静态 idle**；`Interact - Beckon` 仅 1 条，非 appeal 循环族 | ★★ |
| G6 | **衣着轴语义** | 2 级 `c/n`（着衣/裸），`zzcloth` 实时切换 | 4 态 `Normal/Torn L1/L2/L3`（撕裂），**无"裸"终态**，`{DAMAGE}` 仅 56/315 | ★ |
| G7 | **速度/时序轴** | 每格帧数 ∈ {10,15,20} 常速 / {5,10} 快放 | **`duration_sec` = 2.0 全 315 条扁平**，无逐动画速度 | ★ |
| G8 | **播放模式 / 格序** | `PA_START_LOOP` 格序 `[1,4,3,2,1,4,3,2]` vs `PA_START` 单发 | 仅二元 `cyclic`（311 True / 4 False），**无格序、无单发/循环区分** | ★ |

---

## 1. H3Anim 现状（实测）

### 1.1 camera 注入路径
- `cameras` 字典**仅 3 值**：`Eye-Level → "eye-level"`、`Low-Angle → "low-angle"`、`High-Angle → "high-angle"`。
- `{CAMERA}` 占位符出现在 **274/315（86%）** 模板；缺的 41 条 = **Closeup 40 + Custom 1**。
- 注入是**单值形容词**，槽位固定在：
  `A static, locked {CAMERA} full-body shot frames <Subject 1> ...`
  → 即 camera 只能修饰 "full-body shot" 这个短语，**无法表达"两人怎么同框"**。
- UI 侧（`h3_one.js`）：`Camera Injection` 与 `Style Injection` / `Backdrop Injection` 并列为第 3 条注入轴。

### 1.2 景别（shot size）——已写死，未参数化
模板里 "A static, locked **X** shot" 的 X 实测分布：

| X | 条数 | 归属 |
|---|---|---|
| `{CAMERA} full-body` | 274 | 非 Closeup 全部 |
| `detail` | 20 | Closeup: Waist/Hips/Chest/Back of Head/Hand Back ×4 态 |
| `medium close-up` | 16 | Closeup: Face/Hands/Upper Body/Yawn ×4 态 |
| `low detail` | 4 | Closeup: Feet ×4 态 |
| （空，Custom） | 1 | Custom |

→ **景别是 Closeup 动作的副产品，不是可选轴**；全身/特写二选一绑死在"选哪个动作"上。

### 1.3 双人构图——硬编码，仅 2 味
- 80 条含 `{PARTNER_DESC}`（Uncle 33 / Tentacle 16 / Slime 12 / MonsterGirl 19）。
- 其中构图散文：**56 条泛用** `frames <Subject 1> and <Subject 2>`，**24 条侧影** `from the side, both seen in profile`。
- **无"背后抱 / back-hold"双人构图**；`from behind` 全库仅 11 条，且全是单人（Closeup Back of Head ×4）或 doggy/pin 体位（Uncle/MonsterGirl ×7），**不是机位参数**。

### 1.4 方位（azimuth/compass）——缺失
- `cameras` **无方位值**（只有角度）。
- `tag_compass` 虽全 315 条都有，但**只有 Walk 16 条是真 s/e/n/w**；其余是 `normal_idle_breath` 这类**动作名**，与方向无关。
- 后视仅在 11 条散文里硬编码（见 1.3）。

### 1.5 时序——全扁平
- `duration_sec` = **2.0，全 315 条**，无逐动画差异。
- `cyclic` = True 311 / False 4（False 仅 Custom + 3 条 Combo）。
- 无播放模式（循环/单发）、无格序、无每格帧数概念。

### 1.6 衣着/损伤
- 4 态：`Normal 50 / Torn L1 50 / Torn L2 50 / Torn L3 50`（+ Switch 18 / Charm 8 / … 共 19 态 + Custom）。
- `damage_variants` **只定义了 `Torn L1` 一个键**；`{DAMAGE}` 实际只在 **56/315** 生效（Torn L1 50 + Switch 6）→ **Torn L2/L3 拿不到损伤散文**（`variants` 为空 → `damage=""`）。
- **无"裸"终态**：Torn L3 是最大撕裂，不是裸体。

---

## 2. 種付都市镜头轴拆解（基准）

每场景 4 变体 `mc / mn / nc / nn` = **两位布尔**，加上条高/方位/速度/播放，共 7 条轴：

| 轴 | 取值 | 载体 |
|---|---|---|
| A 有男入画 | `m`(侧向双人/背后抱) / `n`(单人) | 文件名第 1 位 + `zznoman` 开关 |
| B 衣着 | `c`(着衣) / `n`(裸) | 文件名第 2 位 + `zzcloth` 开关 |
| C 景别 | 全身(180–200px) / 下半身特写(93–117px) | **条带高度** |
| D 方位 | 前 / 侧 / 后（トイレ/亭多为后视） | 逐场景固定构图 |
| E 逐场景网格 | 6 场景各自 x/y/层 | `CE303 PositionSet` |
| F 速度 | 每格帧数 {10,15,20} 常 / {5,10} 快 | `var24/var26` |
| G 播放模式 | 循环格序 `[1,4,3,2,1,4,3,2]` / 单发 8 格 / appeal 循环 | `PA_START_LOOP` / `PA_START` |

---

## 3. 逐条缺口（证据 → 影响 → 最小修法）

### G1 ★★★ 双人同框机位（`m` 机位）
- **证据**：種付都市 `m` 机位是 2×2 矩阵的一等轴（有男入画 = 侧向双人 / 背后抱），4 变体同尺寸逐帧对齐。H3Anim 80 条双人模板的构图是**硬编码散文**（56 泛用 + 24 侧影），**无 back-hold**，`cameras` 只有角度没有"两人怎么同框"。
- **影响**：H3Anim **无法生成/描述"侧向双人"或"背后抱"的同框镜头**——这是種付都市最核心的机位，也是 H3Anim 完全空白的一轴。
- **最小修法**：新增 `framings` 注入轴（与 cameras 并列）：
  `"Side Two-Shot": "framed as a side two-shot, <Subject 1> and <Subject 2> seen from the side, <Subject 2> behind <Subject 1>"`、`"Back-Hold": "...held from behind, <Subject 2> arms around <Subject 1>"`、`"Solo"`。
  模板里把 `frames <Subject 1> and <Subject 2>` 换成 `{FRAMING}` 占位符（80 条双人模板）。

### G2 ★★★ 景别轴未参数化
- **证据**：见 1.2。全身 274 / detail 20 / 中近 16 / 低细节 4 全写死；`{CAMERA}` 只修饰 "full-body shot"。
- **影响**：不能"选全身 + 选低角度"，也不能"选特写 + 选角度"（Closeup 0/40 有 `{CAMERA}`）。種付都市的"条高即景别"在 H3Anim 里**退化成选动作**。
- **最小修法**：拆出 `{SHOT_SIZE}` 占位符（`full-body` / `medium` / `close-up` / `lower-body`），与 `{CAMERA}` 正交；模板句式改为 `A static, locked {CAMERA} {SHOT_SIZE} shot ...`。Closeup 模板补上 `{CAMERA}` + `{SHOT_SIZE}`。

### G3 ★★ 局部特写机位
- **证据**：種付都市矮条 = 胯/腿特写、种付亭窥视 POV（`am118c` 264×93、`am121c` 176×100、`aj117` 320×98）。H3Anim Closeup 有 Hips/Waist/Chest，但 **0/40 有 `{CAMERA}`**，且无"极端下半身 POV"构图。
- **影响**：特写镜头**不能调角度**，也表达不了種付都市那种"只画胯腿的窥视框"。
- **最小修法**：Closeup 40 条补 `{CAMERA}`；在 `framings` 增加 `"Lower-Body POV"`（`framed on the hips and legs alone, extreme lower-body close-up`）。

### G4 ★★ 逐场景取景网格
- **证据**：種付都市 6 场景各自 x/y/层（厕所 397/177、种付亭前 352/163、便利店 517/174…），同场景 4 变体共尺寸。H3Anim 全 315 条共用一套 camera 网格。
- **影响**：无法保证"同场景多变体逐帧对齐"，也无逐场景构图预设。
- **最小修法**：可选加重——新增 `scene_framings` 字典（按场景键），或在 `framings` 里提供场景化取景值。属 nice-to-have，非阻塞。

### G5 ★★ 循环 appeal 机位（`aj`/`am`）
- **证据**：種付都市 `aj` 弱点(5 格循环) / `am` 邀请(4 格循环)，独立循环机位（侧向/后视，部分极端特写）。H3Anim Charm 层 8 条（Calm/Flustered/Enthralled/Activation）**全是静态 idle**；`Interact - Beckon` 仅 1 条，非 appeal 循环族。
- **影响**：**弱点/邀请这类"循环 appeal"动作族完全缺失**，H3Anim 只有静态 charm pose。
- **最小修法**：在 animations 增加 appeal 循环族（`Appeal · Weakness - …` / `Appeal · Invitation - Beckon`），`cyclic=True`，配 `{FRAMING}`（侧向/后视/特写）。

### G6 ★ 衣着轴语义
- **证据**：種付都市 2 级 `c/n`（着衣/裸），`zzcloth` 实时切换。H3Anim 4 态 `Normal/Torn L1/L2/L3`（撕裂），**无"裸"终态**；`{DAMAGE}` 仅 56/315 生效（L2/L3 拿不到）。
- **影响**：表达不了"着衣⇄裸"的二元切换；撕裂梯子与衣着梯子语义不同。属**语义错配**而非纯缺口。
- **最小修法**：二选一——(a) 加 `clothing` 轴（`Clothed`/`Nude` 2 值）走注入；(b) 把 `Torn L3` 明确为"最大暴露"终态并修 `damage_variants` 让 L2/L3 也能取到损伤散文。

### G7 ★ 速度/时序轴
- **证据**：種付都市每格帧数 {10,15,20} 常 / {5,10} 快。H3Anim `duration_sec` = 2.0 **全 315 条扁平**。
- **影响**：无法按动画表达快慢节奏。
- **最小修法**：给 animations 增加可选 `speed_hint`，或允许 `duration_sec` 逐动画覆盖（UI 暴露）。视频生成侧受 H3 模型时长约束，收益中等。

### G8 ★ 播放模式 / 格序
- **证据**：種付都市 `PA_START_LOOP` 格序 `[1,4,3,2,1,4,3,2]` vs `PA_START` 单发 8 格 vs appeal 循环。H3Anim 仅二元 `cyclic`（311/4）+ `loop_lock` → `{LOOP_RULE}`。
- **影响**：**无单发/循环区分、无格序语义**——"活塞循环 2 拍"与"射精单发"在 H3Anim 里都是 `cyclic=True` 的 2s 循环。
- **最小修法**：`cyclic` 之外增加 `play_mode`（`loop` / `single-shot`），单发模板去掉 `{LOOP_RULE}` 并改写为"one complete cycle then holds"。

---

## 4. 两类缺口的分野（重要）

| 类别 | 缺口 | 能否映射进 H3 文本提示 |
|---|---|---|
| **Prompt-level**（H3Anim 可直接补） | G1 双人同框、G2 景别、G3 特写机位、G5 appeal 族、G6 衣着、G4 场景网格 | ✅ 是——加字典 + 占位符即可 |
| **Engine-level**（游戏引擎概念，提示词无法直接表达） | 条带高度、格数、每格帧数、格序 `[1,4,3,2…]`、图片层 var25 | ❌ 否——属**精灵资产生产规格**，见 `種付都市_镜头设计.md` 第 6/7 节 |

→ 做"类種付都市"点击 H-game 时，**Engine-level 交给精灵资产规格**（条高=景别、格数、格序），**Prompt-level 才是 H3Anim 要扩的镜头 taxonomy**。

---

## 5. 优先级建议（仅精灵资产视角）

1. **G1 双人同框机位** —— 最大结构性空白，H3Anim 现在完全没有双人 camera。
2. **G2 景别轴解耦** —— 让"全身/特写"成为真轴，而非选动作的副产品。
3. **G3 局部特写机位** —— 补 `{CAMERA}` + 极端下半身 POV，覆盖种付亭窥视框。
4. **G5 循环 appeal 族** —— 补弱点/邀请循环，对齐 `aj`/`am`。
5. **G8 播放模式** —— 区分循环/单发，对齐 `PA_START_LOOP`/`PA_START`。
6. **G7 速度轴** —— 中等收益，受 H3 模型时长约束。
7. **G6 衣着轴** —— 语义错配，按需二选一。
8. **G4 逐场景网格** —— nice-to-have，非阻塞。

**统一实现模式**：沿用 H3Anim 既有的"注入轴"惯例——新增 `framings` / `shot_size` 等字典 + 模板 `{PLACEHOLDER}`，与现有 `cameras`/`backdrops`/`styles` 完全同构，改动最小、不破坏 315 条现有模板。

---

## 6. 耦合诊断与解耦设计（动手前必读）

> ⚠️ 上面第 5 节"沿用注入轴惯例"是**按现状照抄**的说法。但实测 H3Anim 的现状是：**每加一条注入轴，要手接线 ~13 处，且 Python / JS 是两套必须逐字一致的编译器**。照这个模式补 G1–G8，缺口越多、耦合越深。本节给出解耦方案。

### 6.1 现状耦合面（新增 1 条轴的实际改动点）

| # | 位置 | 文件 | 改动 |
|---|---|---|---|
| 1 | 新增轴字典 | `presets.json` | 加顶层 dict |
| 2 | `compile_preset_prompt` 签名 | `h3_one_node.py:401` | 加参数 `x_name` |
| 3 | `compile_preset_prompt` 替换链 | `h3_one_node.py:421-436` | 加 `.replace("{X}", ...)` + 取值 |
| 4 | `_encode_one` 读 cfg | `h3_one_node.py:936` 附近 | 加 `cfg.get("x_preset")` |
| 5 | `_encode_one` 传参 | `h3_one_node.py:944` | 加实参 |
| 6 | `_encode_one` 二次替换 | `h3_one_node.py:949-950` | 加 `if "{X}" in final_prompt` 分支 |
| 7 | `get_all_options` 暴露 | `h3_one_node.py:461` | 加 `bundle.get("x", {})` |
| 8 | `_default_bundle` 兜底 | `h3_one_node.py:340` | 加空 dict（**现状连 cameras 都没兜底**） |
| 9 | JS cfg 默认值 | `h3_one.js:824` | 加 `x_preset: saved.x_preset || ...` |
| 10 | `compilePromptFromUI` 取值 | `h3_one.js:1063-1064` | 加 map + 取值 |
| 11 | `compilePromptFromUI` 替换 | `h3_one.js:1065-1081` | 加 `.replaceAll("{X}", ...)` |
| 12 | UI 选择器 | `h3_one.js:1217-1218` | 加 `mkSelect` + `mkField` + append |
| 13 | options 加载校验/回填 | `h3_one.js:1659-1664, 1684` | 加 `xKeys` 校验 + `selX._fill` |

**结论**：新增 1 轴 = **13 处改动 × 2 语言**，且第 2/3 与第 10/11 必须**逐字一致**（两套编译器手工同步）。补 G1+G2+G3+G5 就是 ~52 处，极易漏改 / 漂移。

### 6.2 为什么会越改越耦合
- **双编译器**：`compile_preset_prompt`（Python，执行时）与 `compilePromptFromUI`（JS，UI 预览时）各写一份替换链。任何新占位符都要两边同步，否则"UI 预览 ≠ 实际出图"。
- **轴逻辑散落**：每条轴的"默认值 / 取值 / 兜底 / UI 控件"分散在 6+ 处，没有单一事实源（single source of truth）。
- **presets.json 与代码耦合**：字典名（`cameras`/`backdrops`/`styles`）是代码里硬编码的 key，改字典名 = 改代码。

### 6.3 解耦设计：单一 `injections` 注册表

把"注入轴"从**代码概念**下沉为**纯数据**，两个编译器都改成遍历注册表的通用循环：

```jsonc
// presets.json
"injections": {
  "camera":     { "label": "Camera Injection",     "placeholder": "{CAMERA}",
                  "options": { "Eye-Level": "eye-level", "Low-Angle": "low-angle", "High-Angle": "high-angle" } },
  "framing":    { "label": "Framing Injection",    "placeholder": "{FRAMING}",
                  "options": { "Solo": "...", "Side Two-Shot": "...", "Back-Hold": "..." } },
  "shot_size":  { "label": "Shot Size",            "placeholder": "{SHOT_SIZE}",
                  "options": { "Full-Body": "full-body", "Medium": "medium", "Close-Up": "close-up", "Lower-Body": "lower-body" } }
}
```

**编译器（Python / JS 各一份，写成通用循环，从此不再逐轴改）**：
```python
for key, spec in bundle.get("injections", {}).items():
    choice = cfg.get(f"{key}_preset") or first_key(spec["options"])
    text = text.replace(spec["placeholder"], spec["options"].get(choice, first_val(spec)))
```
```js
for (const [key, spec] of Object.entries(OPTIONS_CACHE.injections || {})) {
    const choice = cfg[`${key}_preset`] || Object.keys(spec.options)[0];
    text = text.replaceAll(spec.placeholder, spec.options[choice] ?? Object.values(spec.options)[0]);
}
```
**UI**：遍历 `injections` 自动生成 `mkSelect` + `mkField`，不再手写 `selCamera` 等。

**收益**：新增一条轴 = **只改 `presets.json`（1 处纯数据）**，代码零改动；Python / JS 天然一致（同一份注册表）；`styles`（多字段 dict）与 `backdrops`（单字符串）可作为**特例**保留，或统一进注册表（`options` 值允许 string 或 `{placeholder: text}` 字典两种形态）。

### 6.4 迁移与兼容（不破坏现有 315 模板）
1. 保留现有 `cameras`/`backdrops`/`styles` 键（旧工作流 `config_json` 里存的是 `camera_preset` 等，不能改名）。
2. 新增 `injections` 注册表，**先把 camera 搬进去**（行为不变），验证 315 条出图与旧版一致。
3. 再把 `backdrops` 搬入（单值形态）；`styles` 因是多字段，单独保留或走 `{placeholder: text}` 字典形态。
4. 之后 G1 `framing` / G2 `shot_size` **只加数据**，不动编译器。
5. 双编译器收敛为**一份通用循环**后，"UI 预览 ≠ 出图"的漂移风险消失。

### 6.5 对 G1–G8 的落点（解耦后）
| 缺口 | 解耦后落点 | 代码改动 |
|---|---|---|
| G1 双人同框 | `injections.framing` 数据 | 0 |
| G2 景别 | `injections.shot_size` 数据 | 0 |
| G3 特写机位 | Closeup 模板补 `{CAMERA}{SHOT_SIZE}`（数据）+ framing 加 `Lower-Body POV` | 0 |
| G5 appeal 族 | animations 加数据（`cyclic`/`framing`） | 0 |
| G6 衣着 | `injections.clothing` 数据 | 0 |
| G4/G7/G8 | 属 animations 字段（`duration_sec`/`play_mode`），数据层 | 0（若 UI 需暴露则加通用字段控件） |

→ **先做 6.3 的注册表收敛（一次性），再补 G1/G2 就只是加 JSON**。否则每补一个缺口都在加深 6.1 的 13 处耦合。

### 6.6 不做什么（避免过度设计）
- 不引入新依赖、不建新模块层级——`injections` 就是 `presets.json` 里多一个顶层键 + 两处循环替换。
- 不动 315 条模板的占位符命名（`{CAMERA}` 等保持不变），只新增 `{FRAMING}`/`{SHOT_SIZE}`。
- `styles` 的多字段特性不强行塞进单值注册表，避免为"统一"而扭曲语义。

### 6.7 第 1 步执行结果（已完成，行为不变）

**改动**（3 个文件，均为最小改动）：
- `presets.json`：只追加顶层 `injections`（camera/style/backdrop 三轴描述），其余 531KB 逐字未动（用 `indent=2+\n` 可逐字还原验证过）。
- `h3_one_node.py`：新增 `_selections_from_cfg` / `_resolve_injections` 两个通用函数；`compile_preset_prompt` 改为注册表驱动，**严格保留** `partner_desc → 轴(含 style_match) → pronoun/poss` 的嵌套依赖顺序；`_encode_one` 与 `get_all_options` 去掉硬编码轴名。
- `h3_one.js`：`compilePromptFromUI` 改注册表循环（与 Python 逐字等价）；`injectGrid` 改为遍历 `injections` 动态生成选择器（`buildInjectSelects`）；删掉 `selStyle/selBackdrop/selCamera` 三个硬编码控件及其回填/校验。

**验证（全部通过）**：
| 检查 | 方法 | 结果 |
|---|---|---|
| OLD Python ≡ NEW Python | 939 抽样组合逐字对比 | **939/939 一致** |
| NEW Python ≡ NEW JS | 从 `h3_one.js` 提取真实函数在 Node 运行，与 Python 对比 | **939/939 一致** |
| fallback 边界 | camera→"eye-level" / backdrop→first / style→first dict + 字段兜底 | **5/5 通过** |
| 语法 | `py_compile` + `node --check` | **均 exit 0** |

**抽样覆盖**：A 层全 315 模板 × 默认轴；B 层全 80 条 partner 模板 × 全 6 style（覆盖唯一的三级嵌套链 `{PARTNER_DESC}→{STYLE_MATCH}→{PARTNER_PRONOUN}`）；C 层 12 条跨 cyclic/state 模板 × 3 camera × 4 backdrop。

**结论**：`gen_key` 含 `final_prompt`，输出逐字不变 ⇒ 缓存命中与出图均不受影响。现在新增一条轴 = **只改 `presets.json`（注册表 + 模板占位符），代码零改动**。第 2 步（G1 framing / G2 shot_size）即可纯数据落地。

### 6.8 第 2 步执行结果（已完成，默认零回归）

**模板适用性判断**（哪些加 / 哪些不加）：

| 轴 | 加给 | 数量 | 不加 & 原因 |
|---|---|---|---|
| `{SHOT_SIZE}` | 单镜头双人模板（`full-body shot`→`{SHOT_SIZE} shot`） | **77** | 3 条 Combo（grab→pin 两阶段，各 2 处 `full-body shot`）；Closeup 40 条本身即景别特写；单人模板全身是动作硬需求 |
| `{FRAMING}` | 泛用双人模板（`frames <Sub1> and <Sub2>` 后插入） | **53** | 24 条 oral 已硬编码 `from the side, both seen in profile`（取景锁定，加则矛盾）；3 条 Combo 多镜头；单人模板无 `<Subject 2>` |

**新增数据**（纯 `presets.json`）：
- `framings`：`Auto (current)`→"" / `Side Two-Shot`→" in a side two-shot, both seen from the side" / `Back-Hold`→" held from behind, <Subject 2>'s arms wrapped around <Subject 1>" / `Front Two-Shot`→" facing the camera in a front two-shot"
- `shot_sizes`：`Full-Body`→"full-body" / `Medium`→"medium" / `Close-Up`→"close-up" / `Lower-Body`→"lower-body"
- `injections` 追加 `framing`/`shot_size` 两轴（代码零改动，`_resolve_injections`/`resolveInjections` 自动遍历）。
- `get_all_options` 暴露 `framings`/`shot_sizes`，前端 `buildInjectSelects` 自动多出两个下拉。

**验证（全绿）**：
| 检查 | 结果 |
|---|---|
| 默认 selections（Auto / Full-Body）vs 旧黄金 939 组合 | **939/939 逐字一致**（占位符插入零回归） |
| 新轴 JS≡Python（全 80 双人 × 4×4 + 3 非双人，共 1328 组合） | **1328/1328 一致** |
| 覆盖精确性 | oral 有 SHOT_SIZE 无 FRAMING；missionary 全有；combo 全无 ✅ |
| 非默认生效 | Side Two-Shot / Lower-Body / Back-Hold 均正确改写镜头子句 ✅ |
| `py_compile` + `node --check` + JSON 解析 | **全 exit 0** |

**结论**：不选新轴 = 输出与旧版逐字一致；选新轴才插入散文。G1（双人同框）+ G2（景别）已作为**纯数据**落地，未新增任何轴相关代码。生效需重启 ComfyUI + Ctrl+F5。

---

## 7. 复评（G1/G2 落地 + 注册表重构后）

> 用实测快照重新审视上一轮"8 缺口"，修正误判。

### 7.1 现状快照（实测）
| 指标 | 值 |
|---|---|
| 注入轴 | camera / style / backdrop / **framing** / **shot_size**（5 条） |
| `{FRAMING}` 覆盖 | **53/315**（仅泛用双人模板） |
| `{SHOT_SIZE}` 覆盖 | **77/315**（仅单镜头双人模板） |
| `{CAMERA}` 覆盖 | 274/315；**Closeup 40 条 0/40** |
| `{PARTNER_DESC}` 覆盖 | 80/315（全部 H 态） |
| `{DAMAGE}` 覆盖 | 56/315（Torn L1 50 + Switch 6）；`damage_variants` 只有 `Torn L1` 一个键 |
| **H 态模板** | **80 条，全部含 partner，0 条 solo H** |
| Charm | 8 条，全 cyclic，**无 framing/shot_size** |
| duration_sec | 全 315 = 2.0；cyclic 311/4 |

### 7.2 上一轮判断的修正（自查）
1. **G1 只算半闭合**——这是最重要修正。`framing` 能调"双人怎么同框"（侧向/背后抱/正面），但 **種付都市 `m/n` 矩阵的"无男"半边完全没覆盖**：80 条 H 态模板全部硬编码 `<Subject 2>`，无法产出"同一场景的女性单人版"。这是**内容缺口**（需另写 solo H 模板），非注册表轴能解决。
2. **G2 是"浅景别"**——`shot_size` 只是把 `full-body` 换成 `lower-body` 一个词，**其余动作散文仍是全身描述**，模型未必真的重新取景。属词级调节，不是真正的重构镜头。
3. **G3 仍有硬缺口**——Closeup 40 条 **0/40 有 `{CAMERA}`**，特写不能调角度；且加 `{CAMERA}` 会改变现有输出（特写句里本无角度词），不是零回归。
4. **G6 的"L2/L3 拿不到损伤散文"是误判**——Torn L2/L3 模板**本就不含 `{DAMAGE}`**，所以不是解析 bug，只是它们没有随机损伤句（多样性少）。真正缺的是**无"裸"终态、无 2 级 c/n 切换**。
5. **G4/G7/G8 应降级**——逐场景网格 / 速度 / 格序都是**游戏引擎概念**，H3 视频提示词层面价值低或不可表达，不该算"要补的镜头缺口"。

### 7.3 剩余缺口重排（按"真实价值 × 成本"）
| 缺口 | 真实价值 | 成本 | 性质 |
|---|---|---|---|
| **① 无男（solo H）变体** | ★★★ 匹配種付都市 `m/n` 矩阵的关键半边 | 高（需新写 80 条 solo H 模板） | **内容**，非轴 |
| **② 循环 appeal 族（G5）** | ★★★ 弱点/邀请循环（aj/am）完全缺失 | 中（新增 appeal 动画条目 + 模板） | 内容 |
| **③ Closeup 调角度（G3）** | ★★ 特写不能选机位 | 低（40 条加 `{CAMERA}`，但会改变现有输出） | 数据（非零回归） |
| **④ 无裸态/2 级衣着（G6）** | ★★ c/n 切换无法表达 | 中（需 nude 态散文 + clothing 轴） | 内容+数据 |
| **⑤ 景别"浅"（G2 深化）** | ★ 只是词级，非真重构 | 高（要重写动作散文随景别变） | 内容 |
| ~~G4 逐场景网格~~ | ☆ 引擎概念 | — | 超出范围 |
| ~~G7 速度~~ | ☆ 受 H3 时长约束 | — | 超出范围 |
| ~~G8 格序~~ | ☆ 下游播放概念 | — | 超出范围 |

### 7.4 复评结论
- **已闭合**：G1 的"双人同框"半边、G2 的"景别可选"（浅层）。
- **最大剩余缺口 = ① 无男 solo H 变体**：这是内容工作量，不是注册表能补的；若要真正复刻種付都市 2×2 资产矩阵，必须新写 solo 版 H 模板。
- **次高 = ② appeal 循环族**：纯数据可加（新增 `Appeal · Weakness/Invitation` 动画条目，`cyclic=True`）。
- **G3/G6 是中小改动**（数据/内容，注意 G3 会改变现有输出）。
- **G4/G7/G8 判定为超出提示词范围**，不再计入镜头缺口。
- 另注：新轴覆盖稀疏（53/77），UI 在多数模板上会显示"无效下拉"（选了没反应）——这是**可接受的 UI 噪声**，若要消除需让模板声明"本模板支持哪些轴"（可选优化，非缺口）。

## 8. 第 ① 步执行结果（solo H 变体，已完成）

> 闭合 §7.3 的"最大剩余缺口 = ① 无男 solo H 变体"。纯数据（`presets.json`），零代码改动。

### 8.1 范围判定（哪些 H 态能 solo 化）
solo = `<Subject 1>` 独自、自我动作。**只有"双方自愿、动作可独立成立"的通用体位能转 solo**：
- **可 solo 化**：Intimacy / Oral Consensual 的通用体位 → 转成自我动作（手/指）。
- **不硬凑（排除）**：Tentacle/Slime/MonsterGirl 专属体位（Coil Embrace、Gel Cradle 等，由怪物定义）；Forced/Captured/Downed/Reverse/Feed/TimeStop/Combo（对手是前提，solo 不成立）。

### 8.2 落地（新 state `Solo`、category `Self-pleasure`，共 10 条）
| 动作 | tag | 中文 | 说明 |
|---|---|---|---|
| On Back | solo_onback | 仰躺式 | 仰卧屈膝，手探腿间 |
| On All Fours | solo_doggy | 跪趴式 | 四足跪趴，手反探 |
| Straddling | solo_straddle | 跨坐式 | 正坐分膝，手 rolling |
| Reverse Straddle | solo_reverse_straddle | 背向跨坐式 | 背向深蹲，手反探 |
| Standing | solo_standing | 站姿位 | 抵墙抬腿，手强律 |
| Side-Lying | solo_sidelying | 侧躺式 | 侧蜷屈膝，手缓律 |
| Seated | solo_seated | 坐姿 | 坐地抱膝，手稳律 |
| Hand Bobbing | solo_hand_bobbing | 手部抽送 | 跪姿握套上下 |
| Hand Deep | solo_hand_deep | 手部深掏 | 跪姿深握强律 |
| Hand Tip | solo_hand_tip | 指尖绕弄 | 跪姿指尖细圈 |

字段约定（与现有 H 态一致）：`cyclic=True`、`duration_sec=2.0`、含 `{SHOT_SIZE}`（单主体，无 `{FRAMING}`）、衣着"partly-removed"、**无 climax/cum 词**（沿用全库"只写节奏不写高潮"约定，零 `{DAMAGE}`）。模板不含 `{PARTNER_*}`/`<Subject 2>`，JS/Python 编译自动 no-op。

### 8.3 验证（全绿）
| 检查 | 结果 |
|---|---|
| 939 golden 零回归（原 315 条） | **IDENTICAL ✅** |
| solo 模板编译无 `{PARTNER_*}`/`<Subject 2>` 泄漏、`{SHOT_SIZE}` 正常解析 | **0 问题 ✅** |
| `{SHOT_SIZE}` 改变 solo 输出（Full-Body↔Lower-Body） | **True ✅** |
| JS≡Python（solo 10 模板 × 全 camera×shot×style×framing） | **960/960 IDENTICAL ✅** |
| `node --check` | **OK ✅** |

### 8.4 中文 i18n（`H3A_I18N`，纯增量）
- state `Solo`→独自、category `Self-pleasure`→自慰、10 条动作名、10 条全键（队列显示）。
- 补齐第 2 步遗漏的注入轴翻译：`Framing Injection`→构图注入、`Shot Size Injection`→景别注入，及 framing/shot_size 选项值（自动/侧面双人/背后环抱/正面双人；全身/中景/特写/下半身）。
- 校验：668 键、**0 重复**、新键全部解析。

### 8.5 生效
ComfyUI 重启 + 浏览器 Ctrl+F5。state 下拉按 animations 首现序，`Solo` 排在末位。

## 9. 第 ② 步执行结果（appeal 循环族，已完成）

> 闭合 §7.3 的"次高 = ② appeal 循环族"（G5：弱点/邀请循环完全缺失）。纯数据（`presets.json`），零代码改动。

### 9.1 范围判定（aj/am → H3Anim 映射）
種付都市每个角色 3 个动画号：normal（H 场景 an/as）/ **weakness（弱点 appeal，aj，5 格循环）** / **invitation（邀请 appeal，am，4 格循环）**。H3Anim 原有 Charm 8 条全是**被动 charm 态 idle**，`Interact - Beckon` 仅 1 条功能性招手——**主动 appeal 循环族缺失**。新增独立 state `Appeal`，两 category：
- **Weakness（弱点，aj 映射）**：脆弱/欲拒还迎的循环姿势（solo，无搭档）。
- **Invitation（邀请，am 映射）**：勾引/ beckoning 的循环手势（solo，向镜头相邀）。

与 Charm 区分：Charm = 被动魅惑态 idle；Appeal = 主动弱点/邀请循环。与 `Interact - Beckon` 区分：后者是功能性快招（招两下放下），`Slow Beckon` 是慢速、眼神锁定、带胯部摇摆的**诱惑循环**。

### 9.2 落地（新 state `Appeal`、category `Weakness`/`Invitation`，共 10 条）
| 类别 | 动作 | tag | 中文 |
|---|---|---|---|
| Weakness | Swaying Stagger | appeal_weakness_swaying_stagger | 摇晃欲倒 |
| Weakness | Kneel Slump | appeal_weakness_kneel_slump | 跪姿瘫软 |
| Weakness | Bend Over | appeal_weakness_bend_over | 弯腰撑膝 |
| Weakness | Wall Slide | appeal_weakness_wall_slide | 沿墙滑落 |
| Weakness | Arched Shiver | appeal_weakness_arched_shiver | 反弓轻颤 |
| Invitation | Slow Beckon | appeal_invitation_slow_beckon | 勾指慢招 |
| Invitation | Open Arms | appeal_invitation_open_arms | 张臂相邀 |
| Invitation | Hip Sway Invite | appeal_invitation_hip_sway_invite | 扭腰相招 |
| Invitation | Hem Pull | appeal_invitation_hem_pull | 提衣半褪 |
| Invitation | Over-Shoulder | appeal_invitation_over_shoulder | 回眸一盼 |

字段约定：`cyclic=True`、`duration_sec=2.0`、单主体 `<Subject 1>`（无 `{PARTNER_*}`/`<Subject 2>`）、含 `{CAMERA}`+`{SHOT_SIZE}`（单主体，无 `{FRAMING}`）。**`{SHOT_SIZE}` 对应種付都市"高条=全身邀请 / 矮条=胯部特写"**（Full-Body↔Close-Up↔Lower-Body）。衣着：Weakness 族"loose and partly-removed"（脆弱/凌乱），Invitation 族"worn normally and fully intact"（电荷在手势）。

### 9.3 验证（全绿）
| 检查 | 结果 |
|---|---|
| 315 golden 零回归 | **IDENTICAL ✅** |
| appeal 模板编译无 `{PARTNER_*}`/`<Subject 2>` 泄漏、`{SHOT_SIZE}` 正常解析 | **0 问题 ✅** |
| `{SHOT_SIZE}` 改变 appeal 输出（Full-Body↔Close-Up） | **True ✅** |
| JS≡Python（appeal 10 模板 × 全 camera×shot×style×framing） | **960/960 IDENTICAL ✅** |
| `node --check` + `py_compile` | **OK ✅** |

### 9.4 中文 i18n（`H3A_I18N`，纯增量）
- state `Appeal`→诱惑循环、category `Weakness`→弱点 / `Invitation`→邀请、10 条动作名、10 条全键（队列显示）。
- 校验：691 键、**0 重复**、新键全部解析。

### 9.5 总量与生效
- animations 总数 **315 → 335**（+10 Solo +10 Appeal）。
- state 下拉首现序：`… Combo, Solo, Appeal`（Solo 倒数第二、Appeal 末位）。
- 生效：ComfyUI 重启 + 浏览器 Ctrl+F5。

## 10. ①② 验收结果（离线 UI 模拟，全绿）

> ComfyUI 当前未运行（无 python 进程），用**真实 JS 逻辑**（`H3A_I18N`/`h3aT`/`presetLabel`/`el()`/`mkSelect` + 同款 `stateGroups` 分组）对着新 `presets.json` 离线跑，证明 UI 将正确显示。

### 10.1 下拉显示（真实分组 + 中文标签）
- **state 下拉**（首现序，21 项）：`… Combo(连携), Solo(独自)⑲, Appeal(诱惑循环)⑳`。
- **Solo → 自慰**（10）：仰躺式 / 跪趴式 / 跨坐式 / 背向跨坐式 / 站姿位 / 侧躺式 / 坐姿 / 手部抽送 / 手部深掏 / 指尖绕弄。
- **Appeal → 弱点**（5）+ **邀请**（5）：摇晃欲倒 / 跪姿瘫软 / 弯腰撑膝 / 沿墙滑落 / 反弓轻颤；勾指慢招 / 张臂相邀 / 扭腰相招 / 提衣半褪 / 回眸一盼。
- 队列全键标签全部解析（如 `诱惑循环 · 邀请 - 勾指慢招`）。

### 10.2 注入轴（第 2 步遗留翻译一并验收）
- 5 条注入轴标签：镜头注入 / 风格注入 / 背景注入 / **构图注入** / **景别注入**。
- 选项值全中文：自动（沿用当前）/ 侧面双人 / 背后环抱 / 正面双人；全身 / 中景 / 特写 / 下半身。`mkSelect` 经 `el()→h3aT` 渲染，确认生效。

### 10.3 字段与编译抽检
- Solo/Appeal 全 20 条：`cyclic=True`、`duration_sec=2.0`、含 `{SHOT_SIZE}`、无 `{PARTNER_*}`/`<Subject 2>` 泄漏。
- 编译抽检（Straddling / Slow Beckon，Full-Body）：无残留 `{占位符}`、无 `<Subject 2>`、shot 子句正确（`eye-level full-body shot frames <Subject 1> …`）。

### 10.4 i18n 全量扫描
- UI 可显示字符串共 **569** 个，**未翻译 0**；其中 ①②+注入轴新字符串 **55** 个，**未翻译 0**。
- `H3A_I18N` 共 691 键、0 重复。

### 10.5 回归与一致性（复核）
| 检查 | 结果 |
|---|---|
| 939 / 315 golden 零回归 | IDENTICAL ✅ |
| JS≡Python（solo 960 / appeal 960） | IDENTICAL ✅ |
| `node --check` + `py_compile` | OK ✅ |

### 10.6 结论
①② 验收通过。③④⑤（Closeup 调角度 / 无裸态衣着 / 景别深化）按用户决定**暂不做**（收益不大）。
备份：`presets.json.bak_solo`、`.bak_appeal`（回滚点）。生效：ComfyUI 启动 + 浏览器 Ctrl+F5。

## 11. 实机典型测试（ComfyUI 启动 + 真实生成，全绿）

> 启动 ComfyUI（`main.py --listen 0.0.0.0 --port 8188`，RTX 5090 / ComfyUI 0.46.0），对 ①② 各跑一条**真实 Ref2VA 生成**，验证新模板端到端可用。

### 11.1 服务与 presets 加载
- `/system_stats`：RTX 5090（34 GB）、ComfyUI 0.46.0。
- `/object_info/H3AnimOneNode`：注册正常（required=`config_json`，optional=`ref_image_1..3`/`first_frame`/`last_frame`/`external_mask`）。
- `/h3anim/options`（前端下拉数据源）：**335 animations**，`Solo`=10、`Appeal`=10，键名全对；state 首现序 `… Combo, Solo(⑲), Appeal(⑳)`；注入轴 `camera/style/backdrop/framing/shot_size` 齐全。

### 11.2 典型生成（各 1 条，Ref2VA + turbo LoRA + 4 步）
| 模板 | 状态 | 计时 | 输出 |
|---|---|---|---|
| `Appeal · Invitation - Slow Beckon` | **success ✅** | 62.5s（load 7.3 / cond 15.0 / sample 30.3 / vae 5.1 / matte 1.9） | `sheet_00062_.webp` 4040×3910 RGBA |
| `Solo · Self-pleasure - Straddling` | **success ✅** | 46.7s（load 1.6 / cond 10.0 / sample 28.7 / vae 2.2 / matte 1.8） | `sheet_00063_.webp` 4020×3780 RGBA |

- `/h3anim/history` 记录 `prompt_preset` 正确（`Appeal · Invitation - Slow Beckon` / `Solo · Self-pleasure - Straddling`），各 22 帧、seed 123456。
- 预览帧 `temp/h3one_2/f_0000..png` 各 ~144 KB（真实渲染，非空白）。
- 服务器日志**无 execution_error / Traceback**。

### 11.3 结论
①② 新模板在**实机**端到端生成通过：编译→采样→VAE→抠像→精灵表全链路正常，preset 名正确落入 history/计时日志。结合 §10 离线验收（下拉/中文/注入轴/零回归/JS≡Python），**①② 验收完成**。



## 12. 中文 UI 全量验证（本次修改收尾）

**指令**：这次修改显示在 UI 上的内容必须全部是中文。

### 12.1 离线验证（h3_one.js 字典 × /h3anim/options）

- 字典 `H3A_I18N` 共 **710 键，0 缺失**：335 条动画全键、2 个新状态、3 个新分类、20 条新预设标签、5 个注入轴标签、4 构图选项、4 景别选项全部有中文值。
- 所有 UI 显示路径均经过 `h3aT`：`el()` 标签、`mkSelect` 选项、`mkField`/`mkChk`、队列 chips（`item.preset` 全键）、历史 `pLbl`。
- 全文件字面量扫描：67 个 ASCII 候选全部非显示文本（CSS/颜色/符号/占位符/config 键）。
- 39 个既有标签抽查（Load、Auto Border、稳定化模式、复选框等）全部已翻译。

### 12.2 实机 DOM 验证（应用内浏览器，节点面板 247 个 h3a 元素）

| 项目 | 结果 |
| --- | --- |
| 标签页 | ⚡ 生成 / ✂️ 抠像 / 🎞️ 工作室 / 📦 导出 / 🕘 历史 ✅ |
| 一阶状态尾部 | …连携、**独自**（Solo）、**诱惑循环**（Appeal）✅ |
| Solo 级联 | 分类「自慰」；预设 仰躺式/跪趴式/跨坐式/背向跨坐式/站姿位/侧躺式/坐姿/手部抽送/手部深掏/指尖绕弄 ✅ |
| Appeal 级联 | 分类「弱点/邀请」；弱点预设 摇晃欲倒/跪姿瘫软/弯腰撑膝/沿墙滑落/反弓轻颤 ✅ |
| 注入轴 | 镜头注入/风格注入/背景注入/构图注入/景别注入 ✅ |
| 构图选项 | 自动（沿用当前）/侧面双人/背后环抱/正面双人 ✅ |
| 景别选项 | 全身/中景/特写/下半身 ✅ |
| H3 模式 | 参考生视频（Ref2VA）/图生视频（FL2VA）✅ |
| 按钮/页脚 | 重新加载 JSON、加入标签组、全类入队、清空队列、随机、固定、自动循环、反转、往复、左移、右移、复制、删除；「就绪。▶ 生成 💾 导出」✅ |
| Studio HUD | `接缝：X%`、帧号/游标均中文或数字 ✅ |

### 12.3 保留英文的内容（均为数据/技术常量，非本次修改的 UI 字符串）

- 模型文件名（125 个 `.safetensors` 等，来自服务器 object_info，须与磁盘文件名一致）。
- 采样器 `res_multistep/euler/uni_pc/dpmpp_2m/LCM`、调度器 `simple/normal/karras/beta`、稀疏注意力 `sla/vsa/sol-attn`、`LoRA` 缩写、`rmbg3` 模型名——须与后端取值一致。

### 12.4 结论

本次修改（注册表注入轴 + ① Solo + ② Appeal + i18n）触及的全部 UI 字符串在字典与实机 DOM 双层验证下**均为中文，零遗漏，无需代码修改**。浏览器端生效需 Ctrl+F5 刷新以加载新版 `h3_one.js`。


## 13. UI 交互优化（七项，实机验收通过）

备份：`web/js/h3_one.js.bak_ui_v1`（改动前）。改动均为纯前端，未触碰 `h3_one_node.py` / `presets.json`。语法检查 `node --check` 通过；实机 DOM 258 元素渲染正常，无 h3_one.js 报错。

| # | 改动 | 实现要点 | 验收 |
| --- | --- | --- | --- |
| ① | 队列升级为批量任务看板 | 每项加状态徽章（待生成/生成中/完成/失败）、拖拽排序；`runComfy` 置 running，`loadPreviewInfo` 按 `batch_items` 置 done，`execution_error` 置 failed；`QUEUE_FAIL_HOOKS` 随节点移除清理；队列说明标注"全队共用当前注入配置" | 加 2 项后 3 行，徽章「待生成」、可拖拽、↑↓✕ 中文 tooltip ✅ |
| ② | Studio 图标按钮分组 + 中文 tooltip | 播放/循环/序列编辑三组，5 条分隔线；20+ 图标按钮逐个补 `title`；危险操作 ✕Drop 用 danger 色 | 53 按钮中 36 个带 tooltip，5 条分隔线 ✅ |
| ③ | 预设搜索 + 最近使用 | 搜索框按中文名/英文名/全键过滤当前分类；最近使用 5 项持久化到 `cfg.recent_presets` 并一键回跳状态/分类 | 输入「缠卷」从 12 项过滤到 1 项；清空恢复 ✅ |
| ④ | Generate 页三段式重排 | 每次都调（预设+搜索+最近+队列+注入+提示词）→ 偶尔调（分辨率/时长/seed）→ 几乎不动（高级设置details，默认折叠） | 高级设置标签「⚙ 高级设置…」渲染 ✅ |
| ⑤ | 手改提示词不被静默覆盖 | `manualPrompt` 标志：手改 textarea 后，注入轴/循环开关等控件变化不再覆盖；切预设/分类/点「↻ 重新编译」才强制重编译；黄字提示 + 重新编译按钮 | 手改后改风格注入，提示词保持 `CUSTOM_KEEP_ME_999` ✅ |
| ⑥ | 节点高度自适应 | `.h3a-root` 加 `overflow-y:auto` + 滚动条样式；`getMinHeight` 595→420，节点可拖拽高度 | root `overflow-y:auto`，实测节点可拖到 957px ✅ |
| ⑦ | seed 锁语义修正 | 锁定态由绿色（易误解为"启用"）改琥珀色，图标+中文 tooltip 明确"固定种子/随机种子" | 锁定态 `h3a-btn amber`，文案「已锁定：每次生成都使用上方固定种子」✅ |

新增 UI 字符串均为中文，`h3aT` 原样透传；复用的英文按钮文本（Compiled Prompt / State / Category / Reload JSON 等）均在 713 键字典中。浏览器需 Ctrl+F5 生效。


## 14. 状态下拉 / 预设下拉：自定义排序 + 星标

备份：`web/js/h3_one.js.bak_ui_v2`。纯前端改动，未触碰 Python/presets.json。语法 `node --check` 通过，实机无 h3_one.js 报错。

### 14.1 功能
两个下拉（一阶状态、动作预设）各加一排控件：

| 控件 | 作用 | 持久化字段 |
| --- | --- | --- |
| ↑ | 当前项上移一位 | `state_order` / `preset_order`（数组） |
| ↓ | 当前项下移一位 | 同上 |
| ☆ / ★ | 星标收藏当前项，选项标签显示 `★ 前缀` | `state_stars` / `preset_stars`（数组） |
| ★仅 | 仅显示星标项（按钮变绿表示开启） | `state_star_only` / `preset_star_only`（布尔） |

### 14.2 实现
- 新增通用组件 `mkRankedSelect({getList,getCurrent,onChange,orderArr,starsArr,starOnlyKey,filterFn})`：内部维护显示顺序（用户顺序 + 未列出项按原序）、星标前缀、仅★过滤，并与既有搜索框 `filterFn` 叠加。
- 状态下拉改为 ranked 版；`getCurrent` 从当前预设推导 state。预设下拉改为 ranked 版，`getList` 读 `currentPresetList`，`setPresetList(list,cur)` 统一更新并刷新两个下拉。
- 星标前缀在 `h3aT` 翻译**之后**拼接，保证「★ 深喉」而非「★ Deep Throat」。
- 三处 `_fill` 调用点（recent 回跳 / refreshUIFromConfig / populateOptions）统一改为 `setPresetList`。

### 14.3 实机验收
- 状态：↑ 把「破衣二级」从第 3 移到第 2，选中项保持；☆ 显示「★ 破衣二级」；★仅 只剩 1 项且按钮变绿；关闭恢复 21 项。
- 预设：↑ 排序生效；☆ 显示「★ 深喉」（中文前缀正确）；★仅 只剩「★ 深喉」；**仅★ + 搜索"深喉"**正确叠加仍显示该项。
- 持久化：`state_order`（Torn L2 排到 L1 前）、`state_stars=["Torn L2"]` 同时写入 `config_json` widget 与 `serialize().h3anim_saved_cfg`，保存工作流后保留。


## 15. 状态/预设下拉：删除（隐藏）与恢复

备份：`web/js/h3_one.js.bak_ui_v2`（与 §14 同一份，本次在其上继续）。纯前端改动，语法 `node --check` 通过，实机无 h3_one.js 报错（仅既有 404 资源）。

### 15.1 功能
两个下拉的按钮列追加：

| 控件 | 作用 | 持久化字段 |
| --- | --- | --- |
| ✕ | 从列表删除当前项（隐藏，不删 presets.json 模板） | `state_hidden` / `preset_hidden`（数组） |
| ↺ | 恢复全部已删除项 | 清空上述数组 |

### 15.2 行为
- 删除项时同时从星标数组移除，避免「仅★」下残留。
- 删除当前选中项后自动切到首项并触发级联（`onChange`），编译提示词随新预设重算。
- 删除/隐藏只影响下拉可见性，源数据 `presets.json` 不变；工作流重载后隐藏项仍保留。

### 15.3 实机验收
- 预设：删除「深喉」6→5 项、恢复→6 项 ✅；删除当前项后选中自动切到「按头深掏」且 `cfg.prompt_preset` 同步、提示词重编译 ✅
- 状态：删除「强制口交」21→20 项、自动切到「衣服正常」✅
- 持久化：`preset_hidden=["Oral Forced · Uncle - Deep Throat"]`、`state_hidden=["Oral Forced"]` 同时写入 widget 与 `serialize().h3anim_saved_cfg` ✅


## 16. 修复：连续删除后下拉不再更新 / 选中与配置脱节

用户反馈「删了几个之后下拉列表就不更新了」。定位到三处根因，全部修复（纯前端）。

### 16.1 根因与修复
1. **状态/分类切换未更新预设数据源**：`stateRanked.onChange` 与 `selCategory.onChange` 只调 `presetRanked.refresh()`，但没把 `currentPresetList` 换成新分类的预设 → 切状态后预设列表仍是旧的。修复：两处都先 `currentPresetList = presets.slice()` 再 refresh。
2. **删除当前项时配置未先同步**：`btnDel` 先 `refresh()` 再 `onChange(next)`，而 `getCurrent()` 仍指向被隐藏项，refresh 把选中切到首项但 `cfg.prompt_preset` 没更新 → 下拉与配置脱节。修复：删除当前项时先把 `cfg.prompt_preset` 设为可见首项、`applyActionTagFromPreset`，再 refresh + onChange。
3. **切回状态时用旧名匹配到被隐藏项**：状态 onChange 的 `keep` 从完整 presets（含 hidden）里按 `prevAction` 找，可能选中已隐藏项。修复：presets 先按 `preset_hidden` 过滤；分类 onChange 同样过滤；最近使用按钮也过滤 hidden；`populateOptions` 里若当前预设被隐藏则切到可见首项。

### 16.2 实机验收
- Appeal 分类连续删 4 项：count 5→4→3→2→1，每步 `cfg.prompt_preset` 与下拉选中完全一致且选中项始终在列表中 ✅
- 切到 Solo：预设恢复 10 项、选中切「仰躺式」并同步 ✅；切回 Appeal：1 项（4 项仍隐藏）、选中「反弓轻颤」并同步 ✅
- 模拟工作流重载（`node.onConfigure` 恢复配置）：隐藏 4 项保留、选中「反弓轻颤」与 cfg 一致、可见 1 项 ✅
- 语法 `node --check` 通过；控制台无 h3_one.js 报错 ✅


## 17. 修复：生成历史太少（temp 被清空 + 上限 12）

用户反馈「最近生成的历史有点太少了」。

### 17.1 根因
1. **历史存在 temp/，每次重启被清空**：ComfyUI 资产生命周期（`app/assets/lifecycle.py` 的 `cleanup_temp_filesystem`）在启动和关闭时都 rmtree 整个 temp 目录，而 `_history_dir()` 原来指向 `temp/h3anim_history` → 服务器每重启一次，历史全部丢失。
2. **上限太低**：`_MAX_HISTORY = 12`。

### 17.2 修复（3 处路径 + 1 处上限）
- `h3_one_node.py` `_history_dir()`：`temp/h3anim_history` → `output/H3Anim/history`（持久，经 `/view?type=output` 服务）
- `h3_one_node.py` `_save_to_history`：`preview_frames` 的 subfolder/type → `H3Anim/history/<hid>` / `output`
- `h3_one.js` 历史缩略图：`buildViewerUrl` subfolder/type → `H3Anim/history` / `output`
- `h3_one_node.py` `_MAX_HISTORY`：12 → 40（每条约 237MB，40 条 ≈ 9.5GB，D 盘余量 171GB）

旧数据迁移：temp 里现存 4 条整体 move 到 `output/H3Anim/history`，index.json 的 preview_frames subfolder/type 同步改写。

### 17.3 实机验收（服务器已重启：PID 28168 → 1224）
- 重启后 `/h3anim/history` 返回 4 条迁移条目；缩略图与预览帧 `/view?type=output` 均 200
- 端到端生成（43s）：新条目落盘 `output/H3Anim/history/<hid>`，raw.pt/matted.pt/22 帧预览齐全，`/view` 200，temp 未重建
- 浏览器历史标签：5 张卡片缩略图全部加载；「加载」按钮回读迁移条目 → 112/112 预览帧从 output 目录加载成功
- `node --check` + `py_compile` 通过；控制台无相关报错

## 18. 手动 prompt 回归修复 + 历史列表 dropped 诊断

sprite-stacking 整合评估（见 `H3Anim_sprite-stacking_评估.md`）期间落地的两处小修复。

### 18.1 `_generate_pipeline` 手动 prompt 回归

- **现象**：pipeline 对每个 queue item 无条件 `item_cfg["prompt"] = ""`——选中 preset 上手动编译的 prompt 被丢弃，所有 item 都从模板重编译。PoC-2b 的单视角手动 prompt 生成路径被它挡住。
- **修复**：仅当 `len(queue) > 1`（批量）或 `item["preset"] != cfg.get("prompt_preset")`（batch_queue 条目指向别的 preset）时清空；单条目且 preset 一致时保留手动 prompt。
- **位置**：`h3_one_node.py` `_generate_pipeline`（~L1224）

### 18.2 `list_history` dropped 诊断

- **背景**：PoC-3 窗口期 `bobbing` / `topdown_probe` 两条历史条目消失——文件夹被外部删除（绕过回收站，原因不明），`list_history` 的文件夹存在性过滤在下次 list 时静默剪掉索引条目。影响限于 2 条可复现 PoC 条目。
- **修复**：`len(valid) != len(items)` 时打印被剪的 id：`[H3Anim] history: dropped N entries with missing folders: [...]`，让静默剪枝可观察。
- **位置**：`h3_one_node.py` `list_history`（~L263）
