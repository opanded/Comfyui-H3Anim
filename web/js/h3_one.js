import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

// ===== 界面中文翻译（仅翻译显示文本，保留程序逻辑值） =====
const H3A_I18N = {
  "Match Reference (Auto)": "匹配参考图（自动）",
  "Realistic Pixel Art (Daggerfall 2.5D)": "写实像素风（Daggerfall 2.5D）",
  "Crisp Pixel Art (Retro Sprite)": "清晰像素风（复古精灵）",
  "Realistic Studio (Photoreal)": "写实影棚（照片级）",
  "2D Anime / VN Cel-Shaded": "2D 动漫 / 赛璐璐",
  "Stylized 3D Character": "风格化 3D 角色",
  "Neutral Gray (#808080)": "中性灰 (#808080)",
  "Green Screen (#00FF00)": "绿幕 (#00FF00)",
  "Dark Studio (#202228)": "深色影棚 (#202228)",
  "White Studio (#FFFFFF)": "白色影棚 (#FFFFFF)",
  "⚡ Generate": "⚡ 生成",
  "✂️ Matte": "✂️ 抠像",
  "🎞️ Studio": "🎞️ 工作室",
  "📦 Export": "📦 导出",
  "🕘 History": "🕘 历史",
  "Asset Name": "资源名称",
  "Action Tag": "动作标签",
  "Tag Format": "标签格式",
  "Category": "二阶分类",
  "State": "一阶状态",
  "Animation Preset": "动作预设",
  "Style Injection": "风格注入",
  "Backdrop Injection": "背景注入",
  "Compiled Prompt": "编译后提示词",
  "Width": "宽度",
  "Height": "高度",
  "Duration (sec)": "时长（秒）",
  "Seed:": "种子：",
  "🔄 Reload JSON": "🔄 重新加载 JSON",
  "Loop Lock (Start == End Pose)": "循环锁定（首帧=末帧姿态）",
  "FL2VA: First = Last Frame": "FL2VA：首帧 = 末帧",
  "🎲 Random": "🎲 随机",
  "🔒 Fixed": "🔒 固定",
  "🔓 Auto": "🔓 自动",
  "Models (UNET / CLIP / VAE / LoRA)": "模型（UNET / CLIP / VAE / LoRA）",
  "Reference to Video (Ref2VA)": "参考生视频（Ref2VA）",
  "Image to Video (FL2VA)": "图生视频（FL2VA）",
  "H3 Mode": "H3 模式",
  "Diffusion Model (UNET)": "扩散模型（UNET）",
  "Text Encoder (CLIP)": "文本编码器（CLIP）",
  "Video VAE": "视频 VAE",
  "LoRA Strength": "LoRA 强度",
  "Sampler & Attention (Steps / SLA / Override)": "采样器与注意力（步数 / SLA / 覆盖）",
  "Steps": "步数",
  "Sampler": "采样器",
  "Scheduler": "调度器",
  "Sparse Attn": "稀疏注意力",
  "Keep %": "保留比例 %",
  "Frames Override": "帧数覆盖",
  "Fallback / Key Mode": "回退 / 抠像模式",
  "Custom Hex": "自定义色值",
  "Auto Border": "自动边界",
  "Gray Studio": "灰色影棚",
  "Green Screen": "绿幕",
  "Magenta Screen": "品红幕",
  "Blue Screen": "蓝幕",
  "White": "白色",
  "Black": "黑色",
  "None (Keep RGB)": "无（保留 RGB）",
  "none (use bg_mode keyer)": "无（使用色键模式）",
  "AI Background Removal Model (BiRefNet)": "AI 背景移除模型（BiRefNet）",
  "Edge Refine & Spill Suppression": "边缘细化与溢色抑制",
  "Key Tolerance": "色键容差",
  "Edge Softness": "边缘柔化",
  "Spill / Halo Suppression": "溢色 / 光晕抑制",
  "Alpha Erode / Dilate (px)": "Alpha 腐蚀 / 膨胀（像素）",
  "Protect interior highlights (border flood-fill)": "保护内部高光（边界泛洪填充）",
  "✂️ Apply Matting to Cached Clip (~0.4s)": "✂️ 对缓存片段应用抠像（约 0.4 秒）",
  "Run node or load from History": "运行节点或从历史记录加载",
  "Loop: Seq": "循环：序列",
  "Ping-Pong": "往复",
  "Loop: All": "循环：全部",
  "FPS:": "帧率：",
  "Seam: 0f": "接缝：0 帧",
  "Seam: 1f": "接缝：1 帧",
  "Seam: 2f": "接缝：2 帧",
  "Grid": "棋盘格",
  "Dark": "深色",
  "Light": "浅色",
  "Green": "绿色",
  "✨ Auto Loop": "✨ 自动循环",
  "⇄ Rev": "⇄ 反转",
  "🔁 Ping": "🔁 往复",
  "All": "全部",
  "Clr": "清空",
  "Active Sequence (0 frames)": "活动序列（0 帧）",
  "◀ Mv": "◀ 左移",
  "Mv ▶": "右移 ▶",
  "+ Dup": "+ 复制",
  "✕ Drop": "✕ 删除",
  "Raw Filmstrip — Click: toggle | Shift+Click: range | Alt+Click: scrub": "原始胶片条 — 点击：切换 | Shift+点击：范围 | Alt+点击：预览",
  "Stabilization / Anchor": "稳定化 / 锚点",
  "Foot Baseline + Torso Center": "脚底基线 + 躯干居中",
  "Bounding Box + Torso Center": "边界框 + 躯干居中",
  "None (Original Framing)": "无（原始构图）",
  "Match Height px (0 = Native)": "匹配高度（像素，0=原始）",
  "Padding (px)": "内边距（像素）",
  "Square Cell (0=auto)": "方形单元格（0=自动）",
  "Columns (0=auto)": "列数（0=自动）",
  "Output Root Folder": "输出根目录",
  "Loop Seam Blend": "循环接缝混合",
  "Off (0 frames)": "关闭（0 帧）",
  "Light (1 frame)": "轻微（1 帧）",
  "Smooth (2 frames)": "平滑（2 帧）",
  "Only Export Sheet + Atlas JSON (Skip individual _f000 PNGs)": "仅导出图集 + Atlas JSON（跳过单张 _f000 PNG）",
  "Overwrite existing action file (no _0001 clutter)": "覆盖已有动作文件（不产生 _0001 等副本）",
  "Update combined <asset>_animations.json": "更新合并的 <asset>_animations.json",
  "Mark as looping in animations.json": "在 animations.json 中标记为循环",
  "Individual PNGs": "单张 PNG",
  "Sprite Sheet": "精灵图集",
  "Atlas JSON": "Atlas JSON",
  "💾 Export Sheet + JSON": "💾 导出图集 + JSON",
  "⇄ Export Mirrored Copy": "⇄ 导出镜像副本",
  "🔄 Sync Downstream Wires": "🔄 同步下游连线",
  "🔄 Refresh": "🔄 刷新",
  "🗑 Clear All History": "🗑 清空历史",
  "Recent Generations": "最近生成",
  "Load": "加载",
  "Ready.": "就绪。",
  "▶ Generate": "▶ 生成",
  "💾 Export": "💾 导出",
  "Words (walk_forward_right)": "文字式（walk_forward_right）",
  "Compass (walk_se)": "方位式（walk_se）",
  "none": "无",
  "Reloaded presets.json.": "已重新加载 presets.json。",
  "Re-matting cached frames...": "正在重新抠像缓存帧...",
  "Exporting mirrored copy...": "正在导出镜像副本...",
  "Exporting...": "正在导出...",
  "Loading history from disk...": "正在从磁盘加载历史记录...",
  "No cached generations found on disk.": "磁盘上未找到缓存的生成记录。",
  "Forward (S)": "向前（南）",
  "Right (E)": "向右（东）",
  "Backward (N)": "向后（北）",
  "Left (W)": "向左（西）",
  "Jump": "跳跃",
  "Crouch": "蹲伏",
  "Crawl": "爬行",
  "Dash": "冲刺",
  "Wall Cling": "贴墙",
  "Soak": "淋雨",
  "Sword Slash": "挥砍",
  "Block Guard": "格挡",
  "Hit Recoil": "受击后仰",
  "Rising Slash": "上挑斩",
  "Aerial Attack": "空中下劈",
  "Sub Weapon": "副武器投掷",
  "Grab Enemy": "擒拿",
  "Defeat": "战败倒地",
  "Explain Gesture": "讲解手势",
  "Listen": "倾听",
  "Call Out": "呼喊",
  "Arms Crossed": "抱臂沉思",
  "Hand to Chin": "扶颏思索",
  "Pace Pause": "踱步停顿",
  "Hero Stance": "英姿站姿",
  "Kneel": "单膝跪姿",
  "Look Back": "回眸",
  "Pick Up": "拾取",
  "Push Door": "推门",
  "Beckon": "招手",
  "Ring Bell": "摇铃",
  "Forge": "锻造",
  "Breathing": "呼吸待机",
  "Adjust Outfit": "整理衣物",
  "Look Around": "环顾",
  "Face": "面部特写",
  "Hands": "手部特写",
  "Upper Body": "上半身特写",
  "Stand Switch": "站立切换",
  "Walk Switch": "行走切换",
  "Quick Spin": "快速转圈",
  "Tiptoe Lookout": "踮脚眺远",
  "Stretch": "伸懒腰",
  "Hands on Hips": "叉腰环视",
  "Hair Adjust": "拨弄头发",
  "Feet": "足部特写",
  "Waist": "腰部特写",
  "Hips": "臀部特写",
  "Chest": "胸部特写",
  "Back of Head": "后脑勺特写",
  "Yawn": "打哈欠",
  "Hand Back": "抬手看手背",
  "Randomize Damage (reroll each run)": "随机破口（每次生成重掷）",
  "Character Height": "角色身高",
  "Character Build": "角色体型",
  "Character Age": "角色年龄",
  "Missionary": "传教士位",
  "Doggy": "后入位",
  "Cowgirl": "骑乘位",
  "Reverse Cowgirl": "背向骑乘位",
  "Standing": "站姿位",
  "Spoon": "汤匙式",
  "On Back": "仰躺式",
  "On All Fours": "跪趴式",
  "Straddling": "跨坐式",
  "Reverse Straddle": "背向跨坐式",
  "Side-Lying": "侧躺式",
  "Seated": "坐姿",
  "Hand Bobbing": "手部抽送",
  "Hand Deep": "手部深掏",
  "Hand Tip": "指尖绕弄",
  "Swaying Stagger": "摇晃欲倒",
  "Kneel Slump": "跪姿瘫软",
  "Bend Over": "弯腰撑膝",
  "Wall Slide": "沿墙滑落",
  "Arched Shiver": "反弓轻颤",
  "Slow Beckon": "勾指慢招",
  "Open Arms": "张臂相邀",
  "Hip Sway Invite": "扭腰相招",
  "Hem Pull": "提衣半褪",
  "Over-Shoulder": "回眸一盼",
  "Pinned Wrists": "过顶锁腕",
  "Throat Press": "锁喉压制",
  "Wall Slam": "壁面强占",
  "Hair Pull": "拽发后入",
  "Spread Held": "分腿固定",
  "Overpowered": "按倒制服",
  "Bound Wrists": "缚腕拘束",
  "Forced Riding": "强制骑乘",
  "Standing Lift": "托举强占",
  "Face-Down Pin": "俯卧压制",
  "Ankles Held": "抬腿深占",
  "Muffled Pin": "捂口压制",
  "Head-Held": "按头深掏",
  "Deep Throat": "深喉",
  "Jaw Hold": "捏颌舌推",
  "Hair Grip": "揪发强含",
  "Gag Hold": "抠喉干呕",
  "Nose Pinch": "捏鼻闷掏",
  "Hand Sync": "手口同律",
  "Tip Swirl": "绕尖打圈",
  "Lick": "轻舔慢舐",
  "Bobbing": "深含吞吐",
  "Tilted Deep": "仰面深喉",
  "Coil Embrace": "触手缠抱",
  "Lift Rock": "托举摇动",
  "Cradle Grind": "托承研磨",
  "Coil Pin": "缠卷锁肢",
  "Lift Hold": "悬举强占",
  "Waist Lock": "腰锁强入",
  "Ankle Spread": "抬踝深占",
  "Head Enveloped": "缠头灌喉",
  "Face Press": "压面深掏",
  "Tentacle Take": "含触深吞",
  "Coil Lick": "舔卷品尝",
  "Twin Swirl": "双触绕舔",
  "Body Press": "贴体挤压",
  "Warm Envelop": "温热裹抱",
  "Gel Cradle": "胶承研磨",
  "Full Envelop": "全身吞没",
  "Face Envelop": "裹头强占",
  "Suspend Lift": "悬胶托举",
  "Squeeze Hold": "胶束紧缚",
  "Head Swallowed": "吞头灌喉",
  "Gel Kiss": "胶吻轻舔",
  "Tail Pin": "尾缚锁肢",
  "Deep Take": "深含到底",
  "Slow Bob": "缓速吞吐",
  "Tip Work": "绕尖舔弄",
  "Composed Idle": "平静待机",
  "Steady Gaze": "沉稳凝视",
  "Blush Fidget": "脸红局促",
  "Dazed Glance": "慌乱四顾",
  "Entranced Sway": "恍惚摇曳",
  "Hollow Stare": "失神直勾",
  "Stance": "架势",
  "Swirl Turn": "斗篷回转",
  "Wary Glance": "警戒回望",
  "Coil Restraint": "触手束缚",
  "Gel Envelope": "凝胶包裹",
  "Pin Hold": "压制固定",
  "Grab Hold": "抓住固定",
  "Collapse Restraint": "瘫软束缚",
  "Collapse Envelope": "瘫软包裹",
  "Collapse Pin": "瘫软压制",
  "Sacchan Grab": "魅魔奇袭",
  "Grab Lift": "奇袭抱起",
  "Gel Feed": "凝胶喂食",
  "Hand Feed": "手中喂食",
  "Frozen Coil": "时停触手",
  "Frozen Pin": "时停压制",
  "Frozen Grab": "时停抓住",
  "Coil Grab to Restraint": "束缚连携",
  "Grab to Pin": "压制连携",
  "Grab to Slam": "壁咚连携",
  "Charm Ignition": "魅惑点燃",
  "Capture Bloom": "捕获绽放",
  "Normal": "衣服正常",
  "Torn L1": "破衣一级",
  "Torn L2": "破衣二级",
  "Torn L3": "破衣三级",
  "Switch": "状态切换",
  "Intimacy": "亲密互动",
  "Forced": "强制",
  "Oral Forced": "强制口交",
  "Oral Consensual": "主动口交",
  "Charm": "魅了",
  "Form": "形态",
  "Mantle": "斗篷",
  "Captured": "被捕获",
  "Downed": "败北",
  "Reverse": "反捕获",
  "Feed": "喂食",
  "TimeStop": "时停",
  "Combo": "连携",
  "Solo": "独自",
  "Appeal": "诱惑循环",
  "Walk": "行走",
  "Locomotion": "移动",
  "Think": "思考",
  "Custom": "自定义",
  "Normal→Torn L3": "正常→三级",
  "Pose": "造型",
  "Interact": "交互",
  "Torn L1→Torn L3": "一级→三级",
  "Talk": "讲话",
  "Normal→Torn L2": "正常→二级",
  "Torn L2→Torn L3": "二级→三级",
  "Uncle": "大叔",
  "Tentacle": "触手",
  "Slime": "史莱姆",
  "MonsterGirl": "魔物娘",
  "Self-pleasure": "自慰",
  "Weakness": "弱点",
  "Invitation": "邀请",
  "Calm": "平静",
  "Flustered": "慌乱",
  "Enthralled": "恍惚",
  "Boy": "男孩形态",
  "Girl": "女孩形态",
  "Cloaked": "斗篷披上",
  "Uncloaked": "斗篷脱下",
  "Boy→Girl": "男孩→女孩",
  "Girl→Boy": "女孩→男孩",
  "Cloaked→Uncloaked": "披上→脱下",
  "Uncloaked→Cloaked": "脱下→披上",
  "Activation": "激活",
  "Closeup": "身体特写",
  "Normal→Torn L1": "正常→一级",
  "Combat": "战斗",
  "Torn L1→Torn L2": "一级→二级",
  "Idle": "待机动作",
  "Normal · Walk - Forward (S)": "衣服正常 · 行走 - 向前（南）",
  "Normal · Walk - Right (E)": "衣服正常 · 行走 - 向右（东）",
  "Normal · Walk - Backward (N)": "衣服正常 · 行走 - 向后（北）",
  "Normal · Walk - Left (W)": "衣服正常 · 行走 - 向左（西）",
  "Normal · Locomotion - Jump": "衣服正常 · 移动 - 跳跃",
  "Normal · Locomotion - Crouch": "衣服正常 · 移动 - 蹲伏",
  "Normal · Locomotion - Crawl": "衣服正常 · 移动 - 爬行",
  "Normal · Locomotion - Dash": "衣服正常 · 移动 - 冲刺",
  "Normal · Locomotion - Wall Cling": "衣服正常 · 移动 - 贴墙",
  "Normal · Locomotion - Soak": "衣服正常 · 移动 - 淋雨",
  "Normal · Combat - Sword Slash": "衣服正常 · 战斗 - 挥砍",
  "Normal · Combat - Block Guard": "衣服正常 · 战斗 - 格挡",
  "Normal · Combat - Hit Recoil": "衣服正常 · 战斗 - 受击后仰",
  "Normal · Combat - Rising Slash": "衣服正常 · 战斗 - 上挑斩",
  "Normal · Combat - Aerial Attack": "衣服正常 · 战斗 - 空中下劈",
  "Normal · Combat - Sub Weapon": "衣服正常 · 战斗 - 副武器投掷",
  "Normal · Combat - Grab Enemy": "衣服正常 · 战斗 - 擒拿",
  "Normal · Combat - Defeat": "衣服正常 · 战斗 - 战败倒地",
  "Normal · Talk - Explain Gesture": "衣服正常 · 讲话 - 讲解手势",
  "Normal · Talk - Listen": "衣服正常 · 讲话 - 倾听",
  "Normal · Talk - Call Out": "衣服正常 · 讲话 - 呼喊",
  "Normal · Think - Arms Crossed": "衣服正常 · 思考 - 抱臂沉思",
  "Normal · Think - Hand to Chin": "衣服正常 · 思考 - 扶颏思索",
  "Normal · Think - Pace Pause": "衣服正常 · 思考 - 踱步停顿",
  "Normal · Pose - Hero Stance": "衣服正常 · 造型 - 英姿站姿",
  "Normal · Pose - Kneel": "衣服正常 · 造型 - 单膝跪姿",
  "Normal · Pose - Look Back": "衣服正常 · 造型 - 回眸",
  "Normal · Interact - Pick Up": "衣服正常 · 交互 - 拾取",
  "Normal · Interact - Push Door": "衣服正常 · 交互 - 推门",
  "Normal · Interact - Beckon": "衣服正常 · 交互 - 招手",
  "Normal · Interact - Ring Bell": "衣服正常 · 交互 - 摇铃",
  "Normal · Interact - Forge": "衣服正常 · 交互 - 锻造",
  "Normal · Idle - Breathing": "衣服正常 · 待机动作 - 呼吸待机",
  "Normal · Idle - Adjust Outfit": "衣服正常 · 待机动作 - 整理衣物",
  "Normal · Idle - Look Around": "衣服正常 · 待机动作 - 环顾",
  "Normal · Idle - Quick Spin": "衣服正常 · 待机动作 - 快速转圈",
  "Normal · Idle - Tiptoe Lookout": "衣服正常 · 待机动作 - 踮脚眺远",
  "Normal · Idle - Stretch": "衣服正常 · 待机动作 - 伸懒腰",
  "Normal · Idle - Hands on Hips": "衣服正常 · 待机动作 - 叉腰环视",
  "Normal · Idle - Hair Adjust": "衣服正常 · 待机动作 - 拨弄头发",
  "Normal · Closeup - Face": "衣服正常 · 身体特写 - 面部特写",
  "Normal · Closeup - Hands": "衣服正常 · 身体特写 - 手部特写",
  "Normal · Closeup - Upper Body": "衣服正常 · 身体特写 - 上半身特写",
  "Normal · Closeup - Feet": "衣服正常 · 身体特写 - 足部特写",
  "Normal · Closeup - Waist": "衣服正常 · 身体特写 - 腰部特写",
  "Normal · Closeup - Hips": "衣服正常 · 身体特写 - 臀部特写",
  "Normal · Closeup - Chest": "衣服正常 · 身体特写 - 胸部特写",
  "Normal · Closeup - Back of Head": "衣服正常 · 身体特写 - 后脑勺特写",
  "Normal · Closeup - Yawn": "衣服正常 · 身体特写 - 打哈欠",
  "Normal · Closeup - Hand Back": "衣服正常 · 身体特写 - 抬手看手背",
  "Torn L1 · Walk - Forward (S)": "破衣一级 · 行走 - 向前（南）",
  "Torn L1 · Walk - Right (E)": "破衣一级 · 行走 - 向右（东）",
  "Torn L1 · Walk - Backward (N)": "破衣一级 · 行走 - 向后（北）",
  "Torn L1 · Walk - Left (W)": "破衣一级 · 行走 - 向左（西）",
  "Torn L1 · Locomotion - Jump": "破衣一级 · 移动 - 跳跃",
  "Torn L1 · Locomotion - Crouch": "破衣一级 · 移动 - 蹲伏",
  "Torn L1 · Locomotion - Crawl": "破衣一级 · 移动 - 爬行",
  "Torn L1 · Locomotion - Dash": "破衣一级 · 移动 - 冲刺",
  "Torn L1 · Locomotion - Wall Cling": "破衣一级 · 移动 - 贴墙",
  "Torn L1 · Locomotion - Soak": "破衣一级 · 移动 - 淋雨",
  "Torn L1 · Combat - Sword Slash": "破衣一级 · 战斗 - 挥砍",
  "Torn L1 · Combat - Block Guard": "破衣一级 · 战斗 - 格挡",
  "Torn L1 · Combat - Hit Recoil": "破衣一级 · 战斗 - 受击后仰",
  "Torn L1 · Combat - Rising Slash": "破衣一级 · 战斗 - 上挑斩",
  "Torn L1 · Combat - Aerial Attack": "破衣一级 · 战斗 - 空中下劈",
  "Torn L1 · Combat - Sub Weapon": "破衣一级 · 战斗 - 副武器投掷",
  "Torn L1 · Combat - Grab Enemy": "破衣一级 · 战斗 - 擒拿",
  "Torn L1 · Combat - Defeat": "破衣一级 · 战斗 - 战败倒地",
  "Torn L1 · Talk - Explain Gesture": "破衣一级 · 讲话 - 讲解手势",
  "Torn L1 · Talk - Listen": "破衣一级 · 讲话 - 倾听",
  "Torn L1 · Talk - Call Out": "破衣一级 · 讲话 - 呼喊",
  "Torn L1 · Think - Arms Crossed": "破衣一级 · 思考 - 抱臂沉思",
  "Torn L1 · Think - Hand to Chin": "破衣一级 · 思考 - 扶颏思索",
  "Torn L1 · Think - Pace Pause": "破衣一级 · 思考 - 踱步停顿",
  "Torn L1 · Pose - Hero Stance": "破衣一级 · 造型 - 英姿站姿",
  "Torn L1 · Pose - Kneel": "破衣一级 · 造型 - 单膝跪姿",
  "Torn L1 · Pose - Look Back": "破衣一级 · 造型 - 回眸",
  "Torn L1 · Interact - Pick Up": "破衣一级 · 交互 - 拾取",
  "Torn L1 · Interact - Push Door": "破衣一级 · 交互 - 推门",
  "Torn L1 · Interact - Beckon": "破衣一级 · 交互 - 招手",
  "Torn L1 · Interact - Ring Bell": "破衣一级 · 交互 - 摇铃",
  "Torn L1 · Interact - Forge": "破衣一级 · 交互 - 锻造",
  "Torn L1 · Idle - Breathing": "破衣一级 · 待机动作 - 呼吸待机",
  "Torn L1 · Idle - Adjust Outfit": "破衣一级 · 待机动作 - 整理衣物",
  "Torn L1 · Idle - Look Around": "破衣一级 · 待机动作 - 环顾",
  "Torn L1 · Idle - Quick Spin": "破衣一级 · 待机动作 - 快速转圈",
  "Torn L1 · Idle - Tiptoe Lookout": "破衣一级 · 待机动作 - 踮脚眺远",
  "Torn L1 · Idle - Stretch": "破衣一级 · 待机动作 - 伸懒腰",
  "Torn L1 · Idle - Hands on Hips": "破衣一级 · 待机动作 - 叉腰环视",
  "Torn L1 · Idle - Hair Adjust": "破衣一级 · 待机动作 - 拨弄头发",
  "Torn L1 · Closeup - Face": "破衣一级 · 身体特写 - 面部特写",
  "Torn L1 · Closeup - Hands": "破衣一级 · 身体特写 - 手部特写",
  "Torn L1 · Closeup - Upper Body": "破衣一级 · 身体特写 - 上半身特写",
  "Torn L1 · Closeup - Feet": "破衣一级 · 身体特写 - 足部特写",
  "Torn L1 · Closeup - Waist": "破衣一级 · 身体特写 - 腰部特写",
  "Torn L1 · Closeup - Hips": "破衣一级 · 身体特写 - 臀部特写",
  "Torn L1 · Closeup - Chest": "破衣一级 · 身体特写 - 胸部特写",
  "Torn L1 · Closeup - Back of Head": "破衣一级 · 身体特写 - 后脑勺特写",
  "Torn L1 · Closeup - Yawn": "破衣一级 · 身体特写 - 打哈欠",
  "Torn L1 · Closeup - Hand Back": "破衣一级 · 身体特写 - 抬手看手背",
  "Torn L2 · Walk - Forward (S)": "破衣二级 · 行走 - 向前（南）",
  "Torn L2 · Walk - Right (E)": "破衣二级 · 行走 - 向右（东）",
  "Torn L2 · Walk - Backward (N)": "破衣二级 · 行走 - 向后（北）",
  "Torn L2 · Walk - Left (W)": "破衣二级 · 行走 - 向左（西）",
  "Torn L2 · Locomotion - Jump": "破衣二级 · 移动 - 跳跃",
  "Torn L2 · Locomotion - Crouch": "破衣二级 · 移动 - 蹲伏",
  "Torn L2 · Locomotion - Crawl": "破衣二级 · 移动 - 爬行",
  "Torn L2 · Locomotion - Dash": "破衣二级 · 移动 - 冲刺",
  "Torn L2 · Locomotion - Wall Cling": "破衣二级 · 移动 - 贴墙",
  "Torn L2 · Locomotion - Soak": "破衣二级 · 移动 - 淋雨",
  "Torn L2 · Combat - Sword Slash": "破衣二级 · 战斗 - 挥砍",
  "Torn L2 · Combat - Block Guard": "破衣二级 · 战斗 - 格挡",
  "Torn L2 · Combat - Hit Recoil": "破衣二级 · 战斗 - 受击后仰",
  "Torn L2 · Combat - Rising Slash": "破衣二级 · 战斗 - 上挑斩",
  "Torn L2 · Combat - Aerial Attack": "破衣二级 · 战斗 - 空中下劈",
  "Torn L2 · Combat - Sub Weapon": "破衣二级 · 战斗 - 副武器投掷",
  "Torn L2 · Combat - Grab Enemy": "破衣二级 · 战斗 - 擒拿",
  "Torn L2 · Combat - Defeat": "破衣二级 · 战斗 - 战败倒地",
  "Torn L2 · Talk - Explain Gesture": "破衣二级 · 讲话 - 讲解手势",
  "Torn L2 · Talk - Listen": "破衣二级 · 讲话 - 倾听",
  "Torn L2 · Talk - Call Out": "破衣二级 · 讲话 - 呼喊",
  "Torn L2 · Think - Arms Crossed": "破衣二级 · 思考 - 抱臂沉思",
  "Torn L2 · Think - Hand to Chin": "破衣二级 · 思考 - 扶颏思索",
  "Torn L2 · Think - Pace Pause": "破衣二级 · 思考 - 踱步停顿",
  "Torn L2 · Pose - Hero Stance": "破衣二级 · 造型 - 英姿站姿",
  "Torn L2 · Pose - Kneel": "破衣二级 · 造型 - 单膝跪姿",
  "Torn L2 · Pose - Look Back": "破衣二级 · 造型 - 回眸",
  "Torn L2 · Interact - Pick Up": "破衣二级 · 交互 - 拾取",
  "Torn L2 · Interact - Push Door": "破衣二级 · 交互 - 推门",
  "Torn L2 · Interact - Beckon": "破衣二级 · 交互 - 招手",
  "Torn L2 · Interact - Ring Bell": "破衣二级 · 交互 - 摇铃",
  "Torn L2 · Interact - Forge": "破衣二级 · 交互 - 锻造",
  "Torn L2 · Idle - Breathing": "破衣二级 · 待机动作 - 呼吸待机",
  "Torn L2 · Idle - Adjust Outfit": "破衣二级 · 待机动作 - 整理衣物",
  "Torn L2 · Idle - Look Around": "破衣二级 · 待机动作 - 环顾",
  "Torn L2 · Idle - Quick Spin": "破衣二级 · 待机动作 - 快速转圈",
  "Torn L2 · Idle - Tiptoe Lookout": "破衣二级 · 待机动作 - 踮脚眺远",
  "Torn L2 · Idle - Stretch": "破衣二级 · 待机动作 - 伸懒腰",
  "Torn L2 · Idle - Hands on Hips": "破衣二级 · 待机动作 - 叉腰环视",
  "Torn L2 · Idle - Hair Adjust": "破衣二级 · 待机动作 - 拨弄头发",
  "Torn L2 · Closeup - Face": "破衣二级 · 身体特写 - 面部特写",
  "Torn L2 · Closeup - Hands": "破衣二级 · 身体特写 - 手部特写",
  "Torn L2 · Closeup - Upper Body": "破衣二级 · 身体特写 - 上半身特写",
  "Torn L2 · Closeup - Feet": "破衣二级 · 身体特写 - 足部特写",
  "Torn L2 · Closeup - Waist": "破衣二级 · 身体特写 - 腰部特写",
  "Torn L2 · Closeup - Hips": "破衣二级 · 身体特写 - 臀部特写",
  "Torn L2 · Closeup - Chest": "破衣二级 · 身体特写 - 胸部特写",
  "Torn L2 · Closeup - Back of Head": "破衣二级 · 身体特写 - 后脑勺特写",
  "Torn L2 · Closeup - Yawn": "破衣二级 · 身体特写 - 打哈欠",
  "Torn L2 · Closeup - Hand Back": "破衣二级 · 身体特写 - 抬手看手背",
  "Torn L3 · Walk - Forward (S)": "破衣三级 · 行走 - 向前（南）",
  "Torn L3 · Walk - Right (E)": "破衣三级 · 行走 - 向右（东）",
  "Torn L3 · Walk - Backward (N)": "破衣三级 · 行走 - 向后（北）",
  "Torn L3 · Walk - Left (W)": "破衣三级 · 行走 - 向左（西）",
  "Torn L3 · Locomotion - Jump": "破衣三级 · 移动 - 跳跃",
  "Torn L3 · Locomotion - Crouch": "破衣三级 · 移动 - 蹲伏",
  "Torn L3 · Locomotion - Crawl": "破衣三级 · 移动 - 爬行",
  "Torn L3 · Locomotion - Dash": "破衣三级 · 移动 - 冲刺",
  "Torn L3 · Locomotion - Wall Cling": "破衣三级 · 移动 - 贴墙",
  "Torn L3 · Locomotion - Soak": "破衣三级 · 移动 - 淋雨",
  "Torn L3 · Combat - Sword Slash": "破衣三级 · 战斗 - 挥砍",
  "Torn L3 · Combat - Block Guard": "破衣三级 · 战斗 - 格挡",
  "Torn L3 · Combat - Hit Recoil": "破衣三级 · 战斗 - 受击后仰",
  "Torn L3 · Combat - Rising Slash": "破衣三级 · 战斗 - 上挑斩",
  "Torn L3 · Combat - Aerial Attack": "破衣三级 · 战斗 - 空中下劈",
  "Torn L3 · Combat - Sub Weapon": "破衣三级 · 战斗 - 副武器投掷",
  "Torn L3 · Combat - Grab Enemy": "破衣三级 · 战斗 - 擒拿",
  "Torn L3 · Combat - Defeat": "破衣三级 · 战斗 - 战败倒地",
  "Torn L3 · Talk - Explain Gesture": "破衣三级 · 讲话 - 讲解手势",
  "Torn L3 · Talk - Listen": "破衣三级 · 讲话 - 倾听",
  "Torn L3 · Talk - Call Out": "破衣三级 · 讲话 - 呼喊",
  "Torn L3 · Think - Arms Crossed": "破衣三级 · 思考 - 抱臂沉思",
  "Torn L3 · Think - Hand to Chin": "破衣三级 · 思考 - 扶颏思索",
  "Torn L3 · Think - Pace Pause": "破衣三级 · 思考 - 踱步停顿",
  "Torn L3 · Pose - Hero Stance": "破衣三级 · 造型 - 英姿站姿",
  "Torn L3 · Pose - Kneel": "破衣三级 · 造型 - 单膝跪姿",
  "Torn L3 · Pose - Look Back": "破衣三级 · 造型 - 回眸",
  "Torn L3 · Interact - Pick Up": "破衣三级 · 交互 - 拾取",
  "Torn L3 · Interact - Push Door": "破衣三级 · 交互 - 推门",
  "Torn L3 · Interact - Beckon": "破衣三级 · 交互 - 招手",
  "Torn L3 · Interact - Ring Bell": "破衣三级 · 交互 - 摇铃",
  "Torn L3 · Interact - Forge": "破衣三级 · 交互 - 锻造",
  "Torn L3 · Idle - Breathing": "破衣三级 · 待机动作 - 呼吸待机",
  "Torn L3 · Idle - Adjust Outfit": "破衣三级 · 待机动作 - 整理衣物",
  "Torn L3 · Idle - Look Around": "破衣三级 · 待机动作 - 环顾",
  "Torn L3 · Idle - Quick Spin": "破衣三级 · 待机动作 - 快速转圈",
  "Torn L3 · Idle - Tiptoe Lookout": "破衣三级 · 待机动作 - 踮脚眺远",
  "Torn L3 · Idle - Stretch": "破衣三级 · 待机动作 - 伸懒腰",
  "Torn L3 · Idle - Hands on Hips": "破衣三级 · 待机动作 - 叉腰环视",
  "Torn L3 · Idle - Hair Adjust": "破衣三级 · 待机动作 - 拨弄头发",
  "Torn L3 · Closeup - Face": "破衣三级 · 身体特写 - 面部特写",
  "Torn L3 · Closeup - Hands": "破衣三级 · 身体特写 - 手部特写",
  "Torn L3 · Closeup - Upper Body": "破衣三级 · 身体特写 - 上半身特写",
  "Torn L3 · Closeup - Feet": "破衣三级 · 身体特写 - 足部特写",
  "Torn L3 · Closeup - Waist": "破衣三级 · 身体特写 - 腰部特写",
  "Torn L3 · Closeup - Hips": "破衣三级 · 身体特写 - 臀部特写",
  "Torn L3 · Closeup - Chest": "破衣三级 · 身体特写 - 胸部特写",
  "Torn L3 · Closeup - Back of Head": "破衣三级 · 身体特写 - 后脑勺特写",
  "Torn L3 · Closeup - Yawn": "破衣三级 · 身体特写 - 打哈欠",
  "Torn L3 · Closeup - Hand Back": "破衣三级 · 身体特写 - 抬手看手背",
  "Switch · Normal→Torn L1 - Stand Switch": "状态切换 · 正常→一级 - 站立切换",
  "Switch · Normal→Torn L1 - Walk Switch": "状态切换 · 正常→一级 - 行走切换",
  "Switch · Normal→Torn L2 - Stand Switch": "状态切换 · 正常→二级 - 站立切换",
  "Switch · Normal→Torn L2 - Walk Switch": "状态切换 · 正常→二级 - 行走切换",
  "Switch · Normal→Torn L3 - Stand Switch": "状态切换 · 正常→三级 - 站立切换",
  "Switch · Normal→Torn L3 - Walk Switch": "状态切换 · 正常→三级 - 行走切换",
  "Switch · Torn L1→Torn L2 - Stand Switch": "状态切换 · 一级→二级 - 站立切换",
  "Switch · Torn L1→Torn L2 - Walk Switch": "状态切换 · 一级→二级 - 行走切换",
  "Switch · Torn L2→Torn L3 - Stand Switch": "状态切换 · 二级→三级 - 站立切换",
  "Switch · Torn L2→Torn L3 - Walk Switch": "状态切换 · 二级→三级 - 行走切换",
  "Switch · Torn L1→Torn L3 - Stand Switch": "状态切换 · 一级→三级 - 站立切换",
  "Switch · Torn L1→Torn L3 - Walk Switch": "状态切换 · 一级→三级 - 行走切换",
  "Intimacy · Uncle - Missionary": "亲密互动 · 大叔 - 传教士位",
  "Intimacy · Uncle - Doggy": "亲密互动 · 大叔 - 后入位",
  "Intimacy · Uncle - Cowgirl": "亲密互动 · 大叔 - 骑乘位",
  "Intimacy · Uncle - Reverse Cowgirl": "亲密互动 · 大叔 - 背向骑乘位",
  "Intimacy · Uncle - Standing": "亲密互动 · 大叔 - 站姿位",
  "Intimacy · Uncle - Spoon": "亲密互动 · 大叔 - 汤匙式",
  "Forced · Uncle - Pinned Wrists": "强制 · 大叔 - 过顶锁腕",
  "Forced · Uncle - Throat Press": "强制 · 大叔 - 锁喉压制",
  "Forced · Uncle - Wall Slam": "强制 · 大叔 - 壁面强占",
  "Forced · Uncle - Hair Pull": "强制 · 大叔 - 拽发后入",
  "Forced · Uncle - Spread Held": "强制 · 大叔 - 分腿固定",
  "Forced · Uncle - Overpowered": "强制 · 大叔 - 按倒制服",
  "Forced · Uncle - Bound Wrists": "强制 · 大叔 - 缚腕拘束",
  "Forced · Uncle - Forced Riding": "强制 · 大叔 - 强制骑乘",
  "Forced · Uncle - Standing Lift": "强制 · 大叔 - 托举强占",
  "Forced · Uncle - Face-Down Pin": "强制 · 大叔 - 俯卧压制",
  "Forced · Uncle - Ankles Held": "强制 · 大叔 - 抬腿深占",
  "Forced · Uncle - Muffled Pin": "强制 · 大叔 - 捂口压制",
  "Oral Forced · Uncle - Head-Held": "强制口交 · 大叔 - 按头深掏",
  "Oral Forced · Uncle - Deep Throat": "强制口交 · 大叔 - 捣喉到底",
  "Oral Forced · Uncle - Jaw Hold": "强制口交 · 大叔 - 捏颌舌推",
  "Oral Forced · Uncle - Hair Grip": "强制口交 · 大叔 - 揪发强含",
  "Oral Forced · Uncle - Gag Hold": "强制口交 · 大叔 - 抠喉干呕",
  "Oral Forced · Uncle - Nose Pinch": "强制口交 · 大叔 - 捏鼻闷掏",
  "Oral Consensual · Uncle - Lick": "主动口交 · 大叔 - 轻舔慢舐",
  "Oral Consensual · Uncle - Bobbing": "主动口交 · 大叔 - 深含吞吐",
  "Oral Consensual · Uncle - Deep Throat": "主动口交 · 大叔 - 深喉研磨",
  "Oral Consensual · Uncle - Hand Sync": "主动口交 · 大叔 - 手口同律",
  "Oral Consensual · Uncle - Tip Swirl": "主动口交 · 大叔 - 绕尖打圈",
  "Oral Consensual · Uncle - Tilted Deep": "主动口交 · 大叔 - 仰面深喉",
  "Intimacy · Tentacle - Coil Embrace": "亲密互动 · 触手 - 触手缠抱",
  "Intimacy · Tentacle - Lift Rock": "亲密互动 · 触手 - 托举摇动",
  "Intimacy · Tentacle - Cradle Grind": "亲密互动 · 触手 - 托承研磨",
  "Forced · Tentacle - Coil Pin": "强制 · 触手 - 缠卷锁肢",
  "Forced · Tentacle - Lift Hold": "强制 · 触手 - 悬举强占",
  "Forced · Tentacle - Waist Lock": "强制 · 触手 - 腰锁强入",
  "Forced · Tentacle - Ankle Spread": "强制 · 触手 - 抬踝深占",
  "Oral Forced · Tentacle - Head Enveloped": "强制口交 · 触手 - 缠头灌喉",
  "Oral Forced · Tentacle - Face Press": "强制口交 · 触手 - 压面深掏",
  "Oral Consensual · Tentacle - Tentacle Take": "主动口交 · 触手 - 含触深吞",
  "Oral Consensual · Tentacle - Coil Lick": "主动口交 · 触手 - 舔卷品尝",
  "Oral Consensual · Tentacle - Twin Swirl": "主动口交 · 触手 - 双触绕舔",
  "Intimacy · Slime - Body Press": "亲密互动 · 史莱姆 - 贴体挤压",
  "Intimacy · Slime - Warm Envelop": "亲密互动 · 史莱姆 - 温热裹抱",
  "Intimacy · Slime - Gel Cradle": "亲密互动 · 史莱姆 - 胶承研磨",
  "Forced · Slime - Full Envelop": "强制 · 史莱姆 - 全身吞没",
  "Forced · Slime - Face Envelop": "强制 · 史莱姆 - 裹头强占",
  "Forced · Slime - Suspend Lift": "强制 · 史莱姆 - 悬胶托举",
  "Forced · Slime - Squeeze Hold": "强制 · 史莱姆 - 胶束紧缚",
  "Oral Forced · Slime - Head Swallowed": "强制口交 · 史莱姆 - 吞头灌喉",
  "Oral Consensual · Slime - Gel Kiss": "主动口交 · 史莱姆 - 胶吻轻舔",
  "Intimacy · MonsterGirl - Missionary": "亲密互动 · 魔物娘 - 传教士位",
  "Intimacy · MonsterGirl - Doggy": "亲密互动 · 魔物娘 - 后入位",
  "Intimacy · MonsterGirl - Cowgirl": "亲密互动 · 魔物娘 - 骑乘位",
  "Intimacy · MonsterGirl - Standing": "亲密互动 · 魔物娘 - 站姿位",
  "Forced · MonsterGirl - Wall Slam": "强制 · 魔物娘 - 壁面强占",
  "Forced · MonsterGirl - Tail Pin": "强制 · 魔物娘 - 尾缚锁肢",
  "Forced · MonsterGirl - Face-Down Pin": "强制 · 魔物娘 - 俯卧压制",
  "Oral Forced · MonsterGirl - Head-Held": "强制口交 · 魔物娘 - 按头深掏",
  "Oral Forced · MonsterGirl - Jaw Hold": "强制口交 · 魔物娘 - 捏颌舌推",
  "Oral Consensual · MonsterGirl - Deep Take": "主动口交 · 魔物娘 - 深含到底",
  "Oral Consensual · MonsterGirl - Slow Bob": "主动口交 · 魔物娘 - 缓速吞吐",
  "Oral Consensual · MonsterGirl - Tip Work": "主动口交 · 魔物娘 - 绕尖舔弄",
  "Charm · Calm - Composed Idle": "魅了 · 平静 - 平静待机",
  "Charm · Calm - Steady Gaze": "魅了 · 平静 - 沉稳凝视",
  "Charm · Flustered - Blush Fidget": "魅了 · 慌乱 - 脸红局促",
  "Charm · Flustered - Dazed Glance": "魅了 · 慌乱 - 慌乱四顾",
  "Charm · Enthralled - Entranced Sway": "魅了 · 恍惚 - 恍惚摇曳",
  "Charm · Enthralled - Hollow Stare": "魅了 · 恍惚 - 失神直勾",
  "Form · Boy - Idle": "形态 · 男孩形态 - 待机动作",
  "Form · Boy - Stance": "形态 · 男孩形态 - 架势",
  "Form · Girl - Idle": "形态 · 女孩形态 - 待机动作",
  "Form · Girl - Stance": "形态 · 女孩形态 - 架势",
  "Mantle · Cloaked - Idle": "斗篷 · 斗篷披上 - 待机动作",
  "Mantle · Cloaked - Swirl Turn": "斗篷 · 斗篷披上 - 斗篷回转",
  "Mantle · Uncloaked - Idle": "斗篷 · 斗篷脱下 - 待机动作",
  "Mantle · Uncloaked - Wary Glance": "斗篷 · 斗篷脱下 - 警戒回望",
  "Switch · Boy→Girl - Stand Switch": "状态切换 · 男孩→女孩 - 站立切换",
  "Switch · Boy→Girl - Walk Switch": "状态切换 · 男孩→女孩 - 行走切换",
  "Switch · Girl→Boy - Stand Switch": "状态切换 · 女孩→男孩 - 站立切换",
  "Switch · Girl→Boy - Walk Switch": "状态切换 · 女孩→男孩 - 行走切换",
  "Switch · Cloaked→Uncloaked - Stand Switch": "状态切换 · 披上→脱下 - 站立切换",
  "Switch · Uncloaked→Cloaked - Stand Switch": "状态切换 · 脱下→披上 - 站立切换",
  "Captured · Tentacle - Coil Restraint": "被捕获 · 触手 - 触手束缚",
  "Captured · Slime - Gel Envelope": "被捕获 · 史莱姆 - 凝胶包裹",
  "Captured · MonsterGirl - Pin Hold": "被捕获 · 魔物娘 - 压制固定",
  "Captured · Uncle - Grab Hold": "被捕获 · 大叔 - 抓住固定",
  "Charm · Activation - Charm Ignition": "魅了 · 激活 - 魅惑点燃",
  "Charm · Activation - Capture Bloom": "魅了 · 激活 - 捕获绽放",
  "Downed · Tentacle - Collapse Restraint": "败北 · 触手 - 瘫软束缚",
  "Downed · Slime - Collapse Envelope": "败北 · 史莱姆 - 瘫软包裹",
  "Downed · MonsterGirl - Collapse Pin": "败北 · 魔物娘 - 瘫软压制",
  "Reverse · MonsterGirl - Sacchan Grab": "反捕获 · 魔物娘 - 魅魔奇袭",
  "Reverse · MonsterGirl - Grab Lift": "反捕获 · 魔物娘 - 奇袭抱起",
  "Feed · Slime - Gel Feed": "喂食 · 史莱姆 - 凝胶喂食",
  "Feed · MonsterGirl - Hand Feed": "喂食 · 魔物娘 - 手中喂食",
  "TimeStop · Tentacle - Frozen Coil": "时停 · 触手 - 时停触手",
  "TimeStop · MonsterGirl - Frozen Pin": "时停 · 魔物娘 - 时停压制",
  "TimeStop · Uncle - Frozen Grab": "时停 · 大叔 - 时停抓住",
  "Combo · Tentacle - Coil Grab to Restraint": "连携 · 触手 - 束缚连携",
  "Combo · MonsterGirl - Grab to Pin": "连携 · 魔物娘 - 压制连携",
  "Combo · Uncle - Grab to Slam": "连携 · 大叔 - 壁咚连携",
  "Solo · Self-pleasure - On Back": "独自 · 自慰 - 仰躺式",
  "Solo · Self-pleasure - On All Fours": "独自 · 自慰 - 跪趴式",
  "Solo · Self-pleasure - Straddling": "独自 · 自慰 - 跨坐式",
  "Solo · Self-pleasure - Reverse Straddle": "独自 · 自慰 - 背向跨坐式",
  "Solo · Self-pleasure - Standing": "独自 · 自慰 - 站姿位",
  "Solo · Self-pleasure - Side-Lying": "独自 · 自慰 - 侧躺式",
  "Solo · Self-pleasure - Seated": "独自 · 自慰 - 坐姿",
  "Solo · Self-pleasure - Hand Bobbing": "独自 · 自慰 - 手部抽送",
  "Solo · Self-pleasure - Hand Deep": "独自 · 自慰 - 手部深掏",
  "Solo · Self-pleasure - Hand Tip": "独自 · 自慰 - 指尖绕弄",
  "Appeal · Weakness - Swaying Stagger": "诱惑循环 · 弱点 - 摇晃欲倒",
  "Appeal · Weakness - Kneel Slump": "诱惑循环 · 弱点 - 跪姿瘫软",
  "Appeal · Weakness - Bend Over": "诱惑循环 · 弱点 - 弯腰撑膝",
  "Appeal · Weakness - Wall Slide": "诱惑循环 · 弱点 - 沿墙滑落",
  "Appeal · Weakness - Arched Shiver": "诱惑循环 · 弱点 - 反弓轻颤",
  "Appeal · Invitation - Slow Beckon": "诱惑循环 · 邀请 - 勾指慢招",
  "Appeal · Invitation - Open Arms": "诱惑循环 · 邀请 - 张臂相邀",
  "Appeal · Invitation - Hip Sway Invite": "诱惑循环 · 邀请 - 扭腰相招",
  "Appeal · Invitation - Hem Pull": "诱惑循环 · 邀请 - 提衣半褪",
  "Appeal · Invitation - Over-Shoulder": "诱惑循环 · 邀请 - 回眸一盼",
  "Camera Injection": "镜头注入",
  "Eye-Level": "平视",
  "Low-Angle": "仰视",
  "High-Angle": "俯视",
  "Custom (Use Prompt Box)": "自定义（使用提示词框）",
  "Framing Injection": "构图注入",
  "Auto (current)": "自动（沿用当前）",
  "Side Two-Shot": "侧面双人",
  "Back-Hold": "背后环抱",
  "Front Two-Shot": "正面双人",
  "Shot Size Injection": "景别注入",
  "Full-Body": "全身",
  "Medium": "中景",
  "Close-Up": "特写",
  "Lower-Body": "下半身",
};
const h3aT = (s) => (typeof s === "string" && Object.prototype.hasOwnProperty.call(H3A_I18N, s))
    ? H3A_I18N[s] : s;

