# 《乱入一下》交互原型状态机与 AI 工作流

> 文档类型：H5 交互原型高保真实施规格  
> 日期：2026-07-25  
> 面向对象：产品、设计、前端、后端、AI Workflow、测试与大区赛评审  
> 本文范围：只定义状态、数据、接口、AI 工作流和评审验证方式，不直接修改原型代码。

> 本文中的“应”和“必须”是实施规格，不等于当前完成状态。当前 H5 已实现、未实现和平台模拟的边界见[能力边界与验证结果](../能力边界与验证结果.md)。

## 1. 结论先行

H5 原型应完整跑通一条主链：

> **普通 Feed → 原生分享面板 → 原生合拍 → AI 发现可接关系 → 用户选择接法 → 分屏相机引导 → AI 从实拍中选片并对齐 → 标准编辑 → 标准发布 → 回到普通 Feed → 陌生人异步续接。**

原型不创建独立“乱入广场”。日常流程里的陌生人续接也不投票。投票只存在于可选的“线下开房间挑战”支线。

技术上采用三层分离：

1. **交互状态机**保证评委每次操作都有确定反馈、可恢复、可回放；
2. **AI Workflow**把“找接点、生成可拍建议、选取最佳片段、生成编辑方案”拆成可观测节点；
3. **平台模拟层**明确模拟抖音 Feed、分享、发布与陌生人通知，不把 H5 演示冒充真实生产接入。

## 2. 产品与技术边界

### 2.1 本次原型必须证明什么

| 需要证明 | 评委能看到的证据 |
|---|---|
| AI 能看懂视频中“哪里还能接” | 原视频播放到具体时刻后，在腰线、视线、敲桌动作上出现不同接点 |
| AI 给出的不是抽象文案，而是可拍关系 | 每个接点有 1 秒动态预演和一句能照着做的拍摄指令 |
| 相机输入会改变结果 | 评委现场录制后，成片使用的确实是本次录制片段 |
| AI 会从长拍摄中搜索最佳片段 | 编辑页显示被选中的时间段和对齐锚点，可切换候选 |
| 合成保留明显边界 | 原作者与参与者仍处于两个可辨认画格，不生成同一伪背景 |
| 发布完成闭环 | 发布后回到模拟 Feed，新视频拥有作者、来源、允许合拍状态 |
| 陌生人可以继续扭曲上一版 | 触发异步续接后，普通消息通知出现，Feed 中可看到下一位加入的版本 |
| 线下局是独立支线 | 只有主动开房后才出现素材池、三版排列和投票 |

### 2.2 本次原型不宣称什么

| 能力 | 原型中的处理 |
|---|---|
| 读取用户当前正在刷的真实抖音 Feed | 使用团队自制或授权的模拟 Feed 素材 |
| 调起生产抖音分享面板、合拍器和发布页 | 高保真模拟其操作链路，不声称已接入生产 API |
| 自动替用户发布抖音作品 | H5 内模拟发布成功并写入本地演示 Feed |
| 真实陌生用户在互联网另一端即时加入 | 用可触发的异步模拟任务加入预置陌生人素材，并明确标为“演示续接” |
| 对任意公开视频稳定找到所有笑点 | 种子视频使用经过评测的 AI 结构化结果；自由上传能力按后端可用情况另行接入 |
| 无边界地把多人生成进同一场景 | 不做；明显分屏和裁切边界是产品语言 |

## 3. 系统总览

```mermaid
flowchart LR
    U["评委 / 用户"] --> H5["手机优先 H5"]
    H5 --> SM["交互状态机"]
    SM --> MEDIA["媒体采集与播放层"]
    SM --> API["原型 API 层"]
    API --> WF["AI Workflow 编排"]
    WF --> VISION["视觉 / 动作 / 声音分析"]
    WF --> MATCH["接点与片段匹配"]
    WF --> EDIT["编辑方案求解"]
    API --> RENDER["预览与视频渲染"]
    API --> STORE["素材、状态与血缘存储"]
    STORE --> SIM["平台与陌生人模拟器"]
    SIM --> SM
```

### 3.1 前端职责

- 模拟抖音 Feed、分享面板、合拍相机、编辑页和发布页；
- 管理视频播放时间、暂停和页面切换；
- 请求相机权限并完成真实录制；
- 播放原视频与相机预览；
- 渲染接点、幽灵轨迹、倒计时和触觉提示；
- 上传录制结果；
- 展示 AI 处理进度、候选片段和成片；
- 把发布结果写回演示 Feed；
- 展示模拟的陌生人续接通知；
- 支持评审重置和演示数据恢复。

### 3.2 后端职责

- 签发媒体上传地址；
- 接收视频分析任务；
- 编排 AI Workflow；
- 存储 `Opening`、`GrammarOption`、`Fragment`、`EditRecipe` 和 `Lineage`；
- 返回处理任务进度；
- 生成可播放预览；
- 生成发布对象；
- 安排异步陌生人续接演示；
- 创建和管理线下房间。

### 3.3 AI Workflow 职责

- 找视频中的视觉开放关系；
- 把关系转成三种可拍接法；
- 生成相机引导参数；
- 从用户录制中检索最佳短片段；
- 计算时间、方向、裁切和布局；
- 生成保留硬边界的编辑方案；
- 发布后再次分析新版本，发现下一轮接点；
- 在线下局中建立素材兼容图并排列三种版本。

## 4. 核心领域对象

### 4.1 `VideoAsset`

```ts
type VideoAsset = {
  id: string;
  source: "seed" | "camera" | "upload" | "simulated_stranger";
  ownerId: string;
  url: string;
  durationMs: number;
  width: number;
  height: number;
  audioUrl?: string;
  posterUrl: string;
  rightsLabel: "team_owned" | "authorized_demo";
  createdAt: string;
};
```

### 4.2 `Opening`

视频中可以被另一段视频继续解释的“开放接点”。

```ts
type Opening = {
  id: string;
  videoId: string;
  type:
    | "wrong_body"
    | "gaze_reveal"
    | "false_causality"
    | "object_handoff"
    | "action_relay"
    | "sound_reframe";
  startMs: number;
  endMs: number;
  anchor: { x: number; y: number };
  edge?: "top" | "right" | "bottom" | "left";
  motion?: { dx: number; dy: number; speed: number };
  beatMs?: number;
  evidence: Array<{
    kind: "pose" | "gaze" | "boundary" | "audio" | "object" | "rhythm";
    label: string;
    confidence: number;
  }>;
  uiCopy: string;
};
```

