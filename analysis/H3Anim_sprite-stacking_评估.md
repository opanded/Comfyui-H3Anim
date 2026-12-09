# H3Anim × sprite-stacking 整合评估

**日期** 2026-12-09 · **上游** https://github.com/danielwh2/sprite-stacking · **skill** `~/.config/opencode/skills/sprite-stacking`

## 0. 结论速览

| 阶段 | 结果 |
|---|---|
| PoC-1 工具链 sanity（合成车辆 sheet） | ✅ 28 slices of 40×80，viewer ink 74016 |
| PoC-2b 单视角生成 + 抠像（topdown probe） | ✅ 22 帧稳定，但模型渲染「高角度」而非真顶视 |
| PoC-3 四视角 sheet → carve → viewer | ✅ 端到端连通（36 slices of 17×23，viewer ink 9152），暴露 **4 个具体障碍** |
| PoC-4 本地 Qwen Image 2.1 sheet → carve | ✅ 车/瓶/角色全部刻通（44 slices），修复**密封描边盒**与 **TOP 高角度**两根因；方案 A 道具路径验证 |

**判定：道具优先，角色缓行。** 视觉壳会填充肢体间隙（1px 细部件警告），视频模型透视 vs 正交投影是根本矛盾，阴影带污染呈不对称。刚性道具（瓶/剑/箱/灯）轮廓清晰、无肢体间隙，hull 填充成功率最高；角色需先解决 §3.1 / §3.2。**PoC-4 强化此判定**：Qwen 2.1 刻车/瓶干净利落，角色则撞上 chibi 圆团体型（§2.4）。

**整合推荐：道具首选方案 A**（本地 Qwen Image 2.1 四视图 sheet + split_grid 裁边距 + carve，PoC-4 验证：单次生成、无 4× 视频成本、无阴影污染）；方案 B（data-only 相机轴 + PoC-3 流水线）作回退与角色路径；方案 C（ComfyUI 节点封装）是长期形态。

## 1. sprite-stacking 是什么

四张正交视图（TOP/SIDE/FRONT/BACK）→ **视觉壳雕刻（visual-hull carve）** → 切片条 → 转台渲染（web Canvas / Godot / Unity / Phaser）。

- 核心脚本 `views_to_slices.py`（795 行，纯 Python + PIL + NumPy，**零新依赖**——bundled Python 3.13.11 + numpy 2.2.6 + PIL 12.1.0 即满足）
- `articulate.py` + rig.json：hero articulated 档（40–64 片）
- 档位：chunky retro 15–20 片（~25×48px）/ hi-bit 26–44 / showcase 36–56 / hero articulated 40–64
- 输入约定：1×4 行（或 2×2），平白或透明背景，间隙清晰，**同尺度**
- 输出：切片条 PNG + check.png 预览 + 自包含 viewer.html（Turntable / Scene / Slice scan / Exploded 四模式）
- 切片语义：carve 产出 **H 层水平体积**（每层 = 该高度的深度×宽度足迹），切片条 = H 层并排；viewer 把体积渲染成转台/逐层扫描/爆炸图

**与 H3Anim 的关系**：互补。H3Anim = 角色动作视频流水线（模板 → 生成 → 抠像 → sprite sheet 导出）；sprite-stacking = 可旋转道具工具链（四视图 → 3D 体积 → 转台）。协同点 = **H3Anim 抠像输出（干净 RGBA）直接兼容切片器输入**。

## 2. 三阶段 PoC

### 2.1 PoC-1：工具链 sanity（合成车辆 sheet）

- 合成 4 视图车辆 sheet → `views_to_slices.py --top-nose down --shade 0.2` → **28 slices of 40×80** + check.png + viewer.html
- 数值验证：strip (80,1120,4)，thin-run 警告 []，0/45/90/135/180/270° 渲染正常
- 浏览器实测：EMBEDDED 28 slices，canvas ink 74016 ✅

### 2.2 PoC-2b：单视角生成 + 抠像（topdown probe）