const H3A_BUILD_MAP = {
    "平胸": "flat-chested", "贫乳": "flat-chested", "扁平": "flat-chested",
    "普通": "average build", "适中": "average build",
    "纤细": "slender", "瘦": "slender", "清瘦": "slender",
    "丰满": "full-busted", "饱满": "full-busted",
};
const h3aBodyDesc = (height, build, age) => {
    height = (height || "").trim();
    build = (build || "").trim();
    age = (age || "").trim();
    if (!build && !height && !age) return "";
    const segs = [];
    const am = age.match(/\d+/);
    if (am) segs.push(`${am[0]} years old`);
    else segs.push("an adult");
    if (build) segs.push(H3A_BUILD_MAP[build] || build);
    const m = height.match(/\d+/);
    if (m) segs.push(`about ${m[0]} cm tall`);
    return " <Subject 1> is " + segs.join(", ") + ".";
};

function injectStyles() {
    if (document.getElementById("h3anim-one-styles")) return;
    const style = document.createElement("style");
    style.id = "h3anim-one-styles";
    style.textContent = `
        .h3a-root {
            display: flex; flex-direction: column; gap: 6px; padding: 8px;
            background: #12151d; border: 1px solid #2b3242; border-radius: 8px;
            color: #e2e8f0; font-family: system-ui, -apple-system, sans-serif;
            font-size: 11px; box-sizing: border-box; width: 100%; user-select: none;
            overflow-y: auto; overflow-x: hidden;
        }
        .h3a-root::-webkit-scrollbar { width: 8px; }
        .h3a-root::-webkit-scrollbar-thumb { background: #394257; border-radius: 4px; }
        .h3a-root::-webkit-scrollbar-track { background: transparent; }
        .h3a-tabs {
            display: grid; grid-template-columns: repeat(5, 1fr); gap: 3px;
            background: #0b0d12; padding: 3px; border-radius: 6px; border: 1px solid #232836;
        }
        .h3a-tab {
            background: transparent; color: #94a3b8; border: none; border-radius: 4px;
            padding: 5px 4px; font-size: 11px; font-weight: 600; cursor: pointer;
        }
        .h3a-tab.active { background: #263147; color: #f8fafc; }
        .h3a-panel { display: none; flex-direction: column; gap: 6px; }
        .h3a-panel.active { display: flex; }
        .h3a-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .h3a-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
        .h3a-grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
        .h3a-field { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
        .h3a-lbl { font-size: 10px; color: #94a3b8; display: flex; justify-content: space-between; }
        .h3a-inp, .h3a-sel, .h3a-txt {
            background: #0b0d13; color: #f1f5f9; border: 1px solid #32394b;
            border-radius: 4px; padding: 4px 6px; font-size: 11px; width: 100%;
            box-sizing: border-box; font-family: inherit;
        }
        .h3a-txt { resize: vertical; min-height: 98px; line-height: 1.35; }
        .h3a-details {
            background: #0e1118; border: 1px solid #232938; border-radius: 5px; padding: 4px 7px;
        }
        .h3a-details > summary {
            cursor: pointer; font-weight: 600; color: #cbd5e1; padding: 2px 0;
            list-style: none; display: flex; align-items: center; gap: 5px;
        }
        .h3a-details > summary::before { content: "▸"; font-size: 10px; color: #64748b; }
        .h3a-details[open] > summary::before { content: "▾"; }
        .h3a-details-body { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
        .h3a-btn {
            background: #232938; color: #eef2f7; border: 1px solid #394257;
            border-radius: 4px; padding: 4px 8px; font-size: 11px; cursor: pointer; line-height: 1.25;
        }
        .h3a-btn:hover { background: #2d3548; }
        .h3a-btn.primary { background: #244a7c; border-color: #3b6fb6; font-weight: 600; }
        .h3a-btn.green { background: #1e4d36; border-color: #2f7a55; font-weight: 600; }
        .h3a-btn.amber { background: #4a3518; border-color: #7c5826; }
        .h3a-btn.danger { background: #4b2226; border-color: #7b353c; }
        .h3a-footer {
            display: flex; justify-content: space-between; align-items: center; gap: 6px;
            padding-top: 5px; border-top: 1px solid #232836;
        }
        .h3a-strip {
            display: flex; gap: 4px; overflow-x: auto; padding: 4px;
            background: #0a0c11; border-radius: 4px; border: 1px solid #232836;
        }
        .h3a-hist-list {
            display: flex; flex-direction: column; gap: 5px; max-height: 410px; overflow-y: auto;
            padding: 4px; background: #0a0c11; border-radius: 5px; border: 1px solid #232836;
        }
        .h3a-hist-card {
            display: flex; gap: 8px; align-items: center; padding: 5px;
            background: #141925; border: 1px solid #2b3449; border-radius: 5px;
        }
        .h3a-hist-grid {
            display: grid; grid-template-columns: repeat(auto-fill, minmax(138px, 1fr));
            gap: 8px; max-height: 410px; overflow-y: auto; overflow-x: hidden;
            padding: 6px; background: #0a0c11; border-radius: 5px; border: 1px solid #232836;
            align-content: start;
        }
        .h3a-hist-grid::-webkit-scrollbar { width: 8px; }
        .h3a-hist-grid::-webkit-scrollbar-thumb { background: #394257; border-radius: 4px; }
        .h3a-hist-cell {
            flex-direction: column; align-items: stretch; gap: 5px; padding: 6px;
        }
        .h3a-range { width: 100%; accent-color: #60a5fa; cursor: pointer; }
        .h3a-confirm {
            display: flex; align-items: center; gap: 8px; padding: 7px 10px; margin-top: 6px;
            background: #1c1520; border: 1px solid #7f1d1d; border-radius: 6px;
            color: #fecaca; font-size: 11px; line-height: 1.45;
        }
        .h3a-confirm > span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
        .h3a-confirm .h3a-btn { flex: 0 0 auto; }
        .h3a-empty {
            display: flex; flex-direction: column; align-items: center; gap: 3px;
            padding: 16px 12px; text-align: center;
        }
        .h3a-empty-t { color: #94a3b8; font-size: 11px; font-weight: 600; }
        .h3a-empty-h { color: #64748b; font-size: 10px; line-height: 1.55; max-width: 48ch; }
        .h3a-empty-loading { animation: h3a-pulse 1.2s ease-in-out infinite; }
        @keyframes h3a-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
    `;
    document.head.appendChild(style);
}