### 4.3 `GrammarOption`

同一个接点对应的一种可拍关系。

```ts
type GrammarOption = {
  id: string;
  openingId: string;
  label: string;
  mode: "literal" | "twist" | "continue";
  instruction: string;
  previewUrl: string;
  entryEdge: "top" | "right" | "bottom" | "left";
  actionVerb: string;
  countdownAnchorMs: number;
  expectedDurationMs: [number, number];
  guide: CaptureGuide;
};
```

### 4.4 `CaptureGuide`

```ts
type CaptureGuide = {
  layout: "left_right" | "top_bottom" | "grid_2x2";
  sourcePanel: [number, number, number, number];
  cameraPanel: [number, number, number, number];
  seam: {
    orientation: "vertical" | "horizontal";
    position: number;
    visible: true;
  };
  ghostPath?: Array<{ tMs: number; x: number; y: number }>;
  poseHints?: Array<{ tMs: number; keypoints: number[][] }>;
  hapticAtMs?: number[];
  onScreenCopy: string;
};
```

### 4.5 `Fragment`

从用户完整录制中切出的候选动作片段。

```ts
type Fragment = {
  id: string;
  videoId: string;
  startMs: number;
  endMs: number;
  subject: "person" | "hand" | "feet" | "pet" | "object";
  entryEdge?: "top" | "right" | "bottom" | "left";
  exitEdge?: "top" | "right" | "bottom" | "left";
  motion: { dx: number; dy: number; speed: number };
  actionVerb: string;
  peakMs: number;
  beatOffsetMs: number;
  compatibilityScore: number;
  surpriseScore: number;
};
```

### 4.6 `EditRecipe`

```ts
type EditRecipe = {
  id: string;
  sourceVideoId: string;
  captureVideoId: string;
  fragmentId: string;
  layout: "left_right" | "top_bottom" | "grid_2x2";
  sourceCrop: { x: number; y: number; width: number; height: number };
  captureCrop: { x: number; y: number; width: number; height: number };
  sourceOffsetMs: number;
  captureOffsetMs: number;
  captureSpeed: number;
  mirrorCapture: boolean;
  seamVisible: true;
  seamWidthPx: number;
  audioMix: {
    sourceGain: number;
    captureGain: number;
  };
  label: "best_sync" | "most_unexpected" | "best_for_continuation";
};
```

### 4.7 `Post` 与 `Lineage`

```ts
type Post = {
  id: string;
  authorId: string;
  videoUrl: string;
  posterUrl: string;
  caption: string;
  allowDuet: boolean;
  parentPostId?: string;
  rootPostId: string;
  contributionIndex: number;
  status: "draft" | "published";
  createdAt: string;
};

type Lineage = {
  rootPostId: string;
  nodes: Array<{
    postId: string;
    parentPostId?: string;
    authorId: string;
    contributionIndex: number;
  }>;
};
```

## 5. 主流程状态机

### 5.1 状态图

```mermaid
stateDiagram-v2
    [*] --> BOOTSTRAP
    BOOTSTRAP --> FEED_PLAYING: APP_READY

    FEED_PLAYING --> FEED_PAUSED: VIDEO_TAP
    FEED_PAUSED --> FEED_PLAYING: VIDEO_TAP
    FEED_PLAYING --> SHARE_SHEET: SHARE_TAP
    FEED_PAUSED --> SHARE_SHEET: SHARE_TAP
    SHARE_SHEET --> FEED_PLAYING: DISMISS
    SHARE_SHEET --> DUET_INITIALIZING: DUET_TAP

    DUET_INITIALIZING --> DUET_ANALYZING: CAMERA_READY
    DUET_ANALYZING --> OPENINGS_READY: OPENINGS_SUCCESS
    OPENINGS_READY --> GRAMMAR_CHOOSING: OPENING_SELECT
    GRAMMAR_CHOOSING --> CAPTURE_READY: GRAMMAR_SELECT

    CAPTURE_READY --> COUNTDOWN: RECORD_TAP
    COUNTDOWN --> RECORDING: COUNTDOWN_DONE
    COUNTDOWN --> CAPTURE_READY: CANCEL
    RECORDING --> CAPTURE_PROCESSING: RECORD_STOP
    CAPTURE_PROCESSING --> EDITING: MATCH_SUCCESS

    EDITING --> PUBLISH_FORM: NEXT_TAP
    EDITING --> CAPTURE_READY: RETAKE
    PUBLISH_FORM --> PUBLISHING: PUBLISH_TAP
    PUBLISH_FORM --> EDITING: BACK
    PUBLISHING --> PUBLISHED_FEED: PUBLISH_SUCCESS

    PUBLISHED_FEED --> CONTINUATION_PENDING: SIMULATION_SCHEDULED
    CONTINUATION_PENDING --> CONTINUATION_NOTICE: CONTINUATION_READY
    CONTINUATION_NOTICE --> CONTINUED_FEED: NOTICE_TAP
    CONTINUED_FEED --> SHARE_SHEET: SHARE_TAP

    DUET_INITIALIZING --> ERROR_RECOVERABLE: CAMERA_ERROR
    DUET_ANALYZING --> ERROR_RECOVERABLE: ANALYSIS_ERROR
    CAPTURE_PROCESSING --> ERROR_RECOVERABLE: MATCH_ERROR
    PUBLISHING --> ERROR_RECOVERABLE: PUBLISH_ERROR
    ERROR_RECOVERABLE --> FEED_PLAYING: RESET_FLOW
```

### 5.2 主流程状态表