- 手动 prompt 路径（自包含静态 prompt，内联描述灰色 backdrop——PoC-2 首次失败因 backdrop 注入丢失，auto_border 抠像糊满 ~96% 画面）
- 22 帧（H3 长度网格 17k+5 → 22），108s，seed 654321 + ref `h3anim_test_sheet.png`
- 抠像干净：bbox 454×607，ar 0.75，ink 159k（27% 覆盖），22 帧稳定（drift <2%）
- **关键发现：模型渲染「高角度视图」而非真顶视**——ar 0.75（高大于宽）；站立人物真顶视应宽大于高（头+肩足迹）。模型的 eye-level/profile 先验抗拒剧烈相机变化。

### 2.3 PoC-3：四视角 sheet → carve → viewer（本次）

- **TOP**：复用 topdown_probe2 mid 帧（高角度，ar 0.748）
- **SIDE/FRONT/BACK**：3 次新生成（同 seed 654321 + 同 ref + 自包含静态 prompt，各 5 帧，20–28s/次）
- 合成 1×4 RGBA sheet（2034×576，feet 对齐，高 480）→ slicer `--order reading --shade 0.2 --preview --html`
- **36 slices of 17×23 px** + viewer（Turntable ink 9152，0 控制台报错）✅ 端到端连通
- 警告：slices 15–18 含 1px 细部件（"blink as the stack turns"——肢体问题）

### 2.4 PoC-4：本地 Qwen Image 2.1 替代 gpt-image（sheet → carve → viewer）

方案 A 的图像模型不必是 gpt-image——**本地 Qwen Image 2.1**（turbo 8-step euler / base）直接出四视图 sheet，由 skill 的 `comfy_qwen_sheet.py` 驱动；text encoder `qwen3vl_8b_int8_convrot.safetensors` 经 extra_model_paths.yaml 解析到 `E:\AI_Models\MiniMaxH3\text_encoders`，**零脚本改动**。ComfyUI @ 127.0.0.1:8188（RTX 5090，~29 GB VRAM 空闲）。

| sheet | 模型 / 尺寸 | carve 结果 | 备注 |
|---|---|---|---|
| car_turbo | turbo 1024² | 44×(64×117) ✅ | 视图 252×461 / 483×181 / 290×323 / 294×234；无描边盒，直接刻 |
| car_base | base 2048² | 44×(57×120) ✅ | 渐变背景（ring mean 212,210,227）→ `--bg-tol 64`；slices 33–35 有 1px 细部件警告 |
| poc4_character | turbo 2048² grid | 44×(6×13) ❌ | TOP = 竖版高角度（398×855，ar 0.47）→ W 坍缩（§3.2 复现）+ 密封描边盒 |
| poc4_character2 | turbo 2048² grid | 44×(73×55) ✅ | bird's-eye 硬约束 → TOP 横版 680×511（ar 1.33）；墨量 0.03→0.64→0.13 真实头→身→腿梯度 |
| poc4_bottle | turbo 2048² grid | ❌ 弃用 | 1px 暗框 → corner median (38,42,50) → tol 128 碎成 28 分量 |
| poc4_bottle2 | turbo 2048² grid | 44×(18×21) ✅ round | 瓶轮廓：颈 0.33 → 身 0.75 → 底 0.16；玻璃高光缝隙保留 |

viewer 实测：char2 canvas ink 15.4%、bottle2 4.1%，0 控制台报错；ASCII 轮廓图确认切片是真实剪影（非实心方块）。

**两根因 + 修复**：

1. **密封描边盒**（新发现）：skill PROMPT 的 "Bold 1px dark outline around each view" 让 Qwen 在 2048² grid 图纸上给每个视图画**闭合描边盒** → border flood-fill 吃不到盒内 → 视图 100% 实心 → 刻成实心方块。Qwen 画不画盒**不一致**（car turbo 1024² 无盒；character/bottle 2048² 有盒）→ 单靠重掷不可靠，需后处理。修复：`split_grid.py` 把 grid 拆成 1×4 行并**每盒裁 12px 描边边距** → 内区白重新连通行背景 → slicer flood-fill 只留主体（fill 100% → 62–78%）。
2. **TOP = 高角度，§3.2 在 Qwen 上复现**：character seed 777777 的 TOP cell = 全身高角度（398×855）→ `W = L × top_w/top_h` 坍缩成 6–9px 细条。修复：**subject 内塞 bird's-eye 硬约束**（"true bird's-eye view from directly overhead, ONLY the crown of the head and the two shoulders, strongly foreshortened, NO legs, NO face"）+ 扩展 neg（"full body top view, legs from above"）→ TOP 横版紧凑（680×511）→ 73×55。**§3.2 的「硬 prompt 约束」修复方向在 Qwen 2.1 上验证有效**。