function buildViewerUrl(fileInfo, bust = 0) {
    const params = new URLSearchParams({
        filename: fileInfo.filename,
        subfolder: fileInfo.subfolder || "",
        type: fileInfo.type || "temp",
    });
    if (bust) params.set("t", String(bust));
    return api.apiURL(`/view?${params.toString()}`);
}

function pickMatch(items, keywords, fallback = "") {
    if (!Array.isArray(items) || !items.length) return fallback;
    for (const kw of keywords) {
        const hit = items.find((it) => it.toLowerCase().includes(kw));
        if (hit) return hit;
    }
    return items[0];
}

const ONE_NODES = new Map();
let OPTIONS_CACHE = null;

async function fetchOptions(force = false) {
    if (OPTIONS_CACHE && !force) return OPTIONS_CACHE;
    try {
        const r = await api.fetchApi("/h3anim/options");
        const data = await r.json();
        if (data.ok) OPTIONS_CACHE = data;
    } catch (e) {
        console.warn("[H3Anim] Failed to fetch options:", e);
    }
    return OPTIONS_CACHE || {
        unets: [], clips: [], vaes: [], loras: ["none"],
        bg_models: ["none (use bg_mode keyer)"], styles: {}, backdrops: {}, animations: {}, loop_rule_text: "",
    };
}

api.addEventListener("executed", (event) => {
    const detail = event?.detail;
    if (!detail) return;
    const nodeId = String(detail.node ?? detail.display_node ?? "");
    const info = detail.output?.h3anim_one?.[0];
    const fn = ONE_NODES.get(nodeId);
    if (fn && info) fn(info);
});
api.addEventListener("execution_error", () => QUEUE_FAIL_HOOKS.forEach((fn) => fn()));
const QUEUE_FAIL_HOOKS = new Set();