| 状态 ID | 页面 / 状态 | 进入事件 | 用户唯一主操作 | 界面反馈 | 状态数据 |
|---|---|---|---|---|---|
| `BOOTSTRAP` | 初始化 | `APP_OPEN` | 无 | 黑底加载，不展示骨架假 Feed | 读取演示会话、Feed、功能开关 |
| `FEED_PLAYING` | 普通 Feed 播放 | `APP_READY` / `PUBLISH_SUCCESS` | 分享或上下滑 | 全屏 9:16 视频、原生操作列 | `activePostId`, `playheadMs` |
| `FEED_PAUSED` | Feed 暂停 | `VIDEO_TAP` | 再点播放或分享 | 保留原帧，不显示 AI 提示 | `playheadMs` |
| `SHARE_SHEET` | 原生式分享面板 | `SHARE_TAP` | 合拍 | 底部抽屉；合拍保持普通样式 | `sourcePostId` |
| `DUET_INITIALIZING` | 合拍相机初始化 | `DUET_TAP` | 等待 | 原视频仍可见；相机区域进入准备状态 | 权限、媒体流、视频元数据 |
| `DUET_ANALYZING` | AI 正在找可接关系 | `CAMERA_READY` | 可继续等待或返回 | 轻量文案“正在看这一段哪里还能接” | `analysisJobId` |
| `OPENINGS_READY` | 接点可选 | `OPENINGS_SUCCESS` | 点一个接点 | 原视频上 2–3 个小圆点与短轨迹 | `openings[]` |
| `GRAMMAR_CHOOSING` | 接法带 | `OPENING_SELECT` | 点一段动态预演 | 底部三段：接住 / 拐弯 / 继续乱 | `selectedOpeningId`, `grammarOptions[]` |
| `CAPTURE_READY` | 分屏相机待拍 | `GRAMMAR_SELECT` | 录制 | 原片 / 相机明显分屏；幽灵轨迹待机 | `captureGuide`, `mediaStream` |
| `COUNTDOWN` | 节拍倒计时 | `RECORD_TAP` | 取消 | 3、2、1 与原视频时间线同步 | `countdownStartAt` |
| `RECORDING` | 录制中 | `COUNTDOWN_DONE` | 停止 | 录制环、原片循环、接点闪光 / 震动 | `recordedChunks`, `recordingMs` |
| `CAPTURE_PROCESSING` | AI 找最佳片段 | `RECORD_STOP` | 等待 | 原生预览上方小进度：“找最能接上的 1–2 秒” | `captureVideoId`, `matchJobId` |
| `EDITING` | 标准编辑页 | `MATCH_SUCCESS` | 下一步 | 成片预览；小胶囊“AI 已选最佳 1.6 秒” | `recipes[]`, `selectedRecipeId` |
| `PUBLISH_FORM` | 标准发布页 | `NEXT_TAP` | 发布 | 封面、文案、可见范围、允许合拍；来源行 | `draftPost` |
| `PUBLISHING` | 发布中 | `PUBLISH_TAP` | 等待 | 原生发布进度，防止重复提交 | `idempotencyKey` |
| `PUBLISHED_FEED` | 发布后 Feed | `PUBLISH_SUCCESS` | 继续刷或打开来源 | 新视频成为普通 Feed 作品 | `publishedPostId` |
| `CONTINUATION_PENDING` | 等待陌生人演示续接 | `SIMULATION_SCHEDULED` | 正常使用 | 无专门页面，后台计时 | `continuationScenarioId` |
| `CONTINUATION_NOTICE` | 普通消息通知 | `CONTINUATION_READY` | 看续接作品 | “@路过的阿K 合拍了你的作品” | `continuationPostId` |
| `CONTINUED_FEED` | 陌生人续接后的普通 Feed | `NOTICE_TAP` | 分享 / 合拍 | 2×2 或三格成片，胶囊“接自 4 人” | `lineage`, `activePostId` |
| `ERROR_RECOVERABLE` | 可恢复错误 | 任一处理失败 | 重试或重置 | 人话说明发生什么，不伪造成功结果 | `errorCode`, `retryTarget` |

## 6. 事件与转移合同

| 事件 | 来源 | 前置条件 | 状态变化 | 主要副作用 |
|---|---|---|---|---|
| `APP_OPEN` | 浏览器 | 无 | → `BOOTSTRAP` | 建立匿名演示会话 |
| `APP_READY` | 初始化服务 | Feed 数据完成 | → `FEED_PLAYING` | 自动播放第一条种子视频 |
| `SHARE_TAP` | 用户 | 当前有激活视频 | → `SHARE_SHEET` | 暂停视频并记住时间点 |
| `DUET_TAP` | 用户 | 种子视频允许合拍 | → `DUET_INITIALIZING` | 请求相机、预载原视频 |
| `CAMERA_READY` | 浏览器媒体层 | 权限成功且流可用 | → `DUET_ANALYZING` | 发起或读取接点分析 |
| `OPENINGS_SUCCESS` | AI Workflow | 返回至少一个 `Opening` | → `OPENINGS_READY` | 画面绑定接点到正确时间点 |
| `OPENING_SELECT` | 用户 | 接点在当前播放时间可见 | → `GRAMMAR_CHOOSING` | 请求接法列表 |
| `GRAMMAR_SELECT` | 用户 | 选中接法 | → `CAPTURE_READY` | 创建 `CaptureGuide` |
| `RECORD_TAP` | 用户 | 相机可用、存储空间可写 | → `COUNTDOWN` | 原片跳至引导起点 |
| `COUNTDOWN_DONE` | 定时器 | 用户未取消 | → `RECORDING` | 启动 MediaRecorder |
| `RECORD_STOP` | 用户 / 最大时长 | 已录制至少 2 秒 | → `CAPTURE_PROCESSING` | 上传本次录制 |
| `MATCH_SUCCESS` | AI Workflow | 至少一个可用 `EditRecipe` | → `EDITING` | 预取前三个预览 |
| `RECIPE_SELECT` | 用户 | 编辑页 | 保持 `EDITING` | 切换最佳 / 最意外 / 可继续 |
| `NEXT_TAP` | 用户 | 已有可播放预览 | → `PUBLISH_FORM` | 生成草稿文案和来源 |
| `PUBLISH_TAP` | 用户 | 文案通过本地校验 | → `PUBLISHING` | 创建演示 Post |
| `PUBLISH_SUCCESS` | API | Post 已持久化 | → `PUBLISHED_FEED` | 写入 Feed，排期模拟续接 |
| `CONTINUATION_READY` | 模拟器 | 指定延迟到达 | → `CONTINUATION_NOTICE` | 生成普通消息通知 |
| `NOTICE_TAP` | 用户 | 续接 Post 存在 | → `CONTINUED_FEED` | 加载下一版和来源血缘 |
| `RESET_FLOW` | 用户 / 评审工具 | 任意状态 | → `FEED_PLAYING` | 清除会话内草稿，恢复种子数据 |