附带修复：① `split_grid.py` 行排序 `round(y_mid/(h/2))` 在 0.5/1.5 边界歧义 → side/front 换序，改阈值比较；② 暗框污染 → 扩展 neg（dark frame / border / vignette）+ 新 seed；③ `comfy_qwen_sheet.py --slice` 直接刻 grid（不裁边距）→ 密封盒图纸仍出方块，character2 走手动 split_grid 路径。

**新发现——chibi 体型**：Qwen 的 "chunky pixel art" 风格把角色画成圆团（body 视图 ar 1.0–1.26，四视图皆圆块 + 两腿突）→ 转台像滚球。体型受风格支配，**道具更可靠**——强化「道具优先」。

## 3. PoC-3 的 4 个具体问题

### 3.1 阴影带污染（最主要）

地面阴影/渐变**穿过 auto_border 抠像**（key_tolerance 0.14）→ SIDE/FRONT/BACK cell 底部全宽墨带（bbox 触 B 边）。

find_views 在 sheet4.png 上检出 **11 个连通分量**：

- 4 个大 box：TOP 完整（363×484）；SIDE/FRONT 只取到**角色 + 右侧阴影尾巴**（312/319 宽）；BACK 只取到**纯角色**（140 宽）
- 7 个阴影碎片（y≈418–530）被 0.14×big 面积过滤丢弃

不对称粘连 → 视图宽度不一致：

| 视图 | slicer 实际输入 | ar |
|---|---|---|
| top | 359×480 | 0.748 |
| side | 308×480（角色+阴影尾） | 0.642 |
| front | 315×480（角色+阴影尾） | 0.656 |
| back | 136×480（纯角色） | 0.283 |

`fit()` 把各视图独立拉伸到 17×36 网格 → **几何畸变**（back 相对 front 被横向拉 ~2.3×）+ **雕刻体底部阴影裙边**（strip 底行连续墨）。

**修复方向**：① 抠像收紧（降 key_tolerance / 阴影专项抑制）；② 合成时裁掉阴影带（只留角色 bbox）；③ prompt 消影（"floating" / "no shadow" / "seamless backdrop"）。

### 3.2 TOP = 高角度视图，非正交

ar 0.748，轮廓含躯干 → **足迹高估深度** → hull 过深 → strip 底层 ~3.5 层致密块（地面层）。PoC-2b 已证实：模型 eye-level/profile 先验抗拒剧烈相机变化。

**修复方向**：接受高角度近似（`--top-nose auto` 可部分补偿）；或改用图像模型生成四视图 sheet（方案 A）；或给 H3Anim 加 Top-Down 相机预设并迭代 prompt（data-only，§13 约定）。

### 3.3 首帧墨量偏高（时间不稳定）

| 视图 | frame 0 ink | 稳定帧 ink | 超出 |
|---|---|---|---|
| SIDE | 152,375 | 81,509（f4） | +87% |
| FRONT | 138,501 | 106,306（f4） | +30% |
| BACK | 118,469 | 84,825（f4） | +40% |

"Static" prompt 没完全锁住 frame 0 → **合成应取末帧**（最稳）。本次用 mid 帧（f2），SIDE/BACK 已稳，FRONT 略高。

### 3.4 自动降采样 → 17×23 px

`raw_h 480 > 64 → target_h 36` → 36 层 17×23。hi-bit/showcase 档需显式传 `--slices 44` / `--slices 56`（或 `--slices 0` 原生分辨率）。

## 4. 历史条目消失之谜（附带发现）