app.registerExtension({
    name: "H3Anim.OneNodeStudio",
    async nodeCreated(node) {
        if (node.comfyClass !== "H3AnimOneNode") return;
        injectStyles();

        const cfgWidget = node.widgets?.find((w) => w.name === "config_json");
        if (cfgWidget) {
            cfgWidget.type = "hidden";
            cfgWidget.computeSize = () => [0, -4];
        }

        let saved = {};
        try {
            saved = JSON.parse(cfgWidget?.value || "{}");
        } catch {
            saved = {};
        }

        const cfg = {
            asset_name: saved.asset_name || "clara",
            action_tag: saved.action_tag || "walk_right",
            name_style: saved.name_style || "words",
            export_root: saved.export_root || "H3Anim",
            loop_video: saved.loop_video || "on",
            sheet_format: saved.sheet_format || "webp",
            sheet_quality: Number(saved.sheet_quality ?? 80),
            sheet_prefix: saved.sheet_prefix || "H3Anim/sheet",
            unet_name: saved.unet_name || "",
            clip_name: saved.clip_name || "",
            video_vae_name: saved.video_vae_name || "",
            lora_name: saved.lora_name || "none",
            lora_strength: Number(saved.lora_strength ?? 1.0),
            mode: saved.mode || "Reference to Video (Ref2VA)",
            prompt_preset: saved.prompt_preset || "Walk - Right (E)",
            recent_presets: Array.isArray(saved.recent_presets) ? saved.recent_presets.slice(0, 5) : [],
            // 列表自定义顺序与星标：两个下拉各自保存顺序数组、星标集合、仅★过滤开关
            state_order: Array.isArray(saved.state_order) ? saved.state_order : [],
            state_stars: Array.isArray(saved.state_stars) ? saved.state_stars : [],
            state_star_only: Boolean(saved.state_star_only),
            state_hidden: Array.isArray(saved.state_hidden) ? saved.state_hidden : [],
            preset_order: Array.isArray(saved.preset_order) ? saved.preset_order : [],
            preset_stars: Array.isArray(saved.preset_stars) ? saved.preset_stars : [],
            preset_star_only: Boolean(saved.preset_star_only),
            preset_hidden: Array.isArray(saved.preset_hidden) ? saved.preset_hidden : [],
            style_preset: saved.style_preset || "Realistic Pixel Art (Daggerfall 2.5D)",
            backdrop_preset: saved.backdrop_preset || "Neutral Gray (#808080)",
            camera_preset: saved.camera_preset || "Eye-Level",
            loop_lock: saved.loop_lock !== false,
            hard_loop_fl2va: saved.hard_loop_fl2va !== false,
            reroll_damage: saved.reroll_damage !== false,
            char_height: saved.char_height || "",
            char_build: saved.char_build || "",
            char_age: saved.char_age || "",
            prompt: saved.prompt || "",
            width: Number(saved.width ?? 768),
            height: Number(saved.height ?? 768),
            duration_sec: Number(saved.duration_sec ?? 2.0),
            exact_frames_override: Number(saved.exact_frames_override ?? 0),
            steps: Number(saved.steps ?? 8),
            sampler_name: saved.sampler_name || "res_multistep",
            scheduler: saved.scheduler || "simple",
            sparse_attention: saved.sparse_attention || "sla",
            turbo_recipe: saved.turbo_recipe || "manual",
            game_coexist: Boolean(saved.game_coexist),
            preview_height: Number(saved.preview_height ?? 225),
            preview_height_last: Number(saved.preview_height_last ?? 225),
            sparse_keep_percent: Number(saved.sparse_keep_percent ?? 10.0),
            seed: Number(saved.seed ?? 123456),
            seed_locked: saved.seed_locked !== false,
            bg_removal_model: saved.bg_removal_model || "",
            matte_at_gen: saved.matte_at_gen !== false,
            bg_mode: saved.bg_mode || "auto_border",
            custom_hex: saved.custom_hex || "#808080",
            key_tolerance: Number(saved.key_tolerance ?? 0.14),
            edge_softness: Number(saved.edge_softness ?? 0.06),
            spill_suppression: Number(saved.spill_suppression ?? 0.65),
            protect_interior: saved.protect_interior !== false,
            alpha_erode_px: Number(saved.alpha_erode_px ?? 0),
            sequence: Array.isArray(saved.sequence) ? saved.sequence : [],
            batch_queue: Array.isArray(saved.batch_queue) ? saved.batch_queue : [],
            fps: Number(saved.fps ?? 12),
            seam_blend_frames: ("seam_v2" in saved) ? Number(saved.seam_blend_frames ?? 4) : 4,
            seam_v2: true,   // 自适应循环缝合（v2）：旧值来自近乎无效的 v1，一次性迁移到 4f
            auto_loop_window: saved.auto_loop_window !== false,   // 缝合开启时导出自动选窗
            stabilize_mode: saved.stabilize_mode || "foot_baseline_center",
            target_char_height: Number(saved.target_char_height ?? 0),
            cell_padding_px: Number(saved.cell_padding_px ?? 16),
            output_cell_size: Number(saved.output_cell_size ?? 0),
            columns: Number(saved.columns ?? 0),
            only_sheet_and_json: saved.only_sheet_and_json !== false,
            overwrite_export: saved.overwrite_export !== false,
            update_manifest: saved.update_manifest !== false,
            loop_anim: saved.loop_anim !== false,
            save_png_sequence: Boolean(saved.save_png_sequence ?? false),
            save_sprite_sheet: saved.save_sprite_sheet !== false,
            save_atlas_json: saved.save_atlas_json !== false,
        };

        // 列表偏好兜底：widget/工作流值丢失时（刷新、未保存）从 localStorage 恢复
        const H3A_PREFS_KEY = "h3a_one_prefs_v1";
        const PREF_KEYS = [
            "preset_hidden", "preset_stars", "preset_order", "preset_star_only",
            "state_hidden", "state_stars", "state_order", "state_star_only",
            "recent_presets",
        ];
        try {
            const ls = JSON.parse(localStorage.getItem(H3A_PREFS_KEY) || "null");
            if (ls) {
                PREF_KEYS.forEach((k) => {
                    const cur = cfg[k];
                    const empty = Array.isArray(cur) ? cur.length === 0 : !cur;
                    if (empty && ls[k] !== undefined) cfg[k] = ls[k];
                });
            }
        } catch { /* ignore */ }
        const savePrefsLS = () => {
            try {
                const out = {};
                PREF_KEYS.forEach((k) => { out[k] = cfg[k]; });
                localStorage.setItem(H3A_PREFS_KEY, JSON.stringify(out));
            } catch { /* ignore */ }
        };

        const studio = {
            nodeId: String(node.id),
            images: [],
            thumbScale: 1.0,
            playing: true,
            playMode: "selected",
            bgView: "checker",
            onionSkin: false,
            showGuides: true,
            cursor: 0,
            lastClickedRaw: 0,
            activeSeqPos: 0,
            rafId: null,
            lastTick: 0,
            seamCanvas: document.createElement("canvas"),
            batchItems: [],
            previewHeight: Math.max(120, Math.min(640, Number(cfg.preview_height ?? 225) || 225)),
        };
        studio.seamCanvas.width = 48;
        studio.seamCanvas.height = 48;

        // 循环缝合预览：与后端 _apply_seam_blend 同一套自适应算法
        // （首尾帧差 vs 相邻帧运动中位数 → alpha_final），在 64×64 缩略图上估算并缓存
        const computeSeamAlpha = (list) => {
            try {
                const S = 64;
                const px = (idx) => {
                    const im = studio.images[idx];
                    if (!im || !im.complete || !im.naturalWidth) return null;
                    const c = document.createElement("canvas");
                    c.width = S; c.height = S;
                    const g = c.getContext("2d", { willReadFrequently: true });
                    g.drawImage(im, 0, 0, S, S);
                    return g.getImageData(0, 0, S, S).data;
                };
                const mae = (a, b) => {
                    let s = 0, n = 0;
                    for (let i = 0; i < a.length; i += 4) {
                        s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
                        n += 3;
                    }
                    return s / n;
                };
                const frames = list.map((x) => px(x.idx));
                if (frames.some((f) => !f)) return 0;
                const origErr = mae(frames[frames.length - 1], frames[0]);
                if (origErr < 1e-6) return 0;
                const steps = [];
                for (let i = 1; i < frames.length; i++) steps.push(mae(frames[i], frames[i - 1]));
                steps.sort((a, b) => a - b);
                const motion = steps[Math.floor(steps.length / 2)];
                if (motion <= 1e-6 || origErr <= motion * 1.5) return 0;
                return Math.max(0, Math.min(0.98, 1 - motion / origErr));
            } catch { return 0; }
        };

        const syncConfig = () => {
            if (cfgWidget) {
                cfgWidget.value = JSON.stringify(cfg);
            }
            savePrefsLS();
        };

        // Guarantee persistent serialization across ComfyUI reloads
        const origSerialize = node.onSerialize;
        node.onSerialize = function (o) {
            if (origSerialize) origSerialize.apply(this, arguments);
            o.h3anim_saved_cfg = cfg;
        };

        const origConfigure = node.onConfigure;
        node.onConfigure = function (o) {
            if (origConfigure) origConfigure.apply(this, arguments);
            if (o.h3anim_saved_cfg) {
                const incoming = Object.assign({}, o.h3anim_saved_cfg);
                // 工作流里的空偏好不覆盖 localStorage 恢复出来的值（刷新/未保存场景）
                PREF_KEYS.forEach((k) => {
                    const incV = incoming[k];
                    const incEmpty = Array.isArray(incV) ? incV.length === 0 : !incV;
                    const curV = cfg[k];
                    const curHas = Array.isArray(curV) ? curV.length > 0 : Boolean(curV);
                    if (incEmpty && curHas) delete incoming[k];
                });
                Object.assign(cfg, incoming);
                refreshUIFromConfig();
            }
        };

        const el = (tag, cls, text) => {
            const e = document.createElement(tag);
            if (cls) e.className = cls;
            if (text !== undefined) e.textContent = h3aT(text);
            return e;
        };
        const stopKeys = (inp) => {
            ["keydown", "keyup", "keypress"].forEach((ev) => inp.addEventListener(ev, (e) => e.stopPropagation()));
            return inp;
        };
        const mkField = (labelText, inputEl, badgeEl = null) => {
            const f = el("div", "h3a-field");
            const l = el("div", "h3a-lbl");
            l.appendChild(el("span", "", labelText));
            if (badgeEl) l.appendChild(badgeEl);
            f.append(l, inputEl);
            return f;
        };
        // 统一空态：标题 + 下一步提示（替代散落的一行灰字）
        const emptyState = (title, hint) => {
            const d = el("div", "h3a-empty");
            d.appendChild(el("div", "h3a-empty-t", title));
            if (hint) d.appendChild(el("div", "h3a-empty-h", hint));
            return d;
        };
        const mkSelect = (items, current, onChange) => {
            const s = stopKeys(el("select", "h3a-sel"));
            const fill = (list, cur) => {
                s.innerHTML = "";
                (list || []).forEach((it) => {
                    const [val, lbl] = Array.isArray(it) ? it : [it, it];
                    const o = el("option", "", lbl);
                    o.value = val;
                    if (val === cur) o.selected = true;
                    s.appendChild(o);
                });
            };
            fill(items, current);
            s.onchange = () => { onChange(s.value); syncConfig(); };
            s._fill = fill;
            return s;
        };
        // 带排序 + 星标 + 删除（隐藏）的下拉：顺序/星标/隐藏 持久化在 cfg 的对应数组里
        const mkRankedSelect = ({ getList, getCurrent, onChange, orderArr, starsArr, starOnlyKey, hiddenArr, filterFn }) => {
            const wrap = el("div", "h3a-col");
            wrap.style.cssText = "flex:1;min-width:0;";
            const row = el("div", "h3a-row");
            row.style.cssText = "gap:3px;";
            const s = stopKeys(el("select", "h3a-sel"));
            s.style.flex = "1";
            const btnUp = el("button", "h3a-btn", "↑"); btnUp.type = "button";
            const btnDown = el("button", "h3a-btn", "↓"); btnDown.type = "button";
            const btnStar = el("button", "h3a-btn", "☆"); btnStar.type = "button";
            const btnStarOnly = el("button", "h3a-btn", "★仅"); btnStarOnly.type = "button";
            const btnDel = el("button", "h3a-btn danger", "✕"); btnDel.type = "button";
            const btnRestore = el("button", "h3a-btn", "↺"); btnRestore.type = "button";
            [btnUp, btnDown, btnStar, btnStarOnly, btnDel, btnRestore].forEach((b) => { b.style.cssText = "padding:3px 5px;font-size:10px;"; });
            btnUp.title = "上移当前项"; btnDown.title = "下移当前项";
            btnStar.title = "星标收藏当前项（选项显示 ★ 前缀）"; btnStarOnly.title = "仅显示星标项";
            btnDel.title = "从列表删除当前项（可点 ↺ 恢复）"; btnRestore.title = "恢复已隐藏项：点击=全部恢复（有确认），Shift+点击=只恢复最近一个";
            row.append(s, btnUp, btnDown, btnStar, btnStarOnly, btnDel, btnRestore);

            let displayed = []; // 当前显示顺序：[val, lbl]
            const orderedVals = (vals) => {
                const seen = new Set(vals);
                const head = orderArr.filter((v) => seen.has(v));       // 用户排过的顺序
                return [...head, ...vals.filter((v) => !head.includes(v))];
            };
            const refresh = () => {
                let raw = getList();                                    // [{val,lbl}]
                if (filterFn) raw = raw.filter((x) => filterFn(x.val, x.lbl));
                if (hiddenArr) raw = raw.filter((x) => !hiddenArr.includes(x.val));
                const vals = orderedVals(raw.map((x) => x.val));
                const labelOf = new Map(raw.map((x) => [x.val, x.lbl]));
                const starred = (v) => starsArr.includes(v);
                displayed = vals
                    .filter((v) => !cfg[starOnlyKey] || starred(v))
                    .map((v) => [v, (starred(v) ? "★ " : "") + h3aT(labelOf.get(v) ?? v)]);
                const cur = getCurrent();
                s.innerHTML = "";
                displayed.forEach(([val, lbl]) => {
                    const o = el("option", "", lbl);
                    o.value = val;
                    if (val === cur) o.selected = true;
                    s.appendChild(o);
                });
                if (!displayed.some(([v]) => v === cur) && displayed.length) {
                    s.value = displayed[0][0];
                }
                const effectiveCur = s.value || cur;
                btnStar.textContent = effectiveCur && starred(effectiveCur) ? "★" : "☆";
                btnStarOnly.classList.toggle("green", Boolean(cfg[starOnlyKey]));
                renderRestore();
            };
            const move = (dir) => {
                const cur = s.value;
                if (!cur) return;
                const base = getList().map((x) => x.val);
                const vals = orderedVals(base);
                const i = vals.indexOf(cur);
                const j = i + dir;
                if (i < 0 || j < 0 || j >= vals.length) return;
                [vals[i], vals[j]] = [vals[j], vals[i]];
                orderArr.length = 0;
                orderArr.push(...vals);
                syncConfig();
                refresh();
            };
            const toggleStar = () => {
                const cur = s.value;
                if (!cur) return;
                const i = starsArr.indexOf(cur);
                if (i >= 0) starsArr.splice(i, 1); else starsArr.push(cur);
                syncConfig();
                refresh();
            };
            btnUp.onclick = () => move(-1);
            btnDown.onclick = () => move(1);
            btnStar.onclick = toggleStar;
            btnStarOnly.onclick = () => { cfg[starOnlyKey] = !cfg[starOnlyKey]; syncConfig(); refresh(); };
            btnDel.onclick = () => {
                const cur = s.value;
                if (!cur || !hiddenArr) return;
                const wasCurrent = (getCurrent() === cur);
                if (!hiddenArr.includes(cur)) hiddenArr.push(cur);
                // 从星标里移除，避免"仅★"下残留
                const si = starsArr.indexOf(cur);
                if (si >= 0) starsArr.splice(si, 1);
                // 同时从生成队列里移除，避免"已删除的预设"还在队列里跑
                if (Array.isArray(cfg.batch_queue) && cfg.batch_queue.length) {
                    const before = cfg.batch_queue.length;
                    cfg.batch_queue = cfg.batch_queue.filter(
                        (it) => (it && typeof it === "object" ? it.preset : it) !== cur);
                    if (cfg.batch_queue.length !== before && typeof renderQueue === "function") renderQueue();
                }
                if (wasCurrent) {
                    // 先同步当前值，再重建列表：否则 getCurrent() 仍指向被删项，
                    // refresh 会把选中切到首项，但 cfg 没跟上，造成下拉与配置脱节
                    const raw = getList().map((x) => x.val).filter((v) => !hiddenArr.includes(v));
                    const next = raw[0] || "";
                    if (next) {
                        cfg.prompt_preset = next;
                        applyActionTagFromPreset(next);
                    }
                }
                refresh();
                if (wasCurrent && cfg.prompt_preset) onChange(cfg.prompt_preset);
                syncConfig();
                refresh();
            };
            const renderRestore = () => {
                const n = hiddenArr ? hiddenArr.length : 0;
                btnRestore.textContent = n ? `↺ ${n}` : "↺";
                btnRestore.style.opacity = n ? "" : 0.45;
            };
            btnRestore.onclick = async (e) => {
                if (!hiddenArr || !hiddenArr.length) return;
                if (e && e.shiftKey) {
                    // Shift+点击：只恢复最近隐藏的一个
                    hiddenArr.pop();
                    syncConfig();
                    refresh();
                    return;
                }
                if (!(await inlineConfirm(`恢复 ${hiddenArr.length} 个已隐藏预设到列表？`))) return;
                hiddenArr.length = 0;
                syncConfig();
                refresh();
            };
            s.onchange = () => { onChange(s.value); syncConfig(); refresh(); };
            s._fill = refresh;
            s._refresh = refresh;
            wrap.append(row);
            return { select: s, wrap, refresh };
        };
        const mkSlider = (min, max, step, val, onChange) => {
            const badge = el("span", "", String(val));
            const r = stopKeys(el("input", "h3a-range"));
            r.type = "range"; r.min = min; r.max = max; r.step = step; r.value = val;
            r.oninput = () => { badge.textContent = r.value; onChange(Number(r.value)); syncConfig(); };
            return { input: r, badge };
        };
        const mkChk = (lbl, key, onToggle) => {
            const w = el("label", "h3a-row"); w.style.cursor = "pointer";
            const c = el("input"); c.type = "checkbox"; c.checked = cfg[key];
            c.onchange = () => { cfg[key] = c.checked; if (onToggle) onToggle(c.checked); syncConfig(); };
            w.append(c, el("span", "", lbl));
            return { wrap: w, box: c };
        };

        const root = el("div", "h3a-root");
        const tabBar = el("div", "h3a-tabs");
        const panels = {};
        const tabBtns = {};
        const tabDefs = [
            ["gen", "⚡ Generate"],
            ["matte", "✂️ Matte"],
            ["studio", "🎞️ Studio"],
            ["export", "📦 Export"],
            ["history", "🕘 History"],
        ];

        const switchTab = (key) => {
            Object.keys(panels).forEach((k) => {
                panels[k].classList.toggle("active", k === key);
                tabBtns[k].classList.toggle("active", k === key);
            });
            if (key === "history") refreshHistoryList();
        };
        tabDefs.forEach(([k, label], idx) => {
            const b = el("button", `h3a-tab ${idx === 0 ? "active" : ""}`, label);
            b.type = "button";
            b.onclick = () => switchTab(k);
            tabBtns[k] = b;
            tabBar.appendChild(b);
            panels[k] = el("div", `h3a-panel ${idx === 0 ? "active" : ""}`);
        });
        root.appendChild(tabBar);

        // Persistent Identity Bar
        const idBar = el("div", "h3a-grid3");
        const inpAsset = stopKeys(el("input", "h3a-inp")); inpAsset.value = cfg.asset_name;
        const inpAction = stopKeys(el("input", "h3a-inp")); inpAction.value = cfg.action_tag;
        const updatePathPreview = () => {
            const a = (cfg.asset_name || "character").trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "_") || "character";
            const act = (cfg.action_tag || "anim").trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "_") || "anim";
            const animDef = OPTIONS_CACHE?.animations?.[cfg.prompt_preset] || {};
            const slug = (t) => String(t || "").trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
            const stSlug = slug(animDef.state);
            const catSlug = slug(animDef.category);
            const mid = (stSlug && catSlug && stSlug !== "custom") ? `${stSlug}/${catSlug}/` : "";
            if (expPathPreview) expPathPreview.textContent = `输出：${cfg.export_root}/${a}/${mid}${a}_${act}_sheet.png`;
        };
        const selNameStyle = mkSelect([["words", "Words (walk_forward_right)"], ["compass", "Compass (walk_se)"]], cfg.name_style, (v) => {
            cfg.name_style = v;
            applyActionTagFromPreset(cfg.prompt_preset);
            if (Array.isArray(cfg.batch_queue)) {
                cfg.batch_queue.forEach((it) => {
                    const animDef = OPTIONS_CACHE?.animations?.[it.preset] || {};
                    const words = animDef.tag_words || "";
                    const compass = animDef.tag_compass || "";
                    const stored = String(it.action_tag || "");
                    if (!stored || stored === words || stored === compass) {
                        it.action_tag = v === "compass" ? (compass || words) : (words || compass);
                    }
                });
                renderQueue();
            }
            updatePathPreview();
        });
        inpAsset.oninput = () => { cfg.asset_name = inpAsset.value; updatePathPreview(); syncConfig(); };
        inpAction.oninput = () => { cfg.action_tag = inpAction.value; updatePathPreview(); syncConfig(); };
        idBar.append(mkField("Asset Name", inpAsset), mkField("Action Tag", inpAction), mkField("Tag Format", selNameStyle));
        root.appendChild(idBar);

        // Character build / height — folded into the <Subject 1> description
        const bodyBar = el("div", "h3a-grid3");
        const inpHeight = stopKeys(el("input", "h3a-inp")); inpHeight.value = cfg.char_height; inpHeight.placeholder = "165";
        const inpBuild = stopKeys(el("input", "h3a-inp")); inpBuild.value = cfg.char_build; inpBuild.placeholder = "平胸 / flat-chested";
        const inpAge = stopKeys(el("input", "h3a-inp")); inpAge.value = cfg.char_age; inpAge.placeholder = "25";
        inpHeight.oninput = () => { cfg.char_height = inpHeight.value; compilePromptFromUI(); };
        inpBuild.oninput = () => { cfg.char_build = inpBuild.value; compilePromptFromUI(); };
        inpAge.oninput = () => { cfg.char_age = inpAge.value; compilePromptFromUI(); };
        bodyBar.append(mkField("Character Height", inpHeight), mkField("Character Build", inpBuild), mkField("Character Age", inpAge));
        root.appendChild(bodyBar);

        const applyActionTagFromPreset = (animName) => {
            const anim = OPTIONS_CACHE?.animations?.[animName];
            if (!anim) return;
            const slug = cfg.name_style === "compass" ? (anim.tag_compass || anim.tag_words) : (anim.tag_words || anim.tag_compass);
            if (slug) {
                cfg.action_tag = slug;
                inpAction.value = slug;
                updatePathPreview();
            }
        };

        // Single source of truth: every injectable axis comes from OPTIONS_CACHE.injections.
        // Adding an axis is a presets.json change; these helpers never name an axis.
        const selectionsFromCfg = (injections) => {
            const sel = {};
            (injections || []).forEach((spec) => {
                sel[spec.key] = cfg[spec.config_key || (spec.key + "_preset")] || spec.default;
            });
            return sel;
        };
        const resolveInjections = (injections, cache, selections) => {
            const out = {};
            (injections || []).forEach((spec) => {
                const src = cache[spec.source] || {};
                const choice = selections[spec.key];
                if (spec.fields) {
                    const obj = src[choice] || (spec.fallback_first ? (Object.values(src)[0] || {}) : {});
                    spec.fields.forEach((f) => {
                        out[f.placeholder] = (obj && f.field in obj) ? obj[f.field] : (f.fallback != null ? f.fallback : "");
                    });
                } else {
                    let val = src[choice];
                    if (!val) val = spec.fallback_first ? (Object.values(src)[0] || "") : (spec.fallback != null ? spec.fallback : "");
                    out[spec.placeholder] = val;
                }
            });
            return out;
        };

        let manualPrompt = false; // 用户手改提示词后为 true，阻止自动编译静默覆盖
        const compilePromptFromUI = (force = false) => {
            if (manualPrompt && !force) return;
            if (force && manualPrompt) {
                manualPrompt = false;
                if (typeof promptManualTag !== "undefined" && promptManualTag) promptManualTag.textContent = "";
                if (typeof btnRecompile !== "undefined" && btnRecompile) btnRecompile.style.display = "none";
            }
            if (!OPTIONS_CACHE) return;
            const anim = OPTIONS_CACHE.animations?.[cfg.prompt_preset];
            if (!anim || !anim.template) return;
            const loopRule = (cfg.loop_lock && anim.cyclic) ? (OPTIONS_CACHE.loop_rule_text || "") : "";
            const dmgList = OPTIONS_CACHE.damage_variants?.[anim.state] || [];
            const dmg = dmgList.length ? dmgList[Math.floor(Math.random() * dmgList.length)] : "";
            const bodyDesc = h3aBodyDesc(cfg.char_height, cfg.char_build, cfg.char_age);
            const retentionKeep = bodyDesc
                ? "face, hairstyle or headgear and build stay consistent; height and age follow the stated figures"
                : "face, hairstyle or headgear and proportions stay consistent";
            const partnerMap = OPTIONS_CACHE.partners || {};
            const partner = partnerMap[anim.category] || partnerMap["Uncle"] || {};
            const injections = resolveInjections(OPTIONS_CACHE.injections, OPTIONS_CACHE, selectionsFromCfg(OPTIONS_CACHE.injections));
            // partner_desc may inject {STYLE_MATCH}; {STYLE_MATCH} may inject pronoun/poss — keep that order.
            let compiled = anim.template
                .replaceAll("{PARTNER_DESC}", partner.desc || "")
                .replaceAll("{PARTNER_RETENTION}", partner.retention || "");
            Object.entries(injections).forEach(([ph, val]) => { compiled = compiled.replaceAll(ph, val); });
            compiled = compiled
                .replaceAll("{PARTNER_PRONOUN}", partner.pronoun || "he")
                .replaceAll("{PARTNER_POSS}", partner.poss || "his")
                .replaceAll("{LOOP_RULE}", loopRule)
                .replaceAll("{DAMAGE}", dmg)
                .replaceAll("{BODY_DESC}", bodyDesc)
                .replaceAll("{RETENTION_KEEP}", retentionKeep)
                .replace(/  +/g, " ")
                .trim();
            cfg.prompt = compiled;
            txtPrompt.value = compiled;
            if (typeof anim.duration_sec === "number") {
                cfg.duration_sec = anim.duration_sec;
                inpDur.value = anim.duration_sec;
            }
            syncConfig();
        };

        // ================= TAB 1: GENERATE =================
        const pGen = panels.gen;
        const presetRow = el("div", "h3a-grid2");
        let stateGroups = new Map();
        let animationGroups = new Map();
        const presetLabel = (key) => String(key).split(" - ").pop();
        let presetSearchKw = "";
        // 状态下拉：↑↓ 排序 + ☆星标（顺序/星标/仅★ 持久化）
        const stateRanked = mkRankedSelect({
            getList: () => [...stateGroups.keys()].map((v) => ({ val: v, lbl: h3aT(v) })),
            getCurrent: () => cfg.prompt_preset ? (OPTIONS_CACHE?.animations?.[cfg.prompt_preset]?.state || "") : "",
            orderArr: cfg.state_order,
            starsArr: cfg.state_stars,
            starOnlyKey: "state_star_only",
            hiddenArr: cfg.state_hidden,
            onChange: (state) => {
                const prevCat = selCategory.value;
                const prevAction = String(cfg.prompt_preset || "").split(" - ").pop();
                animationGroups = stateGroups.get(state) || new Map();
                const cats = [...animationGroups.keys()];
                const cat = cats.includes(prevCat) ? prevCat : (cats[0] || "");
                selCategory._fill(cats, cat);
                const presets = (animationGroups.get(cat) || []).filter((k) => !(cfg.preset_hidden || []).includes(k));
                const keep = presets.find((key) => presetLabel(key) === prevAction);
                const pick = keep || presets[0];
                presetSearchKw = "";
                inpPresetSearch.value = "";
                currentPresetList = presets.slice();
                presetRanked.refresh();
                if (pick) {
                    cfg.prompt_preset = pick;
                    applyActionTagFromPreset(pick);
                    presetRanked.refresh();
                    compilePromptFromUI(true);
                }
            },
        });
        const selState = stateRanked.select;
        const selCategory = mkSelect([], "", (category) => {
            const presets = (animationGroups.get(category) || []).filter((k) => !(cfg.preset_hidden || []).includes(k));
            presetSearchKw = "";
            inpPresetSearch.value = "";
            currentPresetList = presets.slice();
            presetRanked.refresh();
            if (presets.length) {
                cfg.prompt_preset = presets[0];
                applyActionTagFromPreset(cfg.prompt_preset);
                presetRanked.refresh();
                compilePromptFromUI(true);
            }
        });
        // 预设下拉：↑↓ 排序 + ☆星标 + 搜索（顺序/星标/仅★ 持久化）
        let currentPresetList = [];
        const setPresetList = (list, cur) => {
            currentPresetList = Array.isArray(list) ? list.slice() : [];
            if (cur) cfg.prompt_preset = cur;
            stateRanked.refresh();
            presetRanked.refresh();
        };
        const presetRanked = mkRankedSelect({
            getList: () => currentPresetList.map((key) => ({ val: key, lbl: presetLabel(key) })),
            getCurrent: () => cfg.prompt_preset,
            orderArr: cfg.preset_order,
            starsArr: cfg.preset_stars,
            starOnlyKey: "preset_star_only",
            hiddenArr: cfg.preset_hidden,
            filterFn: (val, lbl) => {
                if (!presetSearchKw) return true;
                const kw = presetSearchKw.toLowerCase();
                return lbl.toLowerCase().includes(kw) || h3aT(lbl).includes(kw) || val.toLowerCase().includes(kw);
            },
            onChange: (v) => {
                cfg.prompt_preset = v;
                pushRecentPreset(v);
                applyActionTagFromPreset(v);
                compilePromptFromUI(true);
            },
        });
        const selPreset = presetRanked.select;
        const btnReloadJSON = el("button", "h3a-btn", "🔄 Reload JSON"); btnReloadJSON.type = "button"; btnReloadJSON.title = "从磁盘重新加载 presets.json";
        const presetControls = el("div", "h3a-row");
        presetControls.append(presetRanked.wrap, btnReloadJSON);

        const inpPresetSearch = stopKeys(el("input", "h3a-inp"));
        inpPresetSearch.placeholder = "搜索预设（中文名 / 英文名）";
        inpPresetSearch.title = "按名称过滤当前分类下的预设，不影响生成配置";
        inpPresetSearch.oninput = () => {
            presetSearchKw = inpPresetSearch.value.trim();
            presetRanked.refresh();
        };
        const recentWrap = el("div", "h3a-row");
        const recentLbl = el("span", "h3a-lbl", "最近使用：");
        recentWrap.append(recentLbl);
        const renderRecent = () => {
            recentWrap.querySelectorAll("button").forEach((b) => b.remove());
            const recents = (cfg.recent_presets || []).filter((k) => OPTIONS_CACHE?.animations?.[k] && !(cfg.preset_hidden || []).includes(k));
            if (!recents.length) { recentWrap.appendChild(el("span", "h3a-lbl", "（无）")); return; }
            recents.forEach((key) => {
                const b = el("button", "h3a-btn", presetLabel(key));
                b.type = "button";
                b.title = key;
                b.style.cssText = "padding:2px 5px;font-size:10px;";
                b.onclick = () => {
                    const st = OPTIONS_CACHE.animations[key].state;
                    const cat2 = OPTIONS_CACHE.animations[key].category;
                    cfg.prompt_preset = key;
                    if (stateGroups.has(st)) {
                        selState.value = st;
                        animationGroups = stateGroups.get(st);
                        selCategory._fill([...animationGroups.keys()], cat2);
                    }
                    setPresetList(animationGroups.get(cat2) || [], key);
                    inpPresetSearch.value = "";
                    pushRecentPreset(key);
                    applyActionTagFromPreset(key);
                    compilePromptFromUI();
                };
                recentWrap.appendChild(b);
            });
        };
        const pushRecentPreset = (key) => {
            if (!key) return;
            const list = (cfg.recent_presets || []).filter((k) => k !== key);
            list.unshift(key);
            cfg.recent_presets = list.slice(0, 5);
            renderRecent();
            syncConfig();
        };
        renderRecent();
        presetRow.append(
            mkField("State", stateRanked.wrap),
            mkField("Category", selCategory),
        );
        const presetRow2 = el("div", "h3a-row");
        presetRow2.append(mkField("Animation Preset", presetControls));
        const presetRow3 = el("div", "h3a-col");
        presetRow3.append(inpPresetSearch, recentWrap);

        const queueWrap = el("div", "h3a-col");
        const queueHead = el("div", "h3a-row");
        const queueLbl = el("div", "h3a-lbl", "标签组队列");
        queueLbl.style.flex = "1";
        const btnQueueAdd = el("button", "h3a-btn", "＋ 加入标签组");
        btnQueueAdd.type = "button";
        btnQueueAdd.title = "把当前选中的预设加入队列";
        const btnQueueAddAll = el("button", "h3a-btn", "＋ 全类入队");
        btnQueueAddAll.type = "button";
        btnQueueAddAll.title = "把当前二阶分类下的全部预设一次性加入队列（已在队列中的自动跳过）";
        const btnQueueClear = el("button", "h3a-btn danger", "清空队列");
        btnQueueClear.type = "button";
        queueHead.append(queueLbl, btnQueueAdd, btnQueueAddAll, btnQueueClear);
        const queueList = el("div", "h3a-col");
        const queueHint = el("div", "h3a-lbl", "按顺序逐个生成；为空时只生成当前选择 · 全队共用当前注入配置，可拖拽排序");
        queueHint.style.cssText = "line-height:1.35;color:#64748b;";
        queueWrap.append(queueHead, queueList, queueHint);

        const queueStatus = new Map(); // 队列项对象 -> pending|running|done|failed（运行时状态，不写入配置）
        const statusBadge = (st) => {
            const colors = { pending: "#64748b", running: "#60a5fa", done: "#4ade80", failed: "#f87171" };
            const texts = { pending: "待生成", running: "生成中", done: "完成", failed: "失败" };
            const b = el("span", "", texts[st] || texts.pending);
            b.style.cssText = `font-size:9px;color:${colors[st] || colors.pending};white-space:nowrap;`;
            return b;
        };
        const renderQueue = () => {
            queueList.innerHTML = "";
            const q = Array.isArray(cfg.batch_queue) ? cfg.batch_queue : [];
            if (!q.length) {
                queueList.appendChild(emptyState("队列为空", "用「＋ 加入标签组」或「＋ 全类入队」把预设加入批量队列，再点 ▶ Generate"));
                return;
            }
            q.forEach((item, i) => {
                const row = el("div", "h3a-row");
                row.style.cssText = "align-items:center;gap:4px;padding:2px 0;cursor:grab;";
                row.draggable = true;
                row.ondragstart = (e) => { e.dataTransfer.setData("text/plain", String(i)); e.dataTransfer.effectAllowed = "move"; };
                row.ondragover = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; };
                row.ondrop = (e) => {
                    e.preventDefault();
                    const from = Number(e.dataTransfer.getData("text/plain"));
                    if (!Number.isInteger(from) || from === i) return;
                    q.splice(i, 0, q.splice(from, 1)[0]);
                    syncConfig(); renderQueue();
                };
                const idx = el("span", "h3a-lbl", String(i + 1).padStart(2, "0"));
                idx.style.cssText = "width:18px;color:#64748b;";
                const name = el("span", "", (item && typeof item === "object" ? item.preset : item) || "");
                name.style.cssText = "flex:1;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
                const up = el("button", "h3a-btn", "↑");
                const down = el("button", "h3a-btn", "↓");
                const del = el("button", "h3a-btn danger", "✕");
                [up, down, del].forEach((b) => { b.type = "button"; b.style.padding = "0 4px"; });
                up.title = "上移"; down.title = "下移"; del.title = "从队列移除";
                up.onclick = () => { if (i > 0) { q.splice(i - 1, 0, q.splice(i, 1)[0]); syncConfig(); renderQueue(); } };
                down.onclick = () => { if (i < q.length - 1) { q.splice(i + 1, 0, q.splice(i, 1)[0]); syncConfig(); renderQueue(); } };
                del.onclick = () => { q.splice(i, 1); queueStatus.delete(item); syncConfig(); renderQueue(); };
                row.append(idx, name, statusBadge(queueStatus.get(item)), up, down, del);
                queueList.appendChild(row);
            });
        };
        btnQueueAdd.onclick = () => {
            const preset = cfg.prompt_preset;
            if (!preset) return;
            const animDef = OPTIONS_CACHE?.animations?.[preset] || {};
            const tag = (cfg.name_style === "compass" ? (animDef.tag_compass || animDef.tag_words) : (animDef.tag_words || animDef.tag_compass)) || "";
            if (!Array.isArray(cfg.batch_queue)) cfg.batch_queue = [];
            cfg.batch_queue.push({ preset, action_tag: tag });
            syncConfig();
            renderQueue();
        };
        btnQueueAddAll.onclick = () => {
            const category = selCategory.value;
            if (!category) return;
            const hidden = cfg.preset_hidden || [];
            const presets = (animationGroups.get(category) || []).filter((k) => !hidden.includes(k));
            if (!presets.length) {
                statusTxt.textContent = `「${h3aT(category)}」分类的预设都已隐藏`;
                return;
            }
            if (!Array.isArray(cfg.batch_queue)) cfg.batch_queue = [];
            const q = cfg.batch_queue;
            let added = 0;
            presets.forEach((preset) => {
                const dup = q.some((it) => (it && typeof it === "object" ? it.preset : it) === preset);
                if (dup) return;
                const animDef = OPTIONS_CACHE?.animations?.[preset] || {};
                const tag = (cfg.name_style === "compass" ? (animDef.tag_compass || animDef.tag_words) : (animDef.tag_words || animDef.tag_compass)) || "";
                q.push({ preset, action_tag: tag });
                added++;
            });
            syncConfig();
            renderQueue();
            statusTxt.textContent = added ? `已把「${h3aT(category)}」分类的 ${added} 个预设加入队列` : `「${h3aT(category)}」分类的预设都已在队列中`;
        };
        btnQueueClear.onclick = () => { cfg.batch_queue = []; syncConfig(); renderQueue(); };
        renderQueue();

        const injectGrid = el("div", "h3a-grid3");
        const injectSelects = {};
        const buildInjectSelects = (opts) => {
            injectGrid.innerHTML = "";
            Object.keys(injectSelects).forEach((k) => { delete injectSelects[k]; });
            (opts.injections || []).forEach((spec) => {
                const ckey = spec.config_key || (spec.key + "_preset");
                const keys = Object.keys(opts[spec.source] || {});
                if (!keys.includes(cfg[ckey]) && keys.length) cfg[ckey] = keys[0];
                const sel = mkSelect(keys, cfg[ckey], (v) => { cfg[ckey] = v; compilePromptFromUI(); });
                injectSelects[spec.key] = sel;
                injectGrid.append(mkField(spec.label || (spec.key + " Injection"), sel));
            });
        };

        const txtPrompt = stopKeys(el("textarea", "h3a-txt"));
        txtPrompt.value = cfg.prompt;
        const promptManualTag = el("span", "", "");
        promptManualTag.style.cssText = "color:#fbbf24;font-weight:600;";
        const btnRecompile = el("button", "h3a-btn amber", "↻ 重新编译");
        btnRecompile.type = "button";
        btnRecompile.title = "放弃手动修改，按当前预设与注入配置重新生成提示词";
        btnRecompile.style.cssText = "padding:2px 6px;font-size:10px;";
        const promptField = el("div", "h3a-field");
        const promptLblRow = el("div", "h3a-lbl");
        promptLblRow.append(el("span", "", "Compiled Prompt"), promptManualTag, btnRecompile);
        promptField.append(promptLblRow, txtPrompt);
        const setManualPrompt = (on) => {
            manualPrompt = on;
            promptManualTag.textContent = on ? "（手动编辑中，控件改动不会覆盖）" : "";
            btnRecompile.style.display = on ? "" : "none";
        };
        btnRecompile.onclick = () => { setManualPrompt(false); compilePromptFromUI(true); statusTxt.textContent = "已按当前配置重新编译提示词。"; };
        txtPrompt.oninput = () => {
            cfg.prompt = txtPrompt.value;
            if (!manualPrompt) setManualPrompt(true);
            syncConfig();
        };
        setManualPrompt(false);

        const loopRow = el("div", "h3a-row");
        const chkLoopLock = mkChk("Loop Lock (Start == End Pose)", "loop_lock", () => compilePromptFromUI());
        const chkHardLoop = mkChk("FL2VA: First = Last Frame", "hard_loop_fl2va");
        const chkReroll = mkChk("Randomize Damage (reroll each run)", "reroll_damage");
        loopRow.append(chkLoopLock.wrap, chkHardLoop.wrap, chkReroll.wrap);

        const quickGrid = el("div", "h3a-grid3");
        const inpW = stopKeys(el("input", "h3a-inp")); inpW.type = "number"; inpW.step = 32; inpW.value = cfg.width;
        inpW.onchange = () => { cfg.width = Number(inpW.value) || 768; syncConfig(); };
        const inpH = stopKeys(el("input", "h3a-inp")); inpH.type = "number"; inpH.step = 32; inpH.value = cfg.height;
        inpH.onchange = () => { cfg.height = Number(inpH.value) || 768; syncConfig(); };
        const inpDur = stopKeys(el("input", "h3a-inp")); inpDur.type = "number"; inpDur.step = 0.1; inpDur.value = cfg.duration_sec;
        inpDur.onchange = () => { cfg.duration_sec = Number(inpDur.value) || 2.0; syncConfig(); };
        quickGrid.append(mkField("Width", inpW), mkField("Height", inpH), mkField("Duration (sec)", inpDur));

        const seedRow = el("div", "h3a-row");
        const inpSeed = stopKeys(el("input", "h3a-inp")); inpSeed.type = "number"; inpSeed.value = cfg.seed; inpSeed.style.flex = "1";
        inpSeed.onchange = () => { cfg.seed = Number(inpSeed.value) || 0; syncConfig(); };
        const btnDice = el("button", "h3a-btn", "🎲 Random"); btnDice.type = "button";
        btnDice.onclick = () => { cfg.seed = Math.floor(Math.random() * 1e14); inpSeed.value = cfg.seed; syncConfig(); };
        const btnLockSeed = el("button", `h3a-btn ${cfg.seed_locked ? "amber" : ""}`, cfg.seed_locked ? "🔒 Fixed" : "🔓 Auto");
        btnLockSeed.type = "button";
        btnLockSeed.title = cfg.seed_locked ? "已锁定：每次生成都使用上方固定种子" : "自动：每次生成随机新种子";
        btnLockSeed.onclick = () => {
            cfg.seed_locked = !cfg.seed_locked;
            btnLockSeed.textContent = h3aT(cfg.seed_locked ? "🔒 Fixed" : "🔓 Auto");
            btnLockSeed.classList.toggle("amber", cfg.seed_locked);
            btnLockSeed.title = cfg.seed_locked ? "已锁定：每次生成都使用上方固定种子" : "自动：每次生成随机新种子";
            syncConfig();
        };
        seedRow.append(el("span", "", "Seed:"), inpSeed, btnDice, btnLockSeed);

        const detModels = el("details", "h3a-details");
        detModels.appendChild(el("summary", "", "Models (UNET / CLIP / VAE / LoRA)"));
        const detModelsBody = el("div", "h3a-details-body");
        const selMode = mkSelect([["Reference to Video (Ref2VA)", "Reference to Video (Ref2VA)"], ["Image to Video (FL2VA)", "Image to Video (FL2VA)"]], cfg.mode, (v) => cfg.mode = v);
        const selUnet = mkSelect([], cfg.unet_name, (v) => { cfg.unet_name = v; bumpRecipe(); });
        const selClip = mkSelect([], cfg.clip_name, (v) => cfg.clip_name = v);
        const selVae = mkSelect([], cfg.video_vae_name, (v) => cfg.video_vae_name = v);
        // 手动改动配方覆盖的任一参数 → 配方自动弹回"手动"，
        // 否则后端会在生成时按 cfg.turbo_recipe 把手改值又盖回去
        let selRecipe = null;
        const bumpRecipe = () => {
            if (selRecipe && cfg.turbo_recipe && cfg.turbo_recipe !== "manual") {
                cfg.turbo_recipe = "manual";
                selRecipe.value = "manual";
            }
        };
        const selLora = mkSelect(["none"], cfg.lora_name, (v) => { cfg.lora_name = v; bumpRecipe(); });
        const sldLora = mkSlider(-2, 2, 0.05, cfg.lora_strength, (v) => cfg.lora_strength = v);
        const loraGrid = el("div", "h3a-grid2");
        loraGrid.append(mkField("LoRA", selLora), mkField("LoRA Strength", sldLora.input, sldLora.badge));
        detModelsBody.append(mkField("H3 Mode", selMode), mkField("Diffusion Model (UNET)", selUnet), mkField("Text Encoder (CLIP)", selClip), mkField("Video VAE", selVae), loraGrid);
        detModels.appendChild(detModelsBody);

        const detSamp = el("details", "h3a-details");
        detSamp.appendChild(el("summary", "", "Sampler & Attention (Steps / SLA / Override)"));
        const detSampBody = el("div", "h3a-details-body");
        const sampGrid1 = el("div", "h3a-grid3");
        const inpSteps = stopKeys(el("input", "h3a-inp")); inpSteps.type = "number"; inpSteps.value = cfg.steps;
        inpSteps.onchange = () => { cfg.steps = Number(inpSteps.value) || 8; bumpRecipe(); syncConfig(); };
        const selSamp = mkSelect(["res_multistep", "euler", "uni_pc", "dpmpp_2m", "lcm"], cfg.sampler_name, (v) => { cfg.sampler_name = v; bumpRecipe(); });
        const selSched = mkSelect(["simple", "normal", "karras", "beta", "piflow"], cfg.scheduler, (v) => { cfg.scheduler = v; bumpRecipe(); });
        sampGrid1.append(mkField("Steps", inpSteps), mkField("Sampler", selSamp), mkField("Scheduler", selSched));

        const sampGrid2 = el("div", "h3a-grid3");
        const selSparse = mkSelect(["sla", "vsa", "sol-attn", "none"], cfg.sparse_attention, (v) => { cfg.sparse_attention = v; bumpRecipe(); });
        const inpKeep = stopKeys(el("input", "h3a-inp")); inpKeep.type = "number"; inpKeep.step = 0.5; inpKeep.value = cfg.sparse_keep_percent;
        inpKeep.onchange = () => { cfg.sparse_keep_percent = Number(inpKeep.value) || 10; syncConfig(); };
        const inpExact = stopKeys(el("input", "h3a-inp")); inpExact.type = "number"; inpExact.value = cfg.exact_frames_override;
        inpExact.onchange = () => { cfg.exact_frames_override = Number(inpExact.value) || 0; syncConfig(); };
        sampGrid2.append(mkField("Sparse Attn", selSparse), mkField("Keep %", inpKeep), mkField("Frames Override", inpExact));
        detSampBody.append(sampGrid1, sampGrid2);

        // 少步蒸馏配方：一键写入 LoRA/步数/采样器/调度器（与后端 TURBO_RECIPES 同步）
        const TURBO_RECIPES_UI = [
            ["manual", "关闭（手动）"],
            ["l2v_ref2v_4", "lightx2v 4步 · Ref2VA"],
            ["l2v_fl2v_4", "lightx2v 4步 · FL2VA"],
            ["l2v_fl2v_8", "lightx2v 8步 · FL2VA"],
            ["pika_ref2va_6", "Pika Flex 6步 · Ref2VA"],
            ["pih3_dwd_2", "pi-H3 2步 DWD（免VAE）"],
            ["pih3_dwd_4", "pi-H3 4步 DWD（免VAE）"],
        ];
        const RECIPE_LORA_KW = {
            l2v_ref2v_4: "ref2v_lightx2v_turbo_4step",
            l2v_fl2v_4: "fl2v_lightx2v_turbo_4step",
            l2v_fl2v_8: "fl2v_lightx2v_turbo_8step",
            pika_ref2va_6: "pika_h3_flex_ref2va",
            pih3_dwd_2: "pi_h3_1_5_2step_dwd_adapter_int8_convrot",
            pih3_dwd_4: "pi_h3_1_5_4step_dwd_adapter_int8_convrot",
        };
        const RECIPE_STEPS = { l2v_ref2v_4: 4, l2v_fl2v_4: 4, l2v_fl2v_8: 8, pika_ref2va_6: 6, pih3_dwd_2: 2, pih3_dwd_4: 4 };
        // pi-H3 额外要求：官方 fl2va base + pi-Flow 调度器 + dense（适配器只在该 base 上训练）
        const RECIPE_EXTRA = {
            pih3_dwd_2: { unet: "minimax_h3_fl2va_pruned_int8_convrot", scheduler: "piflow", sparse: "none" },
            pih3_dwd_4: { unet: "minimax_h3_fl2va_pruned_int8_convrot", scheduler: "piflow", sparse: "none" },
        };
        const applyRecipe = (key) => {
            const meta = TURBO_RECIPES_UI.find(([k]) => k === key);
            if (!meta || key === "manual") {
                statusTxt.textContent = "配方已关闭：使用下方手动采样设置";
                return;
            }
            const label = meta[1];
            const kw = RECIPE_LORA_KW[key];
            const steps = RECIPE_STEPS[key];
            const extra = RECIPE_EXTRA[key] || {};
            const samp = key === "pika_ref2va_6" ? "lcm" : "euler";
            const sched = extra.scheduler || "simple";
            const opt = [...selLora.options].find((o) => o.value.includes(kw));
            if (opt) {
                selLora.value = opt.value;
                cfg.lora_name = opt.value;
            }
            cfg.lora_strength = 1.0;
            if (sldLora.input) { sldLora.input.value = "1"; if (sldLora.badge) sldLora.badge.textContent = "1.00"; }
            cfg.steps = steps; inpSteps.value = steps;
            cfg.sampler_name = samp; selSamp.value = samp;
            cfg.scheduler = sched; selSched.value = sched;
            let baseOk = true;
            if (extra.unet) {
                const uo = [...selUnet.options].find((o) => o.value.includes(extra.unet));
                if (uo) { selUnet.value = uo.value; cfg.unet_name = uo.value; } else { baseOk = false; }
            }
            if (extra.sparse) { cfg.sparse_attention = extra.sparse; selSparse.value = extra.sparse; }
            syncConfig();
            if (!opt || !baseOk) {
                const miss = [!opt ? "LoRA" : null, !baseOk ? "基础模型" : null].filter(Boolean).join("、");
                statusTxt.textContent = `配方「${label}」缺 ${miss}，仅更新了采样参数（先下载后再套用）`;
            } else {
                statusTxt.textContent = `已套用配方「${label}」：${opt.value} · ${steps} 步 · ${samp}/${sched}`;
            }
        };
        selRecipe = mkSelect(TURBO_RECIPES_UI, cfg.turbo_recipe || "manual", (v) => {
            cfg.turbo_recipe = v;
            applyRecipe(v);
        });
        selRecipe.title = "一键套用已验证的少步蒸馏组合（LoRA + 步数 + 采样器 + 调度器）；改动任一手动参数会自动弹回「关闭」";
        const recRow = el("div", "h3a-grid3");
        recRow.append(mkField("少步配方", selRecipe));
        detSampBody.append(recRow);
        detSamp.appendChild(detSampBody);

        // 游戏共存模式：队列结束自动卸载全部模型，把显存还给游戏
        const detCoexist = el("details", "h3a-details");
        detCoexist.appendChild(el("summary", "", "🎮 游戏共存（边玩边生成）"));
        const coexistBody = el("div", "h3a-details-body");
        const coexistRow = el("div", "h3a-grid2");
        const chkCoexist = document.createElement("input");
        chkCoexist.type = "checkbox"; chkCoexist.checked = cfg.game_coexist;
        chkCoexist.onchange = () => { cfg.game_coexist = chkCoexist.checked; syncConfig(); };
        coexistRow.append(mkField("生成完自动卸载模型", chkCoexist));
        const btnRelease = el("button", "h3a-btn", "立即释放显存");
        btnRelease.type = "button";
        btnRelease.onclick = async () => {
            btnRelease.disabled = true; btnRelease.textContent = "释放中…";
            try {
                const res = await fetch("/h3anim/vram_release", { method: "POST" });
                const j = await res.json();
                btnRelease.textContent = j.ok ? `已释放（空闲 ${j.free_gb}GB）` : "失败";
            } catch { btnRelease.textContent = "失败"; }
            setTimeout(() => { btnRelease.disabled = false; btnRelease.textContent = "立即释放显存"; }, 2500);
        };
        coexistRow.append(mkField("手动释放", btnRelease));
        const vramNote = el("div", "h3a-note",
            "共存建议：UNET 换 nvfp4 版、CLIP 换 qwen3vl_8b、分辨率 ≤480、时长 1s；" +
            "并以 --reserve-vram 8 启动 ComfyUI 给游戏预留显存。勾选后每次生成完自动卸载全部模型（下次生成会重新加载，首张略慢）。");
        coexistBody.append(coexistRow, vramNote);
        detCoexist.appendChild(coexistBody);

        const detAdvanced = el("details", "h3a-details");
        detAdvanced.appendChild(el("summary", "", "⚙ 高级设置（模型 / 采样器 / 注意力，通常无需改动）"));
        const detAdvancedBody = el("div", "h3a-details-body");
        detAdvancedBody.append(detModels, detSamp, detCoexist);
        detAdvanced.appendChild(detAdvancedBody);

        // 三段式：每次都调（预设+注入）→ 偶尔调（分辨率/时长/种子）→ 几乎不动（高级设置）
        const sectionCfg = el("div", "h3a-col");
        sectionCfg.append(
            el("div", "h3a-lbl", "── 生成参数 ──"),
            quickGrid, seedRow,
        );
        pGen.append(presetRow, presetRow2, presetRow3, queueWrap, injectGrid, promptField, loopRow, sectionCfg, detAdvanced);

        // ================= TAB 2: MATTE =================
        const pMatte = panels.matte;
        const selBgModel = mkSelect(["none (use bg_mode keyer)"], cfg.bg_removal_model, (v) => cfg.bg_removal_model = v);
        const bgGrid = el("div", "h3a-grid2");
        const selBgMode = mkSelect([
            ["auto_border", "Auto Border"], ["gray_studio", "Gray Studio"], ["green_screen", "Green Screen"],
            ["magenta_screen", "Magenta Screen"], ["blue_screen", "Blue Screen"], ["white", "White"],
            ["black", "Black"], ["custom_hex", "Custom Hex"], ["none (keep RGB)", "None (Keep RGB)"],
        ], cfg.bg_mode, (v) => cfg.bg_mode = v);
        const inpHex = stopKeys(el("input", "h3a-inp")); inpHex.value = cfg.custom_hex;
        inpHex.onchange = () => { cfg.custom_hex = inpHex.value; syncConfig(); };
        bgGrid.append(mkField("Fallback / Key Mode", selBgMode), mkField("Custom Hex", inpHex));

        const detRefine = el("details", "h3a-details");
        detRefine.open = true;
        detRefine.appendChild(el("summary", "", "Edge Refine & Spill Suppression"));
        const detRefBody = el("div", "h3a-details-body");
        const sldTol = mkSlider(0.01, 0.60, 0.01, cfg.key_tolerance, (v) => cfg.key_tolerance = v);
        const sldSoft = mkSlider(0.00, 0.30, 0.01, cfg.edge_softness, (v) => cfg.edge_softness = v);
        const sldSpill = mkSlider(0.00, 1.00, 0.05, cfg.spill_suppression, (v) => cfg.spill_suppression = v);
        const sldErode = mkSlider(-4, 6, 1, cfg.alpha_erode_px, (v) => cfg.alpha_erode_px = v);
        const chkProt = mkChk("Protect interior highlights (border flood-fill)", "protect_interior");
        detRefBody.append(
            mkField("Key Tolerance", sldTol.input, sldTol.badge),
            mkField("Edge Softness", sldSoft.input, sldSoft.badge),
            mkField("Spill / Halo Suppression", sldSpill.input, sldSpill.badge),
            mkField("Alpha Erode / Dilate (px)", sldErode.input, sldErode.badge),
            chkProt.wrap
        );
        detRefine.appendChild(detRefBody);
        const selMatteTiming = mkSelect([
            ["gen", "生成时（模型抠像）"],
            ["post", "延迟（生成时色键占位，导出/重抠时模型抠像）"],
        ], cfg.matte_at_gen ? "gen" : "post", (v) => { cfg.matte_at_gen = v === "gen"; });
        selMatteTiming.title = "延迟：生成只跑色键占位（~1-2s），BiRefNet/rmbg3 等模型抠像移到导出或重抠时就地执行；"
            + "历史条目带「未抠像」徽章，且生成时不再写 matted.pt（每条省 ~224MB 盘）";
        const btnRematteNow = el("button", "h3a-btn primary", "✂️ Apply Matting to Cached Clip (~0.4s)");
        btnRematteNow.type = "button";
        pMatte.append(mkField("AI Background Removal Model (BiRefNet)", selBgModel),
                      mkField("抠像时机", selMatteTiming), bgGrid, detRefine, btnRematteNow);

        // ================= TAB 3: STUDIO =================
        const pStudio = panels.studio;
        const bgStyles = {
            checker: "repeating-conic-gradient(#272c38 0% 25%, #1b1f29 0% 50%) 50% / 16px 16px",
            dark: "#111318", light: "#d4d8e0", green: "#16a34a",
        };
        const viewport = el("div");
        viewport.style.cssText = `
            position: relative; width: 100%; height: ${studio.previewHeight}px; background: ${bgStyles[studio.bgView]};
            border-radius: 6px; overflow: hidden; border: 1px solid #2b3242;
            display: flex; align-items: center; justify-content: center;
        `;
        const canvas = el("canvas"); canvas.width = 384; canvas.height = 384;
        canvas.style.cssText = "max-width: 100%; max-height: 100%; object-fit: contain;";
        const ctx = canvas.getContext("2d");

        const hud = el("div");
        hud.style.cssText = "position:absolute;top:6px;left:6px;right:6px;display:flex;justify-content:space-between;pointer-events:none;font-size:10px;";
        const hudLeft = el("span", "", "Run node or load from History");
        hudLeft.style.cssText = "background:rgba(0,0,0,0.72);padding:2px 6px;border-radius:4px;";
        const hudRight = el("span", "", "");
        hudRight.style.cssText = "background:rgba(0,0,0,0.72);padding:2px 6px;border-radius:4px;color:#86efac;";
        hud.append(hudLeft, hudRight);
        viewport.append(canvas, hud);

        const tBar = el("div", "h3a-row");
        const sep = () => { const s = el("span", "", ""); s.style.cssText = "width:1px;height:18px;background:#394257;margin:0 2px;"; return s; };
        const btnPlay = el("button", "h3a-btn primary", "⏸"); btnPlay.type = "button"; btnPlay.title = "播放 / 暂停";
        const btnPrev = el("button", "h3a-btn", "◀"); btnPrev.type = "button"; btnPrev.title = "上一帧";
        const btnNext = el("button", "h3a-btn", "▶"); btnNext.type = "button"; btnNext.title = "下一帧";
        const selPlayMode = mkSelect([["selected", "Loop: Seq"], ["pingpong", "Ping-Pong"], ["all", "Loop: All"]], studio.playMode, (v) => { studio.playMode = v; studio.cursor = 0; });
        selPlayMode.title = "播放范围：选中序列 / 往复 / 全部帧";
        selPlayMode.style.width = "auto";
        const inpFps = stopKeys(el("input", "h3a-inp")); inpFps.type = "number"; inpFps.value = cfg.fps; inpFps.style.width = "40px";
        inpFps.title = "播放帧率";
        inpFps.onchange = () => { cfg.fps = Math.max(1, Math.min(60, Number(inpFps.value) || 12)); syncConfig(); };
        const selSeamBlend = mkSelect([["0", "循环缝合: 关"], ["2", "循环缝合: 2f"], ["4", "循环缝合: 4f"], ["6", "循环缝合: 6f"], ["8", "循环缝合: 8f"]], String(cfg.seam_blend_frames), (v) => {
            cfg.seam_blend_frames = Number(v) || 0;
            if (selSeamBlendExp) selSeamBlendExp.value = String(cfg.seam_blend_frames);
            syncConfig();
        });
        selSeamBlend.title = "循环缝合：把尾部帧渐变回首帧，回绕帧差≈单帧自然步长（真循环闭合，导出与预览一致）";
        selSeamBlend.style.width = "auto";
        const btnOnion = el("button", "h3a-btn", "🧅"); btnOnion.type = "button"; btnOnion.title = "洋葱皮：叠加前后帧";
        const btnGuides = el("button", "h3a-btn green", "┼"); btnGuides.type = "button"; btnGuides.title = "辅助线：中轴与基线";
        const selViewBg = mkSelect([["checker", "Grid"], ["dark", "Dark"], ["light", "Light"], ["green", "Green"]], studio.bgView, (v) => {
            studio.bgView = v; viewport.style.background = bgStyles[v];
        });
        selViewBg.title = "画布背景";
        selViewBg.style.width = "auto";
        // 预览高度：滑杆 + 收起开关
        const sldPrevH = document.createElement("input");
        sldPrevH.type = "range"; sldPrevH.min = "48"; sldPrevH.max = "640"; sldPrevH.step = "8";
        sldPrevH.value = String(studio.previewHeight);
        sldPrevH.className = "h3a-range";
        sldPrevH.style.width = "90px";
        sldPrevH.title = "预览高度";
        const applyPrevH = (h) => {
            studio.previewHeight = h;
            viewport.style.height = `${h}px`;
            cfg.preview_height = h;
            syncConfig();
        };
        sldPrevH.oninput = () => applyPrevH(Number(sldPrevH.value));
        const btnPrevCollapse = el("button", "h3a-btn", `预览: ${studio.previewHeight}px`);
        btnPrevCollapse.type = "button";
        const renderPrevBtn = () => {
            btnPrevCollapse.textContent = studio.previewHeight <= 48 ? "预览: 展开 ⬆" : `预览: ${studio.previewHeight}px ⬇`;
        };
        renderPrevBtn();
        btnPrevCollapse.onclick = () => {
            if (studio.previewHeight <= 48) applyPrevH(Number(cfg.preview_height_last) || 225);
            else {
                cfg.preview_height_last = studio.previewHeight;
                applyPrevH(48);
            }
            renderPrevBtn();
        };
        tBar.append(btnPlay, btnPrev, btnNext, selPlayMode, el("span", "", "FPS:"), inpFps, sep(), selSeamBlend, btnOnion, btnGuides, selViewBg, sep(), sldPrevH, btnPrevCollapse);

        const sBar = el("div", "h3a-row");
        const btnAutoLoop = el("button", "h3a-btn primary", "✨ Auto Loop"); btnAutoLoop.type = "button"; btnAutoLoop.title = "自动挑出首尾相接的帧组成循环";
        const btnS1 = el("button", "h3a-btn", "1x"); btnS1.type = "button"; btnS1.title = "按 1 帧步长选帧";
        const btnS2 = el("button", "h3a-btn", "2x"); btnS2.type = "button"; btnS2.title = "按 2 帧步长选帧";
        const btnS3 = el("button", "h3a-btn", "3x"); btnS3.type = "button"; btnS3.title = "按 3 帧步长选帧";
        const btnRev = el("button", "h3a-btn", "⇄ Rev"); btnRev.type = "button"; btnRev.title = "反转选中序列";
        const btnPing = el("button", "h3a-btn", "🔁 Ping"); btnPing.type = "button"; btnPing.title = "生成往复序列（正放+倒放）";
        const btnAll = el("button", "h3a-btn", "All"); btnAll.type = "button"; btnAll.title = "选中全部帧";
        const btnClr = el("button", "h3a-btn", "Clr"); btnClr.type = "button"; btnClr.title = "清空选中序列";
        sBar.append(btnAutoLoop, sep(), btnS1, btnS2, btnS3, sep(), btnRev, btnPing, btnAll, btnClr);

        const rawStrip = el("div", "h3a-strip"); rawStrip.style.minHeight = "64px";
        const detSeq = el("details", "h3a-details"); detSeq.open = true;
        const seqSummary = el("summary", "", "Active Sequence (0 frames)");
        detSeq.appendChild(seqSummary);
        const detSeqBody = el("div", "h3a-details-body");
        const seqTools = el("div", "h3a-row");
        const btnMvL = el("button", "h3a-btn", "◀ Mv"); btnMvL.type = "button"; btnMvL.title = "序列整体左移一帧";
        const btnMvR = el("button", "h3a-btn", "Mv ▶"); btnMvR.type = "button"; btnMvR.title = "序列整体右移一帧";
        const btnDup = el("button", "h3a-btn green", "+ Dup"); btnDup.type = "button"; btnDup.title = "复制当前帧到序列末尾";
        const btnDrop = el("button", "h3a-btn danger", "✕ Drop"); btnDrop.type = "button"; btnDrop.title = "从序列中删除当前帧";
        const btnNxL = el("button", "h3a-btn", "←X"); btnNxL.type = "button"; btnNxL.title = "当前帧水平偏移 -1 像素";
        const btnNxR = el("button", "h3a-btn", "X→"); btnNxR.type = "button"; btnNxR.title = "当前帧水平偏移 +1 像素";
        const btnNyU = el("button", "h3a-btn", "↑Y"); btnNyU.type = "button"; btnNyU.title = "当前帧垂直偏移 -1 像素";
        const btnNyD = el("button", "h3a-btn", "Y↓"); btnNyD.type = "button"; btnNyD.title = "当前帧垂直偏移 +1 像素";
        const btnN0 = el("button", "h3a-btn", "0,0"); btnN0.type = "button"; btnN0.title = "重置当前帧偏移为 0,0";
        seqTools.append(btnMvL, btnMvR, sep(), btnDup, btnDrop, sep(), btnNxL, btnNxR, btnNyU, btnNyD, btnN0);
        const seqStrip = el("div", "h3a-strip"); seqStrip.style.minHeight = "48px";
        detSeqBody.append(seqTools, seqStrip);
        detSeq.appendChild(detSeqBody);

        // ---- Studio 历史导航：上一条 / 下一条（浏览临近生成的资源）----
        const histNav = { curId: null };
        const navRow = el("div", "h3a-row");
        navRow.style.cssText = "gap:6px;";
        const btnNavPrev = el("button", "h3a-btn", "◀ 上一条"); btnNavPrev.type = "button";
        btnNavPrev.title = "切换到上一条生成记录（可循环）";
        const btnNavNext = el("button", "h3a-btn", "下一条 ▶"); btnNavNext.type = "button";
        btnNavNext.title = "切换到下一条生成记录（可循环）";
        const navLabel = el("span", "", "当前：实时生成");
        navLabel.style.cssText = "flex:1;min-width:0;font-size:10px;color:#94a3b8;" +
            "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;";
        navRow.append(btnNavPrev, navLabel, btnNavNext);

        let histLoadBusy = false;
        const loadHistoryEntry = async (it) => {
            if (histLoadBusy) return;   // 防连点：并发 history_load 会让服务端 pending 与界面锚点错位
            histLoadBusy = true;
            try {
                statusTxt.textContent = `正在从磁盘缓存读取 ${it.asset_name}/${it.action_tag}...`;
                const resp = await api.fetchApi("/h3anim/history_load", {
                    method: "POST", headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ node_id: studio.nodeId, history_id: it.id, config: cfg }),
                });
                const res = await resp.json();
                if (res.ok) {
                    if (res.meta) {
                        cfg.asset_name = res.meta.asset_name || cfg.asset_name;
                        cfg.action_tag = res.meta.action_tag || cfg.action_tag;
                        cfg.prompt = res.meta.prompt || cfg.prompt;
                        cfg.seed = res.meta.seed ?? cfg.seed;
                        refreshUIFromConfig();
                    }
                    cfg.sequence = [];
                    loadPreviewInfo(res, true);
                    histNav.curId = it.id;
                    navLabel.textContent = `${it.asset_name} / ${it.action_tag} · ${it.prompt_preset || "自定义"}`;
                    statusTxt.textContent = `✅ 已从磁盘加载 ${it.asset_name}/${it.action_tag}！`;
                } else {
                    statusTxt.textContent = `历史记录加载失败：${res.error}（点 🔄 重试）`;
                }
            } finally {
                histLoadBusy = false;
            }
        };

        const navHist = async (dir) => {
            let items = [];
            try {
                const r = await api.fetchApi("/h3anim/history");
                items = (await r.json()).items || [];
            } catch { /* ignore */ }
            if (!items.length) { statusTxt.textContent = "没有历史记录可浏览"; return; }
            let i;
            if (histNav.curId) {
                i = items.findIndex((x) => x.id === histNav.curId);
                if (i < 0) i = dir < 0 ? 0 : items.length - 1;     // 当前记录已被删除
                else i = (i + dir + items.length) % items.length;   // 循环浏览
            } else {
                i = 0;   // 刚生成完（实时）→ 最新一条
            }
            await loadHistoryEntry(items[i]);
        };
        btnNavPrev.onclick = () => navHist(-1);
        btnNavNext.onclick = () => navHist(1);

        pStudio.append(navRow, viewport, tBar, sBar, el("div", "h3a-lbl", "Raw Filmstrip — Click: toggle | Shift+Click: range | Alt+Click: scrub"), rawStrip, detSeq);

        // ================= TAB 4: EXPORT =================
        const pExport = panels.export;
        const stabGrid = el("div", "h3a-grid2");
        const selStab = mkSelect([
            ["foot_baseline_center", "Foot Baseline + Torso Center"],
            ["bbox_center", "Bounding Box + Torso Center"],
            ["none (original framing)", "None (Original Framing)"],
        ], cfg.stabilize_mode, (v) => cfg.stabilize_mode = v);
        const inpTargetH = stopKeys(el("input", "h3a-inp")); inpTargetH.type = "number"; inpTargetH.step = 16; inpTargetH.value = cfg.target_char_height;
        inpTargetH.onchange = () => { cfg.target_char_height = Math.max(0, Number(inpTargetH.value) || 0); syncConfig(); };
        stabGrid.append(mkField("Stabilization / Anchor", selStab), mkField("Match Height px (0 = Native)", inpTargetH));

        const expGrid = el("div", "h3a-grid3");
        const inpPad = stopKeys(el("input", "h3a-inp")); inpPad.type = "number"; inpPad.value = cfg.cell_padding_px;
        inpPad.onchange = () => { cfg.cell_padding_px = Number(inpPad.value) || 0; syncConfig(); };
        const inpCell = stopKeys(el("input", "h3a-inp")); inpCell.type = "number"; inpCell.step = 32; inpCell.value = cfg.output_cell_size;
        inpCell.onchange = () => { cfg.output_cell_size = Number(inpCell.value) || 0; syncConfig(); };
        const inpCols = stopKeys(el("input", "h3a-inp")); inpCols.type = "number"; inpCols.value = cfg.columns;
        inpCols.onchange = () => { cfg.columns = Number(inpCols.value) || 0; syncConfig(); };
        expGrid.append(mkField("Padding (px)", inpPad), mkField("Square Cell (0=auto)", inpCell), mkField("Columns (0=auto)", inpCols));

        const expGrid2 = el("div", "h3a-grid2");
        const inpRoot = stopKeys(el("input", "h3a-inp")); inpRoot.value = cfg.export_root;
        inpRoot.oninput = () => { cfg.export_root = inpRoot.value; updatePathPreview(); syncConfig(); };
        const selSeamBlendExp = mkSelect([["0", "循环缝合: 关"], ["2", "2f"], ["4", "4f"], ["6", "6f"], ["8", "8f"]], String(cfg.seam_blend_frames), (v) => {
            cfg.seam_blend_frames = Number(v) || 0;
            selSeamBlend.value = String(cfg.seam_blend_frames);
            syncConfig();
        });
        expGrid2.append(mkField("Output Root Folder", inpRoot), mkField("Loop Seam Blend", selSeamBlendExp));

        const expPathPreview = el("div", "", "");
        expPathPreview.style.cssText = "font-size:10px;color:#86efac;background:#0b0e14;padding:4px 6px;border-radius:4px;border:1px solid #222a38;";
        updatePathPreview();

        const chkOnlySheet = mkChk("Only Export Sheet + Atlas JSON (Skip individual _f000 PNGs)", "only_sheet_and_json", (on) => {
            seqOptWrap.style.opacity = on ? "0.4" : "1.0";
            seqOptWrap.style.pointerEvents = on ? "none" : "auto";
        });
        const chkOverwrite = mkChk("Overwrite existing action file (no _0001 clutter)", "overwrite_export");
        const chkManifest = mkChk("Update combined <asset>_animations.json", "update_manifest");
        const chkLoopFlag = mkChk("Mark as looping in animations.json", "loop_anim");

        const seqOptRow = el("div", "h3a-row");
        const chkSeq = mkChk("Individual PNGs", "save_png_sequence");
        const chkSheet = mkChk("Sprite Sheet", "save_sprite_sheet");
        const chkAtlas = mkChk("Atlas JSON", "save_atlas_json");
        seqOptRow.append(chkSeq.wrap, chkSheet.wrap, chkAtlas.wrap);
        const seqOptWrap = seqOptRow;
        if (cfg.only_sheet_and_json) { seqOptWrap.style.opacity = "0.4"; seqOptWrap.style.pointerEvents = "none"; }

        const expBtns = el("div", "h3a-row");
        const btnExportNow = el("button", "h3a-btn green", "💾 Export Sheet + JSON"); btnExportNow.type = "button";
        const btnExportMirrored = el("button", "h3a-btn primary", "⇄ Export Mirrored Copy"); btnExportMirrored.type = "button";
        const btnSyncComfy = el("button", "h3a-btn amber", "🔄 Sync Downstream Wires"); btnSyncComfy.type = "button";
        expBtns.append(btnExportNow, btnExportMirrored, btnSyncComfy);

        // ---- batch export (tag groups) ----
        const batchHead = el("div", "h3a-row");
        const batchLbl = el("div", "h3a-lbl", "批量导出（标签组队列）");
        batchLbl.style.flex = "1";
        const btnBatchAll = el("button", "h3a-btn green", "导出全部标签组"); btnBatchAll.type = "button";
        const btnBatchSel = el("button", "h3a-btn", "导出选中"); btnBatchSel.type = "button";
        batchHead.append(batchLbl, btnBatchAll, btnBatchSel);
        const batchList = el("div", "h3a-col");
        const batchHint = el("div", "h3a-lbl", "生成后按队列顺序列出；每个标签组各自导出到独立文件");
        const batchWrap = el("div", "h3a-col");
        batchWrap.append(batchHead, batchList, batchHint);

        const renderBatchList = () => {
            batchList.innerHTML = "";
            const items = Array.isArray(studio.batchItems) ? studio.batchItems : [];
            if (!items.length) {
                batchList.appendChild(emptyState("尚无批量结果", "运行一次队列后，这里会列出每个预设的产出，可批量导出"));
                return;
            }
            items.forEach((it, i) => {
                const row = el("label", "h3a-row");
                row.style.cssText = "align-items:center;gap:6px;padding:2px 0;cursor:pointer;";
                const cb = el("input");
                cb.type = "checkbox";
                cb.checked = true;
                cb.dataset.idx = String(it.index ?? i);
                const name = el("span", "", `${String(i + 1).padStart(2, "0")}  ${it.preset || it.action_tag}`);
                name.style.cssText = "flex:1;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
                const tag = el("span", "h3a-lbl", it.action_tag || "");
                row.append(cb, name, tag);
                batchList.appendChild(row);
            });
        };

        const selectedBatchIndices = () => [...batchList.querySelectorAll("input[type=checkbox]")]
            .filter((c) => c.checked)
            .map((c) => Number(c.dataset.idx));

        const doBatchExport = async (all) => {
            syncConfig();
            const payload = { node_id: studio.nodeId, state: cfg, mirrored: false };
            payload.items = all ? "all" : selectedBatchIndices();
            if (!all && !payload.items.length) { statusTxt.textContent = "没有选中任何标签组。"; return; }
            statusTxt.textContent = h3aT("导出中...");
            const r = await api.fetchApi("/h3anim/studio_export", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const d = await r.json();
            if (d.ok) {
                statusTxt.textContent = `已导出 ${d.count} 个标签组 → ${d.export_dir}`;
            } else {
                statusTxt.textContent = `批量导出失败：${d.error}（检查输出目录与磁盘空间）`;
            }
        };
        btnBatchAll.onclick = () => doBatchExport(true);
        btnBatchSel.onclick = () => doBatchExport(false);
        renderBatchList();

        pExport.append(stabGrid, expGrid, expGrid2, expPathPreview, chkOnlySheet.wrap, seqOptRow, chkOverwrite.wrap, chkManifest.wrap, chkLoopFlag.wrap, expBtns, batchWrap);

        // ================= TAB 5: HISTORY =================
        const pHistory = panels.history;
        // ===== History 面板：过滤 / 方格-列表 / 批量 / 翻页 =====
        let histFilter = "all";        // "all" | "star_only" | "hide_star"
        let histLayout = "grid";       // "grid" | "list"
        let histPage = 0;
        let histPageSize = 12;
        let histPageCur = [];          // 当前页条目（闭包，勿挂 window：多节点会串）
        const histSel = new Set();     // 批量选择的 history id
        let histAllItems = [];         // 当前过滤后的全部条目

        const histTop = el("div", "h3a-row"); histTop.style.justifyContent = "space-between";
        const filtRow = el("div", "h3a-row");
        const btnFAll = el("button", "h3a-btn", "全部"); btnFAll.type = "button"; btnFAll.title = "显示全部记录";
        const btnFStar = el("button", "h3a-btn", "☆ 仅★"); btnFStar.type = "button"; btnFStar.title = "只显示标星（收藏）记录";
        const btnFHideStar = el("button", "h3a-btn", "★ 隐藏★"); btnFHideStar.type = "button"; btnFHideStar.title = "隐藏标星记录，只看普通记录";
        const btnGrid = el("button", "h3a-btn", "▦ 方格"); btnGrid.type = "button"; btnGrid.title = "方格瀑布展示";
        const btnList = el("button", "h3a-btn", "☰ 列表"); btnList.type = "button"; btnList.title = "单列列表展示";
        const markOn = (b) => { b.style.color = "#eab308"; b.style.borderColor = "#eab308"; };
        const markOff = (b) => { b.style.color = ""; b.style.borderColor = ""; };
        const renderHistToggles = () => {
            const fmap = { all: btnFAll, star_only: btnFStar, hide_star: btnFHideStar };
            [btnFAll, btnFStar, btnFHideStar].forEach(markOff);
            if (fmap[histFilter]) markOn(fmap[histFilter]);
            if (histLayout === "grid") { markOn(btnGrid); markOff(btnList); } else { markOff(btnGrid); markOn(btnList); }
        };
        btnFAll.onclick = () => { histFilter = "all"; histPage = 0; renderHistToggles(); refreshHistoryList(); };
        btnFStar.onclick = () => { histFilter = "star_only"; histPage = 0; renderHistToggles(); refreshHistoryList(); };
        btnFHideStar.onclick = () => { histFilter = "hide_star"; histPage = 0; renderHistToggles(); refreshHistoryList(); };
        btnGrid.onclick = () => { histLayout = "grid"; renderHistToggles(); refreshHistoryList(); };
        btnList.onclick = () => { histLayout = "list"; renderHistToggles(); refreshHistoryList(); };
        filtRow.append(btnFAll, btnFStar, btnFHideStar, btnGrid, btnList);

        const btnHistRefresh = el("button", "h3a-btn", "🔄"); btnHistRefresh.type = "button"; btnHistRefresh.title = "刷新";
        const btnHistClear = el("button", "h3a-btn danger", "🗑 清全部"); btnHistClear.type = "button";
        btnHistClear.title = "清空历史（标星记录保留）";
        const histTopR = el("div", "h3a-row"); histTopR.append(btnHistRefresh, btnHistClear);
        histTop.append(el("span", "", "Recent Generations"), histTopR);

        // ---- 批量操作栏 ----
        let batchBusy = false;   // 防重复提交
        const batchBar = el("div", "h3a-row");
        batchBar.style.cssText = "gap:5px;padding:4px 6px;background:#0f1219;border:1px solid #232836;border-radius:5px;";
        const selCnt = el("span", "", "已选 0"); selCnt.style.cssText = "font-size:10px;color:#94a3b8;min-width:56px;";
        const btnSelPage = el("button", "h3a-btn", "本页全选"); btnSelPage.type = "button";
        const btnSelClear = el("button", "h3a-btn", "清空选择"); btnSelClear.type = "button";
        const btnBatchStar = el("button", "h3a-btn", "★ 标星"); btnBatchStar.type = "button"; btnBatchStar.title = "把选中记录全部标星（不会被自动清理）";
        const btnBatchUnstar = el("button", "h3a-btn", "☆ 取消星"); btnBatchUnstar.type = "button";
        const btnBatchDel = el("button", "h3a-btn danger", "🗑 删除选中"); btnBatchDel.type = "button"; btnBatchDel.title = "删除全部选中记录（不可恢复）";
        batchBar.append(selCnt, btnSelPage, btnSelClear, btnBatchStar, btnBatchUnstar, btnBatchDel);

        const updateBatchBar = () => {
            selCnt.textContent = `已选 ${histSel.size}`;
            const dis = histSel.size === 0;
            [btnBatchStar, btnBatchUnstar, btnBatchDel].forEach((b) => { b.disabled = dis; b.style.opacity = dis ? 0.45 : ""; });
        };
        btnSelPage.onclick = () => {
            const ids = (histPageItems() || []).map((it) => it.id);
            const allOn = ids.length && ids.every((id) => histSel.has(id));
            ids.forEach((id) => { allOn ? histSel.delete(id) : histSel.add(id); });
            refreshHistoryList();
        };
        btnSelClear.onclick = () => { histSel.clear(); refreshHistoryList(); };
        const batchPost = async (path, body) => {
            for (const id of histSel) {
                await api.fetchApi(path, {
                    method: "POST", headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(Object.assign({ history_id: id }, body || {})),
                });
            }
        };
        btnBatchStar.onclick = async () => {
            if (!histSel.size || batchBusy) return;
            batchBusy = true;
            try {
                await batchPost("/h3anim/history_star", { starred: true });
            } finally { batchBusy = false; }
            statusTxt.textContent = `已标星 ${histSel.size} 条记录`;
            refreshHistoryList();
        };
        btnBatchUnstar.onclick = async () => {
            if (!histSel.size || batchBusy) return;
            batchBusy = true;
            try {
                await batchPost("/h3anim/history_star", { starred: false });
            } finally { batchBusy = false; }
            statusTxt.textContent = `已取消 ${histSel.size} 条标星`;
            refreshHistoryList();
        };
        btnBatchDel.onclick = async () => {
            if (!histSel.size || batchBusy) return;
            const starredN = histAllItems.filter((it) => histSel.has(it.id) && it.starred).length;
            const warn = starredN ? `（含标星 ${starredN} 条）` : "";
            if (!(await inlineConfirm(`删除选中的 ${histSel.size} 条历史记录${warn}？不可恢复`))) return;
            batchBusy = true;
            try {
                const deletingCurrent = histNav.curId && histSel.has(histNav.curId);
                await batchPost("/h3anim/history_delete");
                histSel.clear();
                if (deletingCurrent) {
                    histNav.curId = null;
                    navLabel.textContent = "当前：（原记录已删除）";
                }
            } finally {
                batchBusy = false;
            }
            refreshHistoryList();
        };

        // ---- 翻页栏 ----
        const histPager = el("div", "h3a-row");
        histPager.style.cssText = "justify-content:center;gap:8px;font-size:10px;color:#94a3b8;";
        const btnPrevPg = el("button", "h3a-btn", "◀ 上一页"); btnPrevPg.type = "button";
        const pgInfo = el("span", "", "第 1 / 1 页");
        const btnNextPg = el("button", "h3a-btn", "下一页 ▶"); btnNextPg.type = "button";
        const selPgSize = document.createElement("select");
        selPgSize.className = "h3a-sel"; selPgSize.style.width = "auto";
        [[12, "12/页"], [24, "24/页"], [48, "48/页"], [9999, "全部"]].forEach(([v, l]) => {
            const o = el("option", "", l); o.value = String(v); selPgSize.appendChild(o);
        });
        selPgSize.value = String(histPageSize);
        selPgSize.onchange = () => { histPageSize = Number(selPgSize.value) || 12; histPage = 0; refreshHistoryList(); };
        btnPrevPg.onclick = () => { if (histPage > 0) { histPage--; refreshHistoryList(); } };
        btnNextPg.onclick = () => { histPage++; refreshHistoryList(); };
        histPager.append(btnPrevPg, pgInfo, btnNextPg, selPgSize);
        const renderPager = (total, pages) => {
            pgInfo.textContent = `第 ${histPage + 1} / ${pages} 页 · 共 ${total} 条`;
            btnPrevPg.disabled = histPage <= 0; btnPrevPg.style.opacity = btnPrevPg.disabled ? 0.45 : "";
            btnNextPg.disabled = histPage >= pages - 1; btnNextPg.style.opacity = btnNextPg.disabled ? 0.45 : "";
        };

        const histList = el("div", "h3a-hist-list");
        pHistory.append(histTop, filtRow, batchBar, histList, histPager);
        updateBatchBar();

        root.append(pGen, pMatte, pStudio, pExport, pHistory);

        // Footer
        const footer = el("div", "h3a-footer");
        const statusTxt = el("span"); statusTxt.style.cssText = "font-size:10px;color:#94a3b8;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
        statusTxt.textContent = h3aT("Ready.");
        const footBtns = el("div", "h3a-row");
        const btnFootRun = el("button", "h3a-btn primary", "▶ Generate"); btnFootRun.type = "button";
        const btnFootExp = el("button", "h3a-btn green", "💾 Export"); btnFootExp.type = "button";
        footBtns.append(btnFootRun, btnFootExp);
        footer.append(statusTxt, footBtns);
        root.appendChild(footer);

        // 面板内确认条：替代阻塞式 confirm()，Promise 化，Esc 取消
        const confirmHost = el("div");
        confirmHost.style.display = "none";
        root.insertBefore(confirmHost, footer);
        let confirmResolve = null;
        const closeConfirm = (val) => {
            confirmHost.style.display = "none";
            confirmHost.innerHTML = "";
            document.removeEventListener("keydown", onConfirmEsc, true);
            const r = confirmResolve;
            confirmResolve = null;
            if (r) r(val);
        };
        const onConfirmEsc = (e) => {
            if (e.key === "Escape") { e.stopPropagation(); closeConfirm(false); }
        };
        const inlineConfirm = (message) => {
            closeConfirm(false);   // 先关闭未决的旧确认（旧 Promise 得到 false）
            confirmHost.style.display = "";
            const bar = el("div", "h3a-confirm");
            bar.appendChild(el("span", "", message));
            const yes = el("button", "h3a-btn danger", "确认"); yes.type = "button";
            const no = el("button", "h3a-btn", "取消"); no.type = "button";
            yes.onclick = () => closeConfirm(true);
            no.onclick = () => closeConfirm(false);
            bar.append(yes, no);
            confirmHost.appendChild(bar);
            document.addEventListener("keydown", onConfirmEsc, true);
            yes.focus();
            return new Promise((res) => { confirmResolve = res; });
        };

        // Refresh DOM elements from internal config
        const refreshUIFromConfig = () => {
            inpAsset.value = cfg.asset_name;
            inpAction.value = cfg.action_tag;
            selNameStyle.value = cfg.name_style;
            const selectedState = OPTIONS_CACHE?.animations?.[cfg.prompt_preset]?.state;
            if (selectedState && stateGroups.has(selectedState)) {
                selState.value = selectedState;
                animationGroups = stateGroups.get(selectedState);
            }
            const selectedCategory = [...animationGroups].find(([, presets]) => presets.includes(cfg.prompt_preset))?.[0];
            if (selectedCategory) {
                selCategory.value = selectedCategory;
                setPresetList(animationGroups.get(selectedCategory), cfg.prompt_preset);
            } else {
                selPreset.value = cfg.prompt_preset;
            }
            (OPTIONS_CACHE?.injections || []).forEach((spec) => {
                const sel = injectSelects[spec.key];
                const ckey = spec.config_key || (spec.key + "_preset");
                if (sel) sel.value = cfg[ckey];
            });
            inpHeight.value = cfg.char_height;
            inpBuild.value = cfg.char_build;
            inpAge.value = cfg.char_age;
            txtPrompt.value = cfg.prompt;
            setManualPrompt(false);
            inpW.value = cfg.width;
            inpH.value = cfg.height;
            inpDur.value = cfg.duration_sec;
            inpSeed.value = cfg.seed;
            btnLockSeed.textContent = h3aT(cfg.seed_locked ? "🔒 Fixed" : "🔓 Auto");
            btnLockSeed.classList.toggle("amber", cfg.seed_locked);
            selMode.value = cfg.mode;
            selUnet.value = cfg.unet_name;
            selClip.value = cfg.clip_name;
            selVae.value = cfg.video_vae_name;
            selLora.value = cfg.lora_name;
            sldLora.input.value = cfg.lora_strength;
            sldLora.badge.textContent = cfg.lora_strength;
            inpSteps.value = cfg.steps;
            selSamp.value = cfg.sampler_name;
            selSched.value = cfg.scheduler;
            selSparse.value = cfg.sparse_attention;
            inpKeep.value = cfg.sparse_keep_percent;
            inpExact.value = cfg.exact_frames_override;
            selBgModel.value = cfg.bg_removal_model;
        selMatteTiming.value = cfg.matte_at_gen ? "gen" : "post";
            selBgMode.value = cfg.bg_mode;
            inpHex.value = cfg.custom_hex;
            sldTol.input.value = cfg.key_tolerance; sldTol.badge.textContent = cfg.key_tolerance;
            sldSoft.input.value = cfg.edge_softness; sldSoft.badge.textContent = cfg.edge_softness;
            sldSpill.input.value = cfg.spill_suppression; sldSpill.badge.textContent = cfg.spill_suppression;
            sldErode.input.value = cfg.alpha_erode_px; sldErode.badge.textContent = cfg.alpha_erode_px;
            chkProt.box.checked = cfg.protect_interior;
            inpFps.value = cfg.fps;
            selSeamBlend.value = String(cfg.seam_blend_frames);
            selSeamBlendExp.value = String(cfg.seam_blend_frames);
            selStab.value = cfg.stabilize_mode;
            inpTargetH.value = cfg.target_char_height;
            inpPad.value = cfg.cell_padding_px;
            inpCell.value = cfg.output_cell_size;
            inpCols.value = cfg.columns;
            inpRoot.value = cfg.export_root;
            chkOnlySheet.box.checked = cfg.only_sheet_and_json;
            chkOverwrite.box.checked = cfg.overwrite_export;
            chkManifest.box.checked = cfg.update_manifest;
            chkLoopFlag.box.checked = cfg.loop_anim;
            chkSeq.box.checked = cfg.save_png_sequence;
            chkSheet.box.checked = cfg.save_sprite_sheet;
            chkAtlas.box.checked = cfg.save_atlas_json;
            updatePathPreview();
        };

        // --- Seam % Calculator ---
        let lastSeamText = "";
        const computeSeamScore = () => {
            if (cfg.sequence.length < 2 || !studio.images.length) { lastSeamText = ""; return; }
            const imA = studio.images[cfg.sequence[0].idx];
            const imB = studio.images[cfg.sequence[cfg.sequence.length - 1].idx];
            if (!imA?.complete || !imB?.complete || !imA.naturalWidth || !imB.naturalWidth) { lastSeamText = ""; return; }
            const sctx = studio.seamCanvas.getContext("2d", { willReadFrequently: true });
            sctx.clearRect(0, 0, 48, 48);
            sctx.drawImage(imA, 0, 0, 48, 48);
            const dA = sctx.getImageData(0, 0, 48, 48).data;
            sctx.clearRect(0, 0, 48, 48);
            sctx.drawImage(imB, 0, 0, 48, 48);
            const dB = sctx.getImageData(0, 0, 48, 48).data;

            let diff = 0, cnt = 0;
            for (let i = 0; i < dA.length; i += 4) {
                if (dA[i + 3] > 20 || dB[i + 3] > 20) {
                    diff += Math.abs(dA[i] - dB[i]) + Math.abs(dA[i + 1] - dB[i + 1]) + Math.abs(dA[i + 2] - dB[i + 2]) + Math.abs(dA[i + 3] - dB[i + 3]);
                    cnt += 4;
                }
            }
            if (!cnt) { lastSeamText = ""; return; }
            const pct = Math.max(0, Math.min(100, Math.round(100 - (diff / (cnt * 255)) * 100 * 2.2)));
            lastSeamText = `接缝：${pct}%`;
        };

        // --- Options & History Loaders ---
        const populateOptions = async (force = false) => {
            const opts = await fetchOptions(force);
            if (!cfg.unet_name) cfg.unet_name = pickMatch(opts.unets, ["triprism", "10eros", "ref2va", "minimax_h3", "h3"]);
            if (!cfg.clip_name) cfg.clip_name = pickMatch(opts.clips, ["qwen3vl", "minimax"]);
            if (!cfg.video_vae_name) cfg.video_vae_name = pickMatch(opts.vaes, ["minimax_h3_video_vae", "video_vae"]);
            if (!cfg.bg_removal_model) cfg.bg_removal_model = pickMatch(opts.bg_models, ["birefnet", "lucida"], "none (use bg_mode keyer)");

            selUnet._fill(opts.unets, cfg.unet_name);
            selClip._fill(opts.clips, cfg.clip_name);
            selVae._fill(opts.vaes, cfg.video_vae_name);
            selLora._fill(opts.loras, cfg.lora_name);
            selBgModel._fill(opts.bg_models, cfg.bg_removal_model);

            const animKeys = Object.keys(opts.animations || {});

            if (!animKeys.includes(cfg.prompt_preset) && animKeys.length) cfg.prompt_preset = animKeys[1] || animKeys[0];
            buildInjectSelects(opts);

            stateGroups = new Map();
            animKeys.forEach((key) => {
                const anim = opts.animations[key] || {};
                const state = anim.state || "Other";
                const category = anim.category || "Other";
                if (!stateGroups.has(state)) stateGroups.set(state, new Map());
                const cats = stateGroups.get(state);
                if (!cats.has(category)) cats.set(category, []);
                cats.get(category).push(key);
            });
            const selectedState = opts.animations[cfg.prompt_preset]?.state || [...stateGroups.keys()][0] || "";
            animationGroups = stateGroups.get(selectedState) || new Map();
            const selectedCategory = opts.animations[cfg.prompt_preset]?.category || [...animationGroups.keys()][0] || "";
            selCategory._fill([...animationGroups.keys()], selectedCategory);
            let presetList = (animationGroups.get(selectedCategory) || []).slice();
            if ((cfg.preset_hidden || []).includes(cfg.prompt_preset)) {
                presetList = presetList.filter((k) => !cfg.preset_hidden.includes(k));
                if (presetList.length) {
                    cfg.prompt_preset = presetList[0];
                    applyActionTagFromPreset(cfg.prompt_preset);
                }
            }
            setPresetList(presetList, cfg.prompt_preset);
            renderRecent();

            if (!cfg.prompt) compilePromptFromUI();
            refreshUIFromConfig();
            syncConfig();
        };
        populateOptions();

        const histPageItems = () => histPageCur;
        const refreshHistoryList = async () => {
            histList.innerHTML = "";
            const loading = emptyState("正在加载历史记录…", "从磁盘读取索引与缩略图");
            loading.classList.add("h3a-empty-loading");
            histList.appendChild(loading);
            try {
                const r = await api.fetchApi("/h3anim/history");
                const d = await r.json();
                let items = d.items || [];
                if (histFilter === "star_only") items = items.filter((it) => it.starred);
                if (histFilter === "hide_star") items = items.filter((it) => !it.starred);
                // 清掉已不存在的选择
                const ids = new Set(items.map((it) => it.id));
                [...histSel].forEach((id) => { if (!ids.has(id)) histSel.delete(id); });
                histAllItems = items;

                const total = items.length;
                const pages = Math.max(1, Math.ceil(total / histPageSize));
                if (histPage >= pages) histPage = pages - 1;
                if (histPage < 0) histPage = 0;
                const pageItems = items.slice(histPage * histPageSize, (histPage + 1) * histPageSize);
                histPageCur = pageItems;
                renderPager(total, pages);
                updateBatchBar();

                histList.innerHTML = "";
                histList.className = histLayout === "grid" ? "h3a-hist-grid" : "h3a-hist-list";
                if (!pageItems.length) {
                    histList.innerHTML = "";
                    const et = histFilter === "star_only"
                        ? ["没有标星记录", "在记录卡片上点 ☆ 收藏；标星的不会被自动清理"]
                        : histFilter === "hide_star"
                        ? ["没有普通记录", "收藏项都被隐藏了 —— 点上方「全部」可显示全部"]
                        : ["还没有生成记录", "运行一次生成后，记录会保存在这里（历史数量已不设上限）"];
                    histList.appendChild(emptyState(et[0], et[1]));
                    return;
                }
                const isGrid = histLayout === "grid";
                pageItems.forEach((it) => {
                    const card = el("div", "h3a-hist-card");
                    if (isGrid) card.classList.add("h3a-hist-cell");
                    card.style.cssText = it.starred ? "border-color:#eab308;background:#1a1c14;" : "";

                    // 选择 + 星标行（列表模式下 checkbox 在最左）
                    const chk = document.createElement("input");
                    chk.type = "checkbox"; chk.checked = histSel.has(it.id);
                    chk.title = "选中以便批量处理";
                    chk.style.cssText = "accent-color:#60a5fa;cursor:pointer;";
                    chk.onchange = () => { chk.checked ? histSel.add(it.id) : histSel.delete(it.id); updateBatchBar(); };

                    const btnStar = el("button", "h3a-btn", it.starred ? "★" : "☆"); btnStar.type = "button";
                    btnStar.title = it.starred ? "取消标星" : "标星收藏（不会被自动清理）";
                    if (it.starred) { btnStar.style.color = "#eab308"; btnStar.style.borderColor = "#eab308"; }
                    btnStar.onclick = async () => {
                        await api.fetchApi("/h3anim/history_star", {
                            method: "POST", headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ history_id: it.id }),
                        });
                        refreshHistoryList();
                    };

                    const img = el("img");
                    img.src = buildViewerUrl({ filename: it.thumb_file, subfolder: "H3Anim/history", type: "output" });
                    img.style.cssText = isGrid
                        ? "width:100%;height:112px;object-fit:contain;background:#0a0c11;border-radius:4px;"
                        : "width:52px;height:52px;object-fit:contain;background:#0a0c11;border-radius:4px;";

                    const info = el("div");
                    info.style.cssText = isGrid
                        ? "min-width:0;display:flex;flex-direction:column;gap:2px;"
                        : "flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;";
                    const title = el("div", "", `${it.asset_name} / ${it.action_tag}`);
                    title.style.cssText = "font-weight:600;color:#f1f5f9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
                    const sub = el("div");
                    sub.style.cssText = "font-size:10px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
                    sub.append(document.createTextNode(`${it.frames}f (${it.width}×${it.height}) • seed ${it.seed} • ${it.created_at}`));
                    if (it.matted === false) {
                        const mb = el("span", "", " 未抠像");
                        mb.style.cssText = "color:#f59e0b;font-weight:600;";
                        mb.title = "抠像延迟：导出或重抠时就地跑模型抠像";
                        sub.append(mb);
                    }
                    const pLbl = el("div", "", it.prompt_preset || "Custom");
                    pLbl.style.cssText = "font-size:10px;color:#93c5fd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
                    info.append(title, sub, pLbl);

                    const btnLoad = el("button", "h3a-btn primary", "Load"); btnLoad.type = "button";
                    btnLoad.onclick = () => loadHistoryEntry(it);
                    const btnDelH = el("button", "h3a-btn danger", "✕"); btnDelH.type = "button";
                    btnDelH.title = "删除这条记录（不可恢复）";
                    btnDelH.onclick = async () => {
                        const warn = it.starred ? "⚠ 标星收藏 · " : "";
                        if (!(await inlineConfirm(`删除 ${warn}${it.asset_name} / ${it.action_tag}（${it.frames}f · seed ${it.seed}）？不可恢复`))) return;
                        await api.fetchApi("/h3anim/history_delete", {
                            method: "POST", headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ history_id: it.id }),
                        });
                        // 若删掉的正是 Studio 正在浏览的记录，更新导航锚点
                        if (histNav.curId === it.id) {
                            histNav.curId = null;
                            navLabel.textContent = "当前：（原记录已删除）";
                        }
                        refreshHistoryList();
                    };

                    if (isGrid) {
                        const head = el("div", "h3a-row");
                        head.style.cssText = "justify-content:space-between;gap:4px;";
                        const headL = el("div", "h3a-row"); headL.style.gap = "4px";
                        headL.append(chk, el("span", "", it.starred ? "★" : ""));
                        head.append(headL, btnStar);
                        const foot = el("div", "h3a-row"); foot.style.gap = "4px";
                        foot.append(btnLoad, btnDelH);
                        card.append(head, img, info, foot);
                    } else {
                        card.append(chk, img, info, btnStar, btnLoad, btnDelH);
                    }
                    histList.appendChild(card);
                });
            } catch (e) {
                histList.innerHTML = "";
                histList.appendChild(emptyState(`历史加载失败：${e}`, "检查 ComfyUI 服务是否在运行，然后点 🔄 重试"));
            }
        };

        btnHistRefresh.onclick = refreshHistoryList;
        btnHistClear.onclick = async () => {
            const n = histAllItems.length;
            const starredN = histAllItems.filter((it) => it.starred).length;
            if (!(await inlineConfirm(`清空全部历史 ${n} 条（标星 ${starredN} 条保留）？磁盘文件删除后不可恢复`))) return;
            await api.fetchApi("/h3anim/history_delete", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ history_id: "__ALL__" }),
            });
            histSel.clear();
            if (histNav.curId) {
                const still = (await (await api.fetchApi("/h3anim/history")).json()).items || [];
                if (!still.some((x) => x.id === histNav.curId)) {
                    histNav.curId = null;
                    navLabel.textContent = "当前：（原记录已删除）";
                }
            }
            refreshHistoryList();
        };

        btnReloadJSON.onclick = async () => {
            await populateOptions(true);
            compilePromptFromUI();
            statusTxt.textContent = h3aT("Reloaded presets.json.");
        };

        // --- Studio Player & Filmstrip ---
        const getPlayItems = () => {
            if (studio.playMode === "all" || !cfg.sequence.length) {
                return studio.images.map((_, i) => ({ idx: i, dx: 0, dy: 0, seqPos: -1 }));
            }
            const base = cfg.sequence.map((item, pos) => ({ ...item, seqPos: pos }));
            if (studio.playMode === "pingpong" && base.length > 2) {
                return base.concat(base.slice(1, -1).reverse());
            }
            return base;
        };

        const highlightStrips = (rawIdx, seqPos) => {
            Array.from(rawStrip.children).forEach((c, i) => c.style.outline = i === rawIdx ? "2px solid #f59e0b" : "none");
            Array.from(seqStrip.children).forEach((c, i) => c.style.outline = i === seqPos ? "2px solid #f59e0b" : "none");
        };

        const drawFrame = () => {
            const list = getPlayItems();
            if (!list.length || !studio.images.length) return;
            studio.cursor = ((studio.cursor % list.length) + list.length) % list.length;
            const cur = list[studio.cursor];
            if (cur.seqPos >= 0) studio.activeSeqPos = cur.seqPos;

            const img = studio.images[cur.idx];
            if (img && img.complete && img.naturalWidth > 0) {
                if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
                    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
                }
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                if (studio.onionSkin && list.length > 1) {
                    const prev = list[(studio.cursor - 1 + list.length) % list.length];
                    const first = list[0];
                    const drawGhost = (item, a) => {
                        const gi = studio.images[item.idx];
                        if (gi && gi.complete) {
                            ctx.save(); ctx.globalAlpha = a;
                            ctx.drawImage(gi, item.dx * studio.thumbScale, item.dy * studio.thumbScale);
                            ctx.restore();
                        }
                    };
                    if (first.idx !== cur.idx) drawGhost(first, 0.22);
                    if (prev.idx !== cur.idx) drawGhost(prev, 0.30);
                }

                let blended = false;
                if (cfg.seam_blend_frames > 0 && cur.seqPos >= 0 && list.length >= 6) {
                    const k = Math.min(8, cfg.seam_blend_frames);
                    if (k < Math.floor(list.length / 2) && cur.seqPos >= list.length - k) {
                        const key = `${k}|${list.map((x) => x.idx).join(",")}`;
                        if (studio.seamKey !== key) {
                            studio.seamKey = key;
                            studio.seamAlpha = computeSeamAlpha(list);
                        }
                        const aFinal = studio.seamAlpha || 0;
                        const f0 = studio.images[list[0].idx];
                        if (aFinal > 0.01 && f0?.complete) {
                            const i = cur.seqPos - (list.length - k);
                            const w0 = aFinal * ((i + 1) / k);
                            ctx.save();
                            ctx.globalAlpha = 1.0 - w0;
                            ctx.drawImage(img, cur.dx * studio.thumbScale, cur.dy * studio.thumbScale);
                            ctx.globalAlpha = w0;
                            ctx.drawImage(f0, list[0].dx * studio.thumbScale, list[0].dy * studio.thumbScale);
                            ctx.restore();
                            blended = true;
                        }
                    }
                }
                if (!blended) ctx.drawImage(img, cur.dx * studio.thumbScale, cur.dy * studio.thumbScale);

                if (studio.showGuides) {
                    ctx.save();
                    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
                    ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
                    ctx.beginPath();
                    ctx.moveTo(canvas.width / 2, 0); ctx.lineTo(canvas.width / 2, canvas.height);
                    ctx.moveTo(0, canvas.height - 16); ctx.lineTo(canvas.width, canvas.height - 16);
                    ctx.stroke(); ctx.restore();
                }
            }
            hudLeft.textContent = `#${cur.idx} (${studio.cursor + 1}/${list.length}) @ ${cfg.fps}fps`;
            const off = cur.dx || cur.dy ? `(${cur.dx},${cur.dy}) ` : "";
            hudRight.textContent = `${off}${lastSeamText}`.trim();
            highlightStrips(cur.idx, cur.seqPos);
        };

        const tick = (now) => {
            if (studio.playing) {
                const interval = 1000 / Math.max(1, cfg.fps);
                if (now - studio.lastTick >= interval) {
                    studio.lastTick = now; studio.cursor++; drawFrame();
                }
            }
            studio.rafId = requestAnimationFrame(tick);
        };
        studio.rafId = requestAnimationFrame(tick);

        const refreshStrips = () => {
            syncConfig();
            computeSeamScore();
            const selSet = new Set(cfg.sequence.map((s) => s.idx));
            Array.from(rawStrip.children).forEach((c, idx) => {
                c.style.borderColor = selSet.has(idx) ? "#4ade80" : "#262b38";
                c.style.opacity = selSet.has(idx) ? "1.0" : "0.45";
            });
            seqStrip.innerHTML = "";
            cfg.sequence.forEach((item, pos) => {
                const im = studio.images[item.idx];
                const card = el("div");
                card.style.cssText = "flex:0 0 auto;width:44px;display:flex;flex-direction:column;align-items:center;background:#161d2b;border:1px solid #334361;border-radius:4px;padding:2px;cursor:pointer;";
                if (im) {
                    const th = el("img"); th.src = im.src;
                    th.style.cssText = "width:38px;height:38px;object-fit:contain;pointer-events:none;";
                    card.appendChild(th);
                }
                const lbl = el("span", "", `${pos}:#${item.idx}`);
                lbl.style.cssText = "font-size:9px;color:#cbd5e1;";
                card.appendChild(lbl);
                card.onclick = () => {
                    studio.playing = false; btnPlay.textContent = "▶";
                    studio.activeSeqPos = pos; studio.cursor = pos; drawFrame();
                };
                seqStrip.appendChild(card);
            });
            seqSummary.textContent = `活动序列（${cfg.sequence.length} 帧）${lastSeamText ? " • " + lastSeamText : ""}：[${cfg.sequence.map((s) => s.idx).join(", ")}]`;
        };

        const renderRawStrip = () => {
            rawStrip.innerHTML = "";
            studio.images.forEach((im, idx) => {
                const card = el("div");
                card.style.cssText = "flex:0 0 auto;width:54px;display:flex;flex-direction:column;align-items:center;background:#151821;border:2px solid #262b38;border-radius:4px;padding:2px;cursor:pointer;";
                const th = el("img"); th.src = im.src;
                th.style.cssText = "width:48px;height:48px;object-fit:contain;pointer-events:none;";
                const lbl = el("span", "", `#${idx}`); lbl.style.cssText = "font-size:9px;color:#cbd5e1;";
                card.append(th, lbl);
                card.onclick = (ev) => {
                    if (ev.altKey) {
                        studio.playing = false; btnPlay.textContent = "▶";
                        studio.playMode = "all"; selPlayMode.value = "all";
                        studio.cursor = idx; drawFrame(); return;
                    }
                    if (ev.shiftKey) {
                        const lo = Math.min(studio.lastClickedRaw, idx), hi = Math.max(studio.lastClickedRaw, idx);
                        const ex = new Set(cfg.sequence.map((s) => s.idx));
                        for (let k = lo; k <= hi; k++) if (!ex.has(k)) cfg.sequence.push({ idx: k, dx: 0, dy: 0 });
                        cfg.sequence.sort((a, b) => a.idx - b.idx);
                    } else {
                        const f = cfg.sequence.findIndex((s) => s.idx === idx);
                        if (f >= 0) cfg.sequence = cfg.sequence.filter((s) => s.idx !== idx);
                        else { cfg.sequence.push({ idx, dx: 0, dy: 0 }); cfg.sequence.sort((a, b) => a.idx - b.idx); }
                    }
                    studio.lastClickedRaw = idx;
                    refreshStrips(); drawFrame();
                };
                rawStrip.appendChild(card);
            });
            refreshStrips();
        };

        const loadPreviewInfo = (info, autoSwitchStudio = false) => {
            studio.nodeId = String(info.node_id || node.id);
            studio.thumbScale = Number(info.thumb_scale || 1.0);
            if (Array.isArray(info.batch_items)) {
                studio.batchItems = info.batch_items;
                renderBatchList();
                const donePresets = new Set(info.batch_items.map((it) => it && it.preset));
                if (Array.isArray(cfg.batch_queue)) {
                    cfg.batch_queue.forEach((it) => {
                        if (donePresets.has(it && typeof it === "object" ? it.preset : it)) queueStatus.set(it, "done");
                    });
                    renderQueue();
                }
            } else {
                // 历史载入没有 batch_items：清掉上一次生成的批量结果，
                // 否则 Export 会按陈旧条目走批量导出并报"无缓存帧"
                studio.batchItems = [];
                renderBatchList();
            }
            const bust = info.cache_bust || Date.now();
            let loadedCnt = 0;
            studio.images = (info.preview_frames || []).map((f) => {
                const im = new Image();
                im.onload = () => {
                    loadedCnt++;
                    if (loadedCnt === 1 || loadedCnt === studio.images.length) {
                        computeSeamScore();
                        refreshStrips();
                        drawFrame();
                    }
                };
                im.src = buildViewerUrl(f, bust);
                return im;
            });
            const n = studio.images.length;
            if (!cfg.sequence.length || cfg.sequence.some((s) => s.idx >= n)) {
                cfg.sequence = Array.from({ length: n }, (_, i) => ({ idx: i, dx: 0, dy: 0 }));
            }
            renderRawStrip();
            studio.cursor = 0; drawFrame();
            statusTxt.textContent = `已加载 ${n} 帧（${info.src_w}×${info.src_h}）。`;
            if (autoSwitchStudio) switchTab("studio");
            // 循环缝合开启时自动选窗：让预览与导出一致（后端 _build_from_state 有同样兜底）。
            // 高强度动作直接淡化全片会穿帮，先找首尾相位匹配的窗口再轻缝合。
            if (cfg.seam_blend_frames > 0 && cfg.auto_loop_window !== false && n >= 8) {
                const token = (studio.autoLoopToken = (studio.autoLoopToken || 0) + 1);
                api.fetchApi("/h3anim/auto_loop", {
                    method: "POST", headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ node_id: studio.nodeId, target_frames: 12, start_frame: 0, end_frame: -1 }),
                }).then((r) => r.json()).then((d) => {
                    if (token !== studio.autoLoopToken) return;   // 已被更新的加载取代
                    if (d.ok && Array.isArray(d.indices) && d.indices.length >= 4) {
                        cfg.sequence = d.indices.map((i) => ({ idx: i, dx: 0, dy: 0 }));
                        studio.cursor = 0; refreshStrips(); drawFrame(); syncConfig();
                        statusTxt.textContent = `已自动选取循环窗口 ${d.indices.length} 帧（首尾相位匹配）`;
                    }
                }).catch(() => {});
            }
        };

        ONE_NODES.set(String(node.id), (info) => loadPreviewInfo(info, true));
        const failHook = () => {
            let dirty = false;
            if (Array.isArray(cfg.batch_queue)) {
                cfg.batch_queue.forEach((it) => {
                    if (queueStatus.get(it) === "running") { queueStatus.set(it, "failed"); dirty = true; }
                });
            }
            if (dirty) renderQueue();
        };
        QUEUE_FAIL_HOOKS.add(failHook);

        btnPlay.onclick = () => { studio.playing = !studio.playing; btnPlay.textContent = studio.playing ? "⏸" : "▶"; };
        btnPrev.onclick = () => { studio.playing = false; btnPlay.textContent = "▶"; studio.cursor--; drawFrame(); };
        btnNext.onclick = () => { studio.playing = false; btnPlay.textContent = "▶"; studio.cursor++; drawFrame(); };
        btnOnion.onclick = () => { studio.onionSkin = !studio.onionSkin; btnOnion.classList.toggle("primary", studio.onionSkin); drawFrame(); };
        btnGuides.onclick = () => { studio.showGuides = !studio.showGuides; btnGuides.classList.toggle("green", studio.showGuides); drawFrame(); };

        const applyStride = (step) => {
            const n = studio.images.length; if (!n) return;
            const lo = cfg.sequence.length ? Math.min(...cfg.sequence.map((s) => s.idx)) : 0;
            const hi = cfg.sequence.length ? Math.max(...cfg.sequence.map((s) => s.idx)) : n - 1;
            const nxt = [];
            for (let i = lo; i <= hi; i += step) nxt.push({ idx: i, dx: 0, dy: 0 });
            cfg.sequence = nxt; studio.cursor = 0; refreshStrips(); drawFrame();
        };
        btnS1.onclick = () => applyStride(1);
        btnS2.onclick = () => applyStride(2);
        btnS3.onclick = () => applyStride(3);
        btnRev.onclick = () => { cfg.sequence.reverse(); refreshStrips(); drawFrame(); };
        btnPing.onclick = () => {
            if (cfg.sequence.length > 2) {
                cfg.sequence = cfg.sequence.concat(cfg.sequence.slice(1, -1).reverse().map((s) => ({ ...s })));
                refreshStrips(); drawFrame();
            }
        };
        btnAll.onclick = () => { cfg.sequence = studio.images.map((_, i) => ({ idx: i, dx: 0, dy: 0 })); refreshStrips(); drawFrame(); };
        btnClr.onclick = () => { cfg.sequence = []; refreshStrips(); };

        btnAutoLoop.onclick = async () => {
            if (!studio.images.length) return;
            const lo = cfg.sequence.length > 3 ? Math.min(...cfg.sequence.map((s) => s.idx)) : 0;
            const hi = cfg.sequence.length > 3 ? Math.max(...cfg.sequence.map((s) => s.idx)) : -1;
            const r = await api.fetchApi("/h3anim/auto_loop", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ node_id: studio.nodeId, target_frames: 12, start_frame: lo, end_frame: hi }),
            });
            const d = await r.json();
            if (d.ok && Array.isArray(d.indices)) {
                cfg.sequence = d.indices.map((i) => ({ idx: i, dx: 0, dy: 0 }));
                studio.cursor = 0; refreshStrips(); drawFrame();
            } else statusTxt.textContent = `自动循环失败：${d.error}（先生成或载入一条记录）`;
        };

        btnMvL.onclick = () => {
            const p = studio.activeSeqPos;
            if (p > 0 && p < cfg.sequence.length) {
                [cfg.sequence[p - 1], cfg.sequence[p]] = [cfg.sequence[p], cfg.sequence[p - 1]];
                studio.activeSeqPos = p - 1; studio.cursor = studio.activeSeqPos; refreshStrips(); drawFrame();
            }
        };
        btnMvR.onclick = () => {
            const p = studio.activeSeqPos;
            if (p >= 0 && p < cfg.sequence.length - 1) {
                [cfg.sequence[p], cfg.sequence[p + 1]] = [cfg.sequence[p + 1], cfg.sequence[p]];
                studio.activeSeqPos = p + 1; studio.cursor = studio.activeSeqPos; refreshStrips(); drawFrame();
            }
        };
        btnDup.onclick = () => {
            const p = studio.activeSeqPos;
            if (p >= 0 && p < cfg.sequence.length) { cfg.sequence.splice(p + 1, 0, { ...cfg.sequence[p] }); refreshStrips(); drawFrame(); }
        };
        btnDrop.onclick = () => {
            const p = studio.activeSeqPos;
            if (p >= 0 && p < cfg.sequence.length) { cfg.sequence.splice(p, 1); studio.activeSeqPos = Math.max(0, p - 1); studio.cursor = studio.activeSeqPos; refreshStrips(); drawFrame(); }
        };
        const nudge = (ddx, ddy) => {
            const it = cfg.sequence[studio.activeSeqPos]; if (!it) return;
            it.dx += ddx; it.dy += ddy; refreshStrips(); drawFrame();
        };
        btnNxL.onclick = () => nudge(-2, 0); btnNxR.onclick = () => nudge(2, 0);
        btnNyU.onclick = () => nudge(0, -2); btnNyD.onclick = () => nudge(0, 2);
        btnN0.onclick = () => { const it = cfg.sequence[studio.activeSeqPos]; if (!it) return; it.dx = 0; it.dy = 0; refreshStrips(); drawFrame(); };

        btnRematteNow.onclick = async () => {
            syncConfig();
            statusTxt.textContent = h3aT("Re-matting cached frames...");
            const r = await api.fetchApi("/h3anim/rematte", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ node_id: studio.nodeId, config: cfg }),
            });
            const d = await r.json();
            if (d.ok) loadPreviewInfo(d, true);
            else statusTxt.textContent = `重新抠像失败：${d.error}（检查抠像设置后重试）`;
        };

        const doExport = async (mirrored = false) => {
            syncConfig();
            const batchMode = Array.isArray(studio.batchItems) && studio.batchItems.length > 1;
            statusTxt.textContent = mirrored ? h3aT("Exporting mirrored copy...") : h3aT("Exporting...");
            const payload = { node_id: studio.nodeId, state: cfg, mirrored };
            if (batchMode) payload.items = "all";
            const r = await api.fetchApi("/h3anim/studio_export", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const d = await r.json();
            if (!d.ok) { statusTxt.textContent = `导出失败：${d.error}（检查输出路径与磁盘空间）`; return; }
            statusTxt.textContent = batchMode
                ? `✅ 已导出 ${d.count} 个标签组 → ${d.export_dir}`
                : `✅ 已保存 ${d.run_prefix}_sheet.png + JSON（${d.saved_count} 个文件）`;
        };
        btnExportNow.onclick = () => doExport(false);
        btnFootExp.onclick = () => doExport(false);
        btnExportMirrored.onclick = () => doExport(true);

        const runComfy = () => {
            if (!cfg.seed_locked) {
                cfg.seed = Math.floor(Math.random() * 1e14);
                inpSeed.value = cfg.seed;
            }
            if (cfg.reroll_damage && cfg.prompt_preset) compilePromptFromUI();
            syncConfig();
            if (Array.isArray(cfg.batch_queue) && cfg.batch_queue.length) {
                cfg.batch_queue.forEach((it) => queueStatus.set(it, "running"));
                renderQueue();
            }
            app.queuePrompt(0, 1);
        };
        btnFootRun.onclick = runComfy;
        btnSyncComfy.onclick = () => { syncConfig(); app.queuePrompt(0, 1); };

        node.addDOMWidget("h3anim_ui", "custom", root, {
            serialize: false, hideOnZoom: false, getMinHeight: () => 420,
        });
        node.setSize([610, 725]);

        const origExec = node.onExecuted;
        node.onExecuted = function (message) {
            if (origExec) origExec.apply(this, arguments);
            const info = message?.h3anim_one?.[0];
            if (info) {
                // 新生成完成：导航锚点回到"实时"，上一条 → 最新历史记录
                histNav.curId = null;
                navLabel.textContent = "当前：实时生成";
                ONE_NODES.set(String(node.id), (x) => loadPreviewInfo(x, true));
                loadPreviewInfo(info, true);
            }
        };

        const origRemoved = node.onRemoved;
        node.onRemoved = function () {
            if (studio.rafId) cancelAnimationFrame(studio.rafId);
            ONE_NODES.delete(String(node.id));
            QUEUE_FAIL_HOOKS.delete(failHook);
            if (origRemoved) origRemoved.apply(this, arguments);
        };
    },
});