### 6.1 转移守卫

```ts
const guards = {
  canStartDuet: ({ sourcePost }) => sourcePost.allowDuet === true,
  hasOpenings: ({ openings }) => openings.length > 0,
  canRecord: ({ mediaStream, selectedGrammar }) =>
    Boolean(mediaStream && selectedGrammar),
  hasMinimumTake: ({ recordingMs }) => recordingMs >= 2000,
  canEdit: ({ recipes }) => recipes.some((r) => r.previewUrl),
  canPublish: ({ draft }) =>
    draft.caption.trim().length > 0 && draft.videoUrl.length > 0,
};
```

### 6.2 幂等性

- 每次发布生成 `publish:{sessionId}:{draftId}`；
- 相同幂等键只能创建一个演示 Post；
- `CONTINUATION_READY` 对同一 `scenarioId` 只能创建一次；
- 评审重置会建立新的 `sessionId`，不会污染下一位评委。

## 7. 主流程的逐屏反馈

### 7.1 Feed

**不新增能力入口。**

- 视频自动播放；
- 分享、合拍、点赞等为高保真演示交互；
- 原始种子视频文案：

  > “被领导突然点名，先别慌。最重要的是保持镇定。”

- 评委点分享后才进入本产品能力。

### 7.2 分享与合拍

- 使用标准底部分享抽屉；
- “合拍”是唯一进入本主链的操作；
- 点击后保留原视频当前作品 ID，不把评委带到独立首页。

### 7.3 AI 接点

种子视频预置三类可验证接点：

| 接点 | 时间 | AI 证据 | 屏内文案 |
|---|---:|---|---|
| 错位身体 | 2.40 秒 | 腰部位于画面下缘、下半身被裁切、台词“保持镇定” | “她的下半身已经提离职” |
| 视线受害者 | 3.10 秒 | 头部向右转、视线落在右侧空白 | “右边欠一个被瞪的人” |
| 错误因果 | 4.00 秒 | 手指敲桌、声音出现清晰瞬态峰值 | “这一敲像在启动怪东西” |

接点仅在对应时间范围附近显示。评委拖动或播放到该时刻时，接点位置应跟随画面坐标。

### 7.4 接法

默认选择“错位身体”，返回：

| 模式 | 预演文案 | 拍摄动作 |
|---|---|---|
| `literal` | 给她一双过度努力的腿 | 从上边界接腰，台词“稳住”后开始跑 |
| `twist` | 给她一双已经离职的鸭脚蹼 | 只拍腿，动作从慢到疯狂 |
| `continue` | 腿跑完再把动力传到右边 | 跑动后向右踢出，给下一位留下接点 |

每个接法用短动态预演表示，不显示模型参数。

### 7.5 拍摄

- 原作者画面在上，实时相机在下；
- 横向硬边界始终可见；
- 相机中只显示：
  - 原片循环；
  - 腰线对齐区域；
  - “稳住”节拍倒计时；
  - 用户腿部幽灵参考；
  - 标准录制按钮。
- 原片说到“稳住”后 100ms 触发触觉；
- 最大录制时长 10 秒；
- 录制停止后立刻进入处理，不要求用户手动裁 0.1 秒。

### 7.6 编辑

系统返回三种 `EditRecipe`：

| 方案 | 排序目标 | 演示文案 |
|---|---|---|
| `best_sync` | 动作与“稳住”的时刻最吻合 | 最顺 |
| `most_unexpected` | 鸭脚蹼加速最夸张 | 最离谱 |
| `best_for_continuation` | 结尾留有向右踢的动作 | 还能继续 |

编辑页仍使用普通视频预览和下一步按钮。AI 只新增小胶囊：

> “已对齐：‘稳住’后 0.1 秒开始跑”

### 7.7 发布

草稿自动建议：

```text
老师讲得很好，腿有自己的职业规划。#合拍
```

来源行：

```text
合拍自 @小满今天不加班 · 第 2 棒
```

用户仍需亲自点发布。发布完成后回到普通 Feed。

### 7.8 陌生人续接

演示续接分两次到达：

1. `+20s`：陌生人把右侧边界当门，原作者一瞥就躲回去；
2. `+40s`：另一位陌生人摇手柄，错误地“驱动”下方鸭脚蹼腿。

最终 Feed 为 2×2 明显硬边界画面：

- 左上：原作者镇定讲话；
- 左下：评委录制的鸭脚蹼腿疯狂逃跑；
- 右上：陌生人把边界当门躲眼神；
- 右下：陌生人摇手柄制造错误因果。

页面仍是普通 Feed，只出现小胶囊：

> “接自 4 人 · 还能合拍”

## 8. AI Workflow

### 8.1 总流程

```mermaid
flowchart TD
    A["W1 媒体接入"] --> B["W2 抽帧、镜头、音频预处理"]
    B --> C["W3 主体检测与跨帧跟踪"]
    C --> D["W4 姿态、视线、光流、边界与节拍特征"]
    D --> E["W5 开放关系候选生成"]
    E --> F["W6 视觉证据重排与去重"]
    F --> G["W7 三种可拍接法生成"]
    G --> H["W8 相机引导编译"]
    H --> I["用户真实拍摄"]
    I --> J["W9 用户视频动作切片"]
    J --> K["W10 接点-片段双向匹配"]
    K --> L["W11 编辑方案求解"]
    L --> M["W12 预览渲染"]
    M --> N["用户确认与发布"]
    N --> O["W13 血缘写入与新接点发现"]
```

### 8.2 节点规格