- `bobbing` / `topdown_probe` 两条 PoC 条目的文件夹在 **01:27 重启窗口期消失**（01:26 端点检查时还在，共 6 条；01:31 topdown_probe2 落盘后被剪到 5 条）
- **回收站 0 条**（1796\* 匹配）→ 绕过回收站的删除（外部工具或未知）
- grep 确认 H3Anim/ComfyUI 代码**无删除路径**：prune 仅在 >40 触发（`_MAX_HISTORY=40`）；`delete_history_item` 需显式 POST；ComfyUI lifecycle 只清 `temp/`（lifecycle.py:90）
- `list_history` 的文件夹存在性过滤在下次 list 时静默剪掉索引条目（叠加因素）
- **已加 list_history 诊断打印**（文件夹缺失时打印 dropped ids）
- 影响有限：2 条可复现 PoC 条目；topdown_probe2 + 4 条迁移条目安全

## 5. 整合方案评估

### 方案 A：skill 原样 + 图像模型四视图 sheet

图像模型（gpt-image / grok-imagine / **本地 Qwen Image 2.1**）生成四视图 sheet → H3Anim 抠像或直接背景去除 → slicer。

- ✅ 图像模型正交一致性更好；无视频时间不稳定；无阴影带（可指定 "no shadow"）
- ✅ **PoC-4 已验证（本地 Qwen 2.1）**：车/瓶直接刻通；TOP bird's-eye 硬约束有效；全本地零 API 成本，turbo 单次生成
- ❌ grid 2048² 图纸需 `split_grid.py` 裁描边边距（§2.4 根因 1）——`--slice` 直接刻不处理密封盒
- ❌ 角色体型受风格支配（chibi 圆团）；四视图一致性依赖图像模型能力
- **PoC-4 修订**：方案 A 从「备选」升为**道具首选**（单次生成、无 4× 视频成本、无阴影污染）；角色路径待体型调优后再评估

### 方案 B：H3Anim 相机轴扩展（data-only）+ 4 生成 → 抠像 → 合成 → carve

加 Top-Down / orbit 相机预设（presets.json data-only，§13 约定）→ 4 次生成（同 seed + 同 ref + 自包含静态 prompt）→ 抠像 → 合成 → slicer。

- ✅ 全本地；复用 H3Anim 抠像；**PoC-3 已验证端到端**
- ❌ 透视 vs 正交矛盾（§3.2）；阴影污染（§3.1）；时间不稳定（§3.3）；4× 生成成本（~2 min）
- **前置**：`_generate_pipeline` 手动 prompt 回归修复（§18.1）已落地

### 方案 C：slicer 封装为 ComfyUI 节点（长期）

输入四视图 RGBA → 输出切片条 + viewer.html。

- ✅ 图内一键；❌ 需先解决上游问题

## 6. 风险与建议

1. **道具优先**：刚性物体（瓶/剑/箱/灯）轮廓清晰、无肢体间隙，hull 填充成功率高——PoC-1 合成车辆 sheet 已证明；**PoC-4：Qwen 2.1 刻车/瓶干净，方案 A 道具路径验证**
2. **角色缓行**：肢体间隙（1px 细部件警告）、透视矛盾、阴影污染都打在角色上；**PoC-4：TOP bird's-eye 硬约束已解决 §3.2，但 chibi 圆团体型受风格支配**
3. **推荐路径**：**道具首选方案 A**（本地 Qwen sheet + split_grid 裁边距 + carve）；方案 B（data-only 相机轴 + PoC-3 流水线）作回退与角色路径；角色待体型调优后再评估
4. **合成改进**：取末帧；裁阴影带；`--slices 44+` 上 hi-bit 档；**grid 2048² 图纸走 split_grid（裁边距 + 排序修复）**

## 7. 产物清单

- `output/H3Anim/stacking_poc/`：sheet4.png、slices4.png、check4.png、viewer4.html（+ PoC-1/2 产物 sheet.png、slices.png、check.png、viewer.html、topdown_f\*.png）
- `output/sprite_stacking/`：poc4_character\*.png / poc4_character2\*.png / poc4_bottle2\*.png（+ _row / _slices2 / _check2 / _viewer2）、car_turbo_slices.png / car_base_slices.png（+ check / viewer）、split_grid.py、diag.py、inspect_row.py、inspect_sheet.py、ascii_check.py
- `temp/stacking_poc/`：poc3_fourview.py、inspect_views.py、inspect_findviews.py、make_sheet.py、verify_stack.py
- 代码改动：`h3_one_node.py` `_generate_pipeline` 手动 prompt 修复（§18.1）、`list_history` 诊断打印（§18.2）