| 节点 | 输入 | 处理 | 输出 | 可观测证据 |
|---|---|---|---|---|
| `W1` 媒体接入 | 视频 URL / 上传文件 | 校验格式、时长、尺寸，生成媒体 ID | `VideoAsset` | 媒体元信息 |
| `W2` 预处理 | `VideoAsset` | 抽帧、音轨、波形、关键帧、镜头边界 | 帧序列、音频特征 | 帧数、音频峰值 |
| `W3` 检测跟踪 | 帧序列 | 人、手、脚、宠物、物件检测和跟踪 | 时空主体轨迹 | 轨迹叠层 |
| `W4` 特征提取 | 主体轨迹、音频 | 姿态、视线、光流、穿越边界、节拍 | `VisualFeatures` | 关键点、向量、边界事件 |
| `W5` 开放关系 | 特征 | 规则召回 + 多模态模型解释 | `OpeningCandidate[]` | 候选及来源证据 |
| `W6` 重排去重 | 候选 | 可拍性、可读性、意外度、时长重排 | `Opening[]` | Top 3 排序 |
| `W7` 接法生成 | `Opening` | 生成直译、拐弯、继续三种动作合同 | `GrammarOption[]` | 指令与动态预演 |
| `W8` 引导编译 | `GrammarOption` | 计算布局、幽灵轨迹、倒计时、触觉点 | `CaptureGuide` | JSON 引导参数 |
| `W9` 动作切片 | 用户录制 | 检测动作段、进入 / 离开、峰值和节拍 | `Fragment[]` | 候选时间段 |
| `W10` 双向匹配 | `Opening`, `Fragment[]` | 动作、方向、时序、轮廓和意外度评分 | 排序后的片段 | 评分明细 |
| `W11` 编辑求解 | 最佳片段、原视频 | 裁切、镜像、变速、偏移、音量和硬边界布局 | `EditRecipe[]` | 三份方案 |
| `W12` 预览渲染 | `EditRecipe` | 低清快速预览、高清发布渲染 | 视频 URL | 可播放 MP4 |
| `W13` 血缘与再分析 | 发布 Post | 写入父子关系，对新版本再找接点 | `Lineage`, `Opening[]` | 第几棒与下一接点 |

### 8.3 模型与工具建议

| 任务 | 建议能力 |
|---|---|
| 人物 / 手 / 脚 / 物件检测 | RT-DETR、YOLO 系列或等价检测器 |
| 视频跟踪 | ByteTrack、BoT-SORT 或等价方案 |
| 姿态和手部关键点 | MediaPipe、RTMPose 或等价方案 |
| 视线和头部朝向 | 头部姿态估计 + 多模态模型复核 |
| 光流和运动轨迹 | 轻量光流模型或稠密光流 |
| 声音和节拍 | 音频瞬态、节拍检测 |
| 开放关系解释 | 视觉大模型输出受 Schema 约束的 JSON |
| 动作片段检索 | 结构化特征 + 视频向量召回 + 规则重排 |
| 编辑与渲染 | FFmpeg filter graph / 等价服务端渲染 |

### 8.4 工作流运行模式

| 模式 | 用途 | 行为 |
|---|---|---|
| `demo_cached` | 非现场评审默认 | 种子视频读取经 AI 跑出的缓存结果；用户录制仍真实进入片段选择与预览 |
| `live_ai` | 有稳定后端时启用 | 原视频和用户录制均执行完整 W1–W13 |
| `inspection` | 技术评审 | UI 不变，但可打开节点追踪，查看输入摘要、输出 Schema、耗时和模型版本 |

`demo_cached` 必须在技术说明中明确写“种子视频分析结果缓存”，不能伪装为每次都重新推理。

## 9. 模拟数据

### 9.1 Feed 数据

```json
{
  "posts": [
    {
      "id": "post_seed_stable_001",
      "author": {
        "id": "user_xiaoman",
        "name": "小满今天不加班",
        "avatarUrl": "/demo/avatars/xiaoman.webp"
      },
      "videoId": "seed_stable_meeting_v1",
      "caption": "如何做一个情绪稳定的成年人",
      "allowDuet": true,
      "likeCount": 82341,
      "commentCount": 2346,
      "shareCount": 11279
    }
  ]
}
```

### 9.2 接点数据

```json
{
  "videoId": "seed_stable_meeting_v1",
  "analysisMode": "demo_cached",
  "openings": [
    {
      "id": "opening_wrong_body",
      "type": "wrong_body",
      "startMs": 2000,
      "endMs": 2800,
      "anchor": { "x": 0.51, "y": 0.78 },
      "edge": "bottom",
      "beatMs": 2400,
      "uiCopy": "她的下半身已经提离职"
    },
    {
      "id": "opening_gaze_door",
      "type": "gaze_reveal",
      "startMs": 2750,
      "endMs": 3500,
      "anchor": { "x": 0.82, "y": 0.31 },
      "edge": "right",
      "uiCopy": "右边欠一个被瞪的人"
    },
    {
      "id": "opening_table_switch",
      "type": "false_causality",
      "startMs": 3650,
      "endMs": 4400,
      "anchor": { "x": 0.62, "y": 0.66 },
      "beatMs": 4000,
      "uiCopy": "这一敲像在启动怪东西"
    }
  ]
}
```

### 9.3 用户录制的演示预期

| 字段 | 值 |
|---|---|
| 用户录制 | 2–10 秒真实相机视频 |
| 默认主体 | 腰以下 / 腿部 |
| 最佳片段期望 | 1.2–2.2 秒 |
| 关键锚点 | 原作者说“稳住”后的 0–200ms |
| 允许变换 | 裁切、镜像、0.85–1.15 倍变速 |
| 不做 | 无缝抠像、背景融合、替换人物 |
| 默认布局 | 上下分屏，硬边界 2–4px |

### 9.4 陌生人续接数据

```json
{
  "scenarioId": "continuation_absurd_chain_v1",
  "steps": [
    {
      "delayMs": 20000,
      "authorId": "user_lin",
      "assetId": "stranger_hide_behind_seam",
      "grammar": "gaze_reveal",
      "caption": "她看过来，我先关门"
    },
    {
      "delayMs": 40000,
      "authorId": "user_zhou",
      "assetId": "stranger_hand_crank",
      "grammar": "false_causality",
      "caption": "找到腿的动力来源了"
    }
  ]
}
```

## 10. 真实能力与模拟边界矩阵

| 环节 | H5 原型目标 | 数据状态 | 展示标签 | 正式产品对应 |
|---|---|---|---|---|
| Feed 播放 | 真实播放本地 / CDN 视频 | 自有 / 授权种子 | 演示 Feed | 抖音生产 Feed |
| 分享面板 | 真实 H5 交互 | 模拟平台 UI | 原型内无额外标签 | 抖音原生分享 |
| 合拍入口 | 真实状态转移 | 模拟平台入口 | 原型说明页标注 | 抖音原生合拍 |
| 接点分析 | 缓存或实时 AI JSON | 种子有真值 | 技术面板标模式 | 平台视觉模型 |
| 动态接法 | 真实按接点生成 / 读取 | 模板 + 结构化数据 | 无需标注 | AI 生成拍法 |
| 相机拍摄 | 浏览器真实相机和录制 | 评委现场输入 | 无需标注 | 抖音相机 |
| 幽灵引导 | 真实按时间线执行 | `CaptureGuide` | 无需标注 | 合拍拍摄辅助 |
| 最佳片段 | 实时算法或预计算规则重排 | 评委录制 | 技术面板标模式 | 视频动作检索 |
| 编辑预览 | 真实播放合成预览 | 当前录制 + 种子 | 无需标注 | 抖音编辑器 |
| 发布 | 写入演示数据库 / 会话 Feed | 模拟平台发布 | 成功页写“已发布到演示 Feed” | 真实抖音发布 |
| 陌生人续接 | 预置素材按延迟触发 | 明确演示数据 | 通知详情写“演示续接” | 真实用户异步合拍 |
| 血缘 | 真实保存父子 Post | 演示会话内真实 | 无需标注 | 生产视频来源关系 |
| 线下房间 | 真实房间状态机 | 单机 / 多标签页模拟 | 原型说明页标注 | 多人实时房间 |

## 11. API 草案

### 11.1 会话与 Feed

#### `POST /api/demo/sessions`

```json
{
  "scenario": "absurd_office_duet_v1",
  "analysisMode": "demo_cached"
}
```

响应：

```json
{
  "sessionId": "sess_01J...",
  "featureFlags": {
    "cameraCapture": true,
    "liveAnalysis": false,
    "roomMode": true,
    "inspectionPanel": true
  }
}
```

#### `GET /api/feed?sessionId={sessionId}`

返回演示 Feed 的 `Post[]`。

### 11.2 接点分析

#### `POST /api/videos/{videoId}/openings:analyze`

请求：

```json
{
  "sessionId": "sess_01J...",
  "mode": "demo_cached",
  "maxOpenings": 3
}
```

响应：

```json
{
  "jobId": "job_openings_001",
  "status": "queued"
}
```

#### `GET /api/jobs/{jobId}`

```json
{
  "jobId": "job_openings_001",
  "status": "succeeded",
  "progress": 1,
  "result": {
    "openings": []
  },
  "trace": {
    "workflowVersion": "openings-v1",
    "mode": "demo_cached",
    "durationMs": 240
  }
}
```

### 11.3 接法

#### `GET /api/openings/{openingId}/grammar-options`

响应 `GrammarOption[]`。

#### `POST /api/capture-guides`

请求：

```json
{
  "sessionId": "sess_01J...",
  "openingId": "opening_wrong_body",
  "grammarOptionId": "grammar_duck_feet_twist"
}
```

响应 `CaptureGuide`。

### 11.4 录制与上传

#### `POST /api/uploads`

```json
{
  "sessionId": "sess_01J...",
  "contentType": "video/webm",
  "purpose": "duet_capture"
}
```

响应：

```json
{
  "uploadId": "upload_001",
  "uploadUrl": "https://signed-upload.example/...",
  "expiresAt": "2026-07-25T12:30:00+08:00"
}
```

#### `POST /api/captures`

```json
{
  "sessionId": "sess_01J...",
  "uploadId": "upload_001",
  "openingId": "opening_wrong_body",
  "grammarOptionId": "grammar_duck_feet_twist",
  "durationMs": 7230
}
```

响应：

```json
{
  "captureId": "capture_001",
  "matchJobId": "job_match_001"
}
```

### 11.5 匹配与预览

#### `POST /api/matches`

```json
{
  "captureId": "capture_001",
  "openingId": "opening_wrong_body",
  "limit": 3
}
```

#### `POST /api/previews`

```json
{
  "sessionId": "sess_01J...",
  "recipeId": "recipe_best_sync_001",
  "quality": "preview"
}
```

响应：

```json
{
  "previewId": "preview_001",
  "status": "ready",
  "videoUrl": "/demo/renders/preview_001.mp4"
}
```

### 11.6 发布与续接

#### `POST /api/posts`

请求：

```json
{
  "sessionId": "sess_01J...",
  "recipeId": "recipe_best_sync_001",
  "caption": "老师讲得很好，腿有自己的职业规划。#合拍",
  "allowDuet": true,
  "parentPostId": "post_seed_stable_001",
  "idempotencyKey": "publish:sess_01J:draft_001"
}
```

响应：

```json
{
  "post": {
    "id": "post_user_branch_002",
    "status": "published",
    "contributionIndex": 2
  },
  "feedInsertion": {
    "position": 0
  }
}
```

#### `POST /api/demo/continuations`

```json
{
  "sessionId": "sess_01J...",
  "postId": "post_user_branch_002",
  "scenarioId": "continuation_absurd_chain_v1"
}
```

响应：

```json
{
  "scheduled": true,
  "events": [
    { "afterMs": 20000, "type": "CONTINUATION_READY" },
    { "afterMs": 40000, "type": "CONTINUATION_READY" }
  ]
}
```

#### `GET /api/posts/{postId}/lineage`

返回 `Lineage`，但日常 Feed 只展示轻量来源，不默认展示树图。

## 12. 可选线下局状态机

### 12.1 独立入口

线下局只能由用户从中央创作按钮主动选择“开个乱入局”进入，不影响主流程。

### 12.2 状态图

```mermaid
stateDiagram-v2
    [*] --> ROOM_CONFIG
    ROOM_CONFIG --> ROOM_LOBBY: ROOM_CREATE
    ROOM_LOBBY --> ROOM_CAPTURE: START_ROUND
    ROOM_CAPTURE --> ROOM_COLLECTING: CLIP_SUBMIT
    ROOM_COLLECTING --> ROOM_COMPOSING: ENOUGH_CLIPS
    ROOM_COMPOSING --> ROOM_VOTING: VERSIONS_READY
    ROOM_VOTING --> ROOM_PUBLISH_FORM: VOTE_CLOSE
    ROOM_PUBLISH_FORM --> ROOM_PUBLISHED: PUBLISH_SUCCESS
    ROOM_PUBLISHED --> [*]
```

### 12.3 状态表

| 状态 | 画面 | 主操作 | 数据 |
|---|---|---|---|
| `ROOM_CONFIG` | 房间主题、每人时长、截止条件 | 创建房间 | `RoomConfig` |
| `ROOM_LOBBY` | 房间码、二维码、成员头像 | 开始本局 | `members[]` |
| `ROOM_CAPTURE` | 原生相机、当前宽松提示 | 拍摄 | `localClip` |
| `ROOM_COLLECTING` | 每人一格素材到达状态 | 提交 | `roomClips[]` |
| `ROOM_COMPOSING` | AI 建立“谁能接谁”关系 | 等待 | `compatibilityGraph` |
| `ROOM_VOTING` | 最顺 / 最离谱 / 全员三版 | 投一票 | `candidateVersions[]`, `votes[]` |
| `ROOM_PUBLISH_FORM` | 获胜版进入标准发布页 | 发布 | `winnerVersionId` |
| `ROOM_PUBLISHED` | 回到普通 Feed | 完成 | `postId` |

### 12.4 线下局 AI Workflow

```mermaid
flowchart LR
    A["多人视频池"] --> B["每条视频动作切片"]
    B --> C["生成 Fragment 签名"]
    C --> D["两两匹配可接关系"]
    D --> E["兼容图"]
    E --> F["路径 / 画格组合搜索"]
    F --> G["最顺版"]
    F --> H["最离谱版"]
    F --> I["全员版"]
    G --> J["参与者投票"]
    H --> J
    I --> J
    J --> K["获胜版进入标准发布"]
```

### 12.5 线下局 API

| 方法与路径 | 用途 |
|---|---|
| `POST /api/rooms` | 创建房间 |
| `POST /api/rooms/{roomId}/join` | 加入房间 |
| `POST /api/rooms/{roomId}/clips` | 提交素材 |
| `POST /api/rooms/{roomId}/compose` | 生成三版 |
| `GET /api/rooms/{roomId}/versions` | 获取候选版本 |
| `POST /api/rooms/{roomId}/votes` | 投票 |
| `POST /api/rooms/{roomId}/publish` | 将获胜版送入标准发布 |

## 13. 状态持久化与演示重置

### 13.1 会话内持久化

| 数据 | 存储建议 | 生命周期 |
|---|---|---|
| 当前状态机状态 | 前端内存 + `sessionStorage` | 当前标签页 |
| 已选接点和接法 | `sessionStorage` | 当前演示会话 |
| 用户录制 Blob | IndexedDB / 上传后服务端对象存储 | 会话结束后可清理 |
| 草稿和发布 Post | 演示数据库或服务端会话 | 当前评委会话 |
| 陌生人续接事件 | 服务端定时任务 / 前端演示定时器 | 当前评委会话 |
| 房间素材 | 服务端房间存储 | 房间结束后清理 |

### 13.2 评审重置

提供不干扰普通用户的评审入口，例如 URL 参数：

```text
?demo=1&scenario=absurd_office_duet_v1
```

评审工具只包含：

- 重新开始；
- 跳到指定状态；
- 触发下一位陌生人续接；
- 切换 `demo_cached` / `live_ai`；
- 打开 AI 节点追踪。

这些控制不出现在正常用户主界面。

## 14. 错误状态与界面反馈

| 错误 | 状态 | 用户看到什么 | 可执行动作 |
|---|---|---|---|
| 相机权限未授予 | `ERROR_RECOVERABLE` | “相机还没打开，允许后才能拍这一格” | 重新授权 / 返回 Feed |
| 接点分析超时 | `ERROR_RECOVERABLE` | “这一段还没看完，重试一次” | 重试 / 返回 |
| 录制不足 2 秒 | 保持 `CAPTURE_READY` | “再拍长一点，至少完成一次动作” | 重拍 |
| 未找到匹配片段 | `ERROR_RECOVERABLE` | “这次动作没碰到接点，再照幽灵轨迹拍一次” | 重拍 |
| 预览渲染失败 | `ERROR_RECOVERABLE` | “预览没接出来，原视频和录制都已保留” | 重试渲染 |
| 发布重复点击 | 保持 `PUBLISHING` | 按钮加载且不可重复点击 | 等待 |
| 续接演示任务丢失 | `PUBLISHED_FEED` | 不制造假通知 | 评审工具重新触发 |

错误处理原则：**不使用预置成功视频冒充评委本次录制结果。**

## 15. 埋点与原型指标

| 事件名 | 何时记录 | 关键属性 |
|---|---|---|
| `feed_video_view` | 种子视频曝光 | `postId`, `watchMs` |
| `share_open` | 打开分享面板 | `postId`, `playheadMs` |
| `duet_start` | 点击合拍 | `sourcePostId` |
| `openings_shown` | 接点出现 | `count`, `analysisMode`, `latencyMs` |
| `opening_selected` | 选中接点 | `openingId`, `type` |
| `grammar_selected` | 选中接法 | `grammarOptionId`, `mode` |
| `capture_started` | 开始录制 | `guideId` |
| `capture_completed` | 停止录制 | `durationMs` |
| `match_completed` | 返回片段 | `fragmentCount`, `latencyMs` |
| `recipe_selected` | 切换方案 | `recipeId`, `label` |
| `publish_completed` | 发布到演示 Feed | `postId`, `allowDuet` |
| `continuation_opened` | 打开陌生人续接 | `continuationPostId`, `contributionIndex` |
| `room_created` | 创建线下局 | `roomId` |
| `room_vote_cast` | 线下投票 | `versionId` |

核心漏斗：

```text
合拍进入
→ 接点被选择
→ 开始拍摄
→ 完成拍摄
→ 采用 AI 方案
→ 发布
→ 被陌生人继续合拍
```

## 16. 评审可验证点

### 16.1 产品体验验证

| 编号 | 评委操作 | 预期证据 |
|---:|---|---|
| V1 | 从普通 Feed 点分享、再点合拍 | 没有跳到独立广场，原视频 ID 被保留 |
| V2 | 等待 AI 分析 | 三个接点出现在正确时间和位置 |
| V3 | 分别点三个接点 | 接法内容随接点改变，不是同一模板换标题 |
| V4 | 选择“错位身体” | 相机变成上下分屏，腰线幽灵和节拍出现 |
| V5 | 现场拍一段腿部动作 | 处理后的成片能辨认出评委本次录制内容 |
| V6 | 在编辑页切换三种方案 | 起止点、速度或结尾开放关系确实改变 |
| V7 | 检查成片 | 原作者与参与者画面边界清楚，没有生成同一假背景 |
| V8 | 正常发布 | H5 明确提示“已发布到演示 Feed”，并返回普通 Feed |
| V9 | 触发陌生人续接 | 普通消息通知出现，最终 Feed 增加第三 / 第四格 |
| V10 | 查看来源 | 能看到父作品、作者和第几棒，但首屏不强迫看树图 |
| V11 | 重新开始 | 种子数据和流程恢复，前一评委录制不污染本会话 |

### 16.2 AI 技术验证

| 编号 | 验证对象 | 检查内容 |
|---:|---|---|
| A1 | `Opening` | 时间、位置、类型和证据字段完整 |
| A2 | `GrammarOption` | 三种接法指令、动态预演、拍摄边界不同 |
| A3 | `CaptureGuide` | 原片布局、相机布局、幽灵轨迹和触觉时间可复现 |
| A4 | `Fragment` | 录制视频被切成多个候选，而非直接使用固定片段 |
| A5 | 匹配排序 | `compatibilityScore` 与 `surpriseScore` 可查看 |
| A6 | `EditRecipe` | 裁切、镜像、速度、偏移、音量和边界参数齐全 |
| A7 | 渲染结果 | 预览 URL 对应当前 `recipeId` 与当前录制 |
| A8 | `Lineage` | 发布 Post 有明确父节点、根节点和第几棒 |
| A9 | 模式标识 | 技术面板明确展示 `demo_cached` 或 `live_ai` |
| A10 | 工作流追踪 | 每个 W1–W13 节点有状态、耗时、模型 / 版本和输出摘要 |

### 16.3 线下局验证

| 编号 | 评委操作 | 预期证据 |
|---:|---|---|
| R1 | 创建房间并扫码 / 多标签页加入 | 成员状态一致 |
| R2 | 至少提交三段视频 | 素材池显示真实上传者和时长 |
| R3 | 请求排列组合 | 返回最顺、最离谱、全员三版 |
| R4 | 投票 | 票数更新，获胜版唯一 |
| R5 | 发布获胜版 | 仍进入标准发布页并回普通 Feed |

## 17. 验收清单

### 17.1 状态机

- [ ] 所有主流程状态均可通过用户操作进入；
- [ ] 浏览器后退不会造成相机或录制泄漏；
- [ ] 重复点击发布不会生成两条 Post；
- [ ] 刷新后能恢复当前演示会话或明确重新开始；
- [ ] 异步 AI 任务完成后只更新对应会话；
- [ ] 模拟续接不会跨评委会话污染；
- [ ] 线下房间与日常合拍使用不同状态域。

### 17.2 媒体

- [ ] 原视频能稳定循环到引导时间窗；
- [ ] 相机权限和 MediaRecorder 在目标浏览器可用；
- [ ] 录制片段可回放、上传和删除；
- [ ] 预览使用本次录制；
- [ ] 最终渲染保持画格边界；
- [ ] 声音与关键动作在允许误差内同步；
- [ ] 视频首帧和海报图不为空白。

### 17.3 AI Workflow

- [ ] Top 3 接点与种子视频真值一致；
- [ ] 每个接点至少有三种不同接法；
- [ ] 现场录制能产生至少一个可用片段；
- [ ] 三种编辑方案参数不同；
- [ ] AI 输出全部通过 Schema 校验；
- [ ] 节点耗时和失败原因可追踪；
- [ ] 缓存模式和实时模式明确标注。

### 17.4 评审真实性

- [ ] 页面明确说明哪些是演示 Feed；
- [ ] 发布成功明确写“演示 Feed”；
- [ ] 陌生人续接明确标为演示素材；
- [ ] 不把缓存分析说成每次实时推理；
- [ ] 不把预置陌生人说成真实在线用户；
- [ ] 评委现场录制内容确实出现在结果里；
- [ ] 原型不声称已经接通生产抖音。

## 18. 推荐实现顺序

| 顺序 | 实施目标 | 完成证据 |
|---:|---|---|
| 1 | 建立纯前端状态机和固定数据，跑通 8 屏 | 每个事件与状态可手动触发 |
| 2 | 接入真实相机录制和原视频同步 | 评委自拍视频可回放 |
| 3 | 接入 `CaptureGuide` 与倒计时 / 触觉 | 动作能按原片时间发生 |
| 4 | 实现录制视频片段选择 | 结果来自本次录制 |
| 5 | 实现分屏预览和编辑方案切换 | 三个预览可播放 |
| 6 | 实现演示发布、Feed 回流和血缘 | Post 写入会话 Feed |
| 7 | 实现异步陌生人续接模拟 | 通知和下一版按时出现 |
| 8 | 接入 AI Workflow 节点追踪 | 技术面板可验证 W1–W13 |
| 9 | 实现线下房间支线 | 多人素材、三版、投票、发布 |
| 10 | 用未参与开发的人完成远程全流程测试 | 无口头指导也能完成主链 |

## 19. 最终交付定义

当且仅当以下条件全部满足，H5 原型才算完成：

1. 非现场评委打开 HTTPS 地址即可进入演示；
2. 不需要登录，不依赖团队成员远程操作；
3. 从普通 Feed 到合拍、拍摄、编辑、发布和回 Feed 全部可交互；
4. 至少一段评委现场录制真正进入成片；
5. 接点、拍摄建议、片段选择和编辑方案均有结构化 AI 输出；
6. 发布后可以看到模拟陌生人沿新边界继续乱入；
7. 日常链路没有投票、广场和分支树干扰；
8. 可选线下局独立跑通素材收集、三版排列和投票；
9. 页面和技术面板清楚区分真实能力、缓存 AI 和平台模拟；
10. `SKILL.md` 的输入、输出与本文 W1–W13 一致。
