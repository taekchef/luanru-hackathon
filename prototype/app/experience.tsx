"use client";

/* eslint-disable @next/next/no-img-element -- 原型中的图像是可裁切的视频帧，不使用图片组件的固定布局语义。 */
import { useEffect, useState } from "react";

export type MainStep =
  | "feed"
  | "share"
  | "camera"
  | "ideas"
  | "record"
  | "edit"
  | "publish"
  | "final";

export type Mode = "experience" | "room" | "workflow";
type RecordPhase = "idle" | "countdown" | "captured";

type Idea = {
  id: number;
  time: string;
  title: string;
  note: string;
  prompt: string;
  layout: "horizontal" | "vertical";
  asset: string;
  alt: string;
};

type TimedFrame = {
  at: number;
  src: string;
};

const SOURCE_LOOP_SECONDS = 4.8;
const SOURCE_FRAMES: TimedFrame[] = [
  { at: 0, src: "/scenes/source-00.jpg" },
  { at: 1.2, src: "/scenes/source-12.jpg" },
  { at: 2.4, src: "/scenes/source-mentor.jpg" },
  { at: 4, src: "/scenes/source-40.jpg" },
];
const LEGS_FRAMES: TimedFrame[] = [
  { at: 2.4, src: "/scenes/legs-24.jpg" },
  { at: 3, src: "/scenes/legs-30.jpg" },
  { at: 3.6, src: "/scenes/legs-36.jpg" },
  { at: 4.2, src: "/scenes/runaway-legs.jpg" },
];
const HIDE_FRAMES: TimedFrame[] = [
  { at: 0, src: "/scenes/hide-00.jpg" },
  { at: 2.8, src: "/scenes/hide-28.jpg" },
  { at: 3.1, src: "/scenes/hiding-stranger.jpg" },
  { at: 3.6, src: "/scenes/hide-36.jpg" },
  { at: 4.4, src: "/scenes/hide-44.jpg" },
];
const MIXER_FRAMES: TimedFrame[] = [
  { at: 0, src: "/scenes/mixer-00.jpg" },
  { at: 4, src: "/scenes/mixer-40.jpg" },
  { at: 4.4, src: "/scenes/mixer-driver.jpg" },
  { at: 4.6, src: "/scenes/mixer-46.jpg" },
];
const RESPONSE_FRAMES: Record<number, TimedFrame[]> = {
  0: LEGS_FRAMES,
  1: HIDE_FRAMES,
  2: MIXER_FRAMES,
};
const IDEA_JUNCTION_SECONDS: Record<number, number> = {
  0: 2.4,
  1: 3.1,
  2: 4,
};

const ideas: Idea[] = [
  {
    id: 0,
    time: "00:02.4",
    title: "给她一双已经离职的腿",
    note: "她说“稳住”时，腿先跑。",
    prompt: "她说“稳住”，你就蹬。",
    layout: "horizontal",
    asset: "/scenes/runaway-legs.jpg",
    alt: "穿格子睡裤和黄色鸭脚蹼疯狂蹬腿",
  },
  {
    id: 1,
    time: "00:03.1",
    title: "躲开她这记眼神",
    note: "她往右看，你就缩回边界后面。",
    prompt: "她一看右边，你就缩回去。",
    layout: "vertical",
    asset: "/scenes/hiding-stranger.jpg",
    alt: "陌生人躲在画面边界后面",
  },
  {
    id: 2,
    time: "00:04.0",
    title: "把敲桌当启动键",
    note: "桌子一响，你就把手柄摇到飞起。",
    prompt: "她一敲桌，你就开始猛摇。",
    layout: "vertical",
    asset: "/scenes/mixer-driver.jpg",
    alt: "陌生人严肃地摇手摇打蛋器",
  },
];

const mainSteps: Array<{
  id: MainStep;
  number: string;
  label: string;
  user: string;
  system: string;
  truth: string;
}> = [
  {
    id: "feed",
    number: "01",
    label: "刷到",
    user: "像平时一样刷到一条普通视频。",
    system: "什么都不出现。先让内容成立，再谈智能。",
    truth: "抖音界面模拟",
  },
  {
    id: "share",
    number: "02",
    label: "点合拍",
    user: "从原有分享面板进入合拍。",
    system: "沿用已有入口，不增加“AI 可接”徽章。",
    truth: "抖音界面模拟",
  },
  {
    id: "camera",
    number: "03",
    label: "发现歪路",
    user: "进入相机后，才看见一次轻提示。",
    system: "从腰线、视线和敲桌动作中缓存 3 个开放点。",
    truth: "AI 结果缓存",
  },
  {
    id: "ideas",
    number: "04",
    label: "挑一个",
    user: "选择自己最想演的一条，不接受也可以退出。",
    system: "三条候选使用不同关系动词，不是换三个道具。",
    truth: "真实可点击",
  },
  {
    id: "record",
    number: "05",
    label: "照着拍",
    user: "只完成一个 3–5 秒动作。",
    system: "边界、残影和节拍负责几何；表演仍由人完成。",
    truth: "相机交互模拟",
  },
  {
    id: "edit",
    number: "06",
    label: "自动接上",
    user: "确认 AI 选中的片段，也可以换一段。",
    system: "只裁切、镜像、对时和调音；绝不融合背景。",
    truth: "编辑结果模拟",
  },
  {
    id: "publish",
    number: "07",
    label: "正常发布",
    user: "自己决定文案、范围与是否允许继续合拍。",
    system: "来源关系被保留，但作品仍进入普通 Feed。",
    truth: "平台发布模拟",
  },
  {
    id: "final",
    number: "08",
    label: "继续接坏",
    user: "陌生人沿着新边界再次误解上一棒。",
    system: "每次发布既是完整作品，也是下一轮视觉输入。",
    truth: "演示 Feed 模拟",
  },
];

const workflowNodes = [
  ["W1", "视频拆解", "人物、边界、动作、视线、台词、节拍"],
  ["W2", "开放点检测", "找出真实存在的时间、边和锚点"],
  ["W3", "三条歪路", "接住、拐弯、继续乱"],
  ["W4", "拍摄合同", "一句 32 字以内的可执行指令"],
  ["W5", "相机引导", "边界、残影、倒计时、一次触觉"],
  ["W6", "片段搜索", "从用户实拍中找最合适的 1–3 秒"],
  ["W7", "接合计划", "布局、裁切、镜像、偏移与音量"],
  ["W8", "硬边界预览", "每位参与者始终留在自己的画格"],
  ["W9", "人类确认", "重拍、换段、编辑或发布"],
  ["W10", "来源与再开放", "记录父作品并寻找下一处接口"],
];

function joinClass(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function useLoopTime(active = true, duration = SOURCE_LOOP_SECONDS) {
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (!active) {
      return;
    }

    const startedAt = window.performance.now();
    const interval = window.setInterval(() => {
      const elapsed = (window.performance.now() - startedAt) / 1000;
      setTime(elapsed % duration);
    }, 80);

    return () => window.clearInterval(interval);
  }, [active, duration]);

  return time;
}

function FrameSequence({
  frames,
  time,
  alt,
}: {
  frames: TimedFrame[];
  time: number;
  alt: string;
}) {
  let activeIndex = 0;

  frames.forEach((frame, index) => {
    if (time >= frame.at) {
      activeIndex = index;
    }
  });

  return (
    <span className="frame-sequence" data-frame-time={frames[activeIndex].at}>
      {frames.map((frame, index) => (
        <img
          key={frame.src}
          className={index === activeIndex ? "active" : ""}
          src={frame.src}
          alt={index === activeIndex ? alt : ""}
          aria-hidden={index !== activeIndex}
        />
      ))}
    </span>
  );
}

function useQueryState(mode: Mode, step: MainStep) {
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const url = new URL(window.location.href);
      url.searchParams.set("mode", mode);
      if (mode === "experience") {
        url.searchParams.set("step", step);
      } else {
        url.searchParams.delete("step");
      }
      window.history.replaceState({}, "", url);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [mode, step]);
}

function StatusBar() {
  return (
    <div className="status-bar" aria-hidden="true">
      <span>9:41</span>
      <span className="status-icons">▮▮▮　⌁　▰</span>
    </div>
  );
}

function BottomNav() {
  return (
    <div className="bottom-nav" aria-hidden="true">
      <span className="active">首页</span>
      <span>朋友</span>
      <span className="create-mark">＋</span>
      <span>消息</span>
      <span>我</span>
    </div>
  );
}

function SideActions({ onShare }: { onShare?: () => void }) {
  return (
    <div className="side-actions">
      <button className="avatar-button" aria-label="关注作者">
        <span className="avatar-image">满</span>
        <span className="follow-dot">＋</span>
      </button>
      <button aria-label="喜欢">
        <span className="action-icon heart">♥</span>
        <small>6.4万</small>
      </button>
      <button aria-label="评论">
        <span className="action-icon bubble">•••</span>
        <small>3218</small>
      </button>
      <button aria-label="收藏">
        <span className="action-icon">★</span>
        <small>1.2万</small>
      </button>
      <button
        className="share-action"
        aria-label="分享这条视频"
        onClick={onShare}
      >
        <span className="action-icon">↗</span>
        <small>1.1万</small>
      </button>
    </div>
  );
}

function FeedCopy({ final = false }: { final?: boolean }) {
  return (
    <div className="feed-copy">
      <strong>{final ? "@路过的阿K" : "@小满今天不加班"}</strong>
      <p>
        {final
          ? "她说稳住，三位陌生人各自理解了一下。 #合拍 #乱入一下"
          : "如何做一个情绪稳定的成年人"}
      </p>
      <span>♫ 原声 · {final ? "路过的阿K" : "小满今天不加班"}</span>
    </div>
  );
}

function SourceScene({ compact = false }: { compact?: boolean }) {
  const time = useLoopTime();
  const subtitle =
    time < 1.2
      ? ["被领导突然点名，", "先别慌。"]
      : time < 2.4
        ? ["事情来了，", "先别急着跑。"]
        : time < 4
          ? ["最重要的是——", "稳住。"]
          : ["记住，", "先从桌上稳住。"];

  return (
    <div className={joinClass("scene source-scene", compact && "compact")}>
      <FrameSequence
        frames={SOURCE_FRAMES}
        time={time}
        alt="认真讲职场建议的女博主"
      />
      <div className="source-subtitle">
        {subtitle[0]}
        <br />
        {subtitle[1]}
      </div>
    </div>
  );
}

function FeedScreen({ onShare }: { onShare: () => void }) {
  return (
    <div className="phone-screen feed-screen">
      <StatusBar />
      <div className="feed-tabs" aria-hidden="true">
        <span>关注</span>
        <strong>推荐</strong>
        <i />
      </div>
      <SourceScene />
      <SideActions onShare={onShare} />
      <FeedCopy />
      <BottomNav />
      <button className="tap-hint share-hint" onClick={onShare}>
        点这里开始
      </button>
    </div>
  );
}

function ShareScreen({ onDuet, onClose }: { onDuet: () => void; onClose: () => void }) {
  const contacts = ["阿杰", "一只芝士", "锅巴本巴", "草莓蛋挞", "不吃香菜"];
  const tools = [
    ["↗", "转发"],
    ["⌁", "复制链接"],
    ["◐", "合拍"],
    ["↓", "保存本地"],
    ["◉", "一起看"],
    ["△", "举报"],
  ];

  return (
    <div className="phone-screen feed-screen">
      <StatusBar />
      <SourceScene />
      <SideActions />
      <FeedCopy />
      <BottomNav />
      <div className="screen-dim" onClick={onClose} />
      <section className="share-sheet" aria-label="分享面板">
        <div className="sheet-header">
          <strong>分享给朋友</strong>
          <button onClick={onClose} aria-label="关闭分享面板">
            ×
          </button>
        </div>
        <div className="contact-row">
          {contacts.map((name, index) => (
            <div key={name}>
              <span className={`contact-avatar avatar-${index + 1}`}>
                {name.slice(0, 1)}
              </span>
              <small>{name}</small>
            </div>
          ))}
        </div>
        <div className="share-tools">
          {tools.map(([icon, label]) => (
            <button
              key={label}
              className={label === "合拍" ? "duet-tool" : ""}
              onClick={label === "合拍" ? onDuet : undefined}
              aria-label={label}
            >
              <span>{icon}</span>
              <small>{label}</small>
            </button>
          ))}
        </div>
        <button className="sheet-cancel" onClick={onClose}>
          取消
        </button>
      </section>
    </div>
  );
}

function CameraToolbar() {
  return (
    <div className="camera-toolbar" aria-hidden="true">
      <span>⟳<small>翻转</small></span>
      <span>✦<small>美化</small></span>
      <span>◴<small>倒计时</small></span>
      <span>▦<small>布局</small></span>
      <span>♩<small>麦克风</small></span>
    </div>
  );
}

function CameraFooter({
  onIdeas,
  onRecord,
  phase = "idle",
}: {
  onIdeas?: () => void;
  onRecord?: () => void;
  phase?: RecordPhase;
}) {
  return (
    <div className="camera-footer">
      <button aria-label="打开相册">
        <span>▧</span>
        <small>相册</small>
      </button>
      <button aria-label="打开道具">
        <span>☺</span>
        <small>道具</small>
      </button>
      <button
        className={joinClass("record-button", phase === "countdown" && "recording")}
        aria-label="开始拍摄"
        onClick={onRecord}
      >
        <i />
      </button>
      <button className="idea-button" aria-label="查看接法" onClick={onIdeas}>
        <span>▦</span>
        <b>3</b>
        <small>接法</small>
      </button>
      <button aria-label="打开特效">
        <span>◉</span>
        <small>特效</small>
      </button>
    </div>
  );
}

function EmptyCameraScene() {
  return (
    <div className="empty-camera">
      <div className="empty-room-shape room-bed" />
      <div className="empty-room-shape room-chair" />
      <div className="empty-room-shape room-plant" />
      <span>实时相机</span>
    </div>
  );
}

function CameraScreen({ onIdeas }: { onIdeas: () => void }) {
  return (
    <div className="phone-screen camera-screen">
      <StatusBar />
      <button className="camera-close" aria-label="关闭相机">
        ×
      </button>
      <div className="original-sound">♫ 原声</div>
      <div className="camera-split">
        <div className="camera-source">
          <SourceScene compact />
          <span className="detect-point gaze-point" />
          <span className="detect-point hand-point" />
          <span className="detect-point waist-point" />
        </div>
        <EmptyCameraScene />
      </div>
      <CameraToolbar />
      <div className="camera-tip">
        她的下半身好像有自己的意见
        <button aria-label="关闭提示">×</button>
      </div>
      <CameraFooter onIdeas={onIdeas} />
    </div>
  );
}

function IdeasScreen({
  selected,
  onSelect,
  onClose,
}: {
  selected: number;
  onSelect: (id: number) => void;
  onClose: () => void;
}) {
  const ideaLocations = ["腰线", "眼神", "手部"];

  return (
    <div className="phone-screen camera-screen ideas-screen">
      <StatusBar />
      <button className="camera-close" onClick={onClose} aria-label="关闭接点建议">
        ×
      </button>
      <div className="original-sound">♫ 原声</div>
      <div className="ideas-source-preview">
        <SourceScene compact />
        <div
          className={joinClass(
            "space-marker marker-gaze",
            selected === 1 && "selected",
          )}
          aria-hidden="true"
        >
          <span>右边欠个受害者</span>
        </div>
        <div
          className={joinClass(
            "space-marker marker-waist",
            selected === 0 && "selected",
          )}
          aria-hidden="true"
        >
          <span>下半身想跑路</span>
        </div>
        <div
          className={joinClass(
            "space-marker marker-hand",
            selected === 2 && "selected",
          )}
          aria-hidden="true"
        >
          <span>敲一下就开机</span>
        </div>
      </div>
      <section className="ideas-sheet" aria-label="接法建议">
        <div className="sheet-header">
          <strong>想从哪里乱入？</strong>
          <button onClick={onClose} aria-label="关闭接法建议">
            ×
          </button>
        </div>
        <div className="idea-list">
          {ideas.map((idea) => (
            <button
              key={idea.id}
              className={selected === idea.id ? "selected" : ""}
              onClick={() => onSelect(idea.id)}
            >
              <span className="idea-location">
                <i aria-hidden="true" />
                <b>{ideaLocations[idea.id]}</b>
              </span>
              <span className="idea-copy">
                <strong>{idea.title}</strong>
                <small>{idea.note}</small>
              </span>
              <span className="idea-time">{idea.time}</span>
              <span className="idea-check">{selected === idea.id ? "✓" : "›"}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function JoinPreview({
  idea,
  animated = false,
  showGuide = false,
  final = false,
}: {
  idea: Idea;
  animated?: boolean;
  showGuide?: boolean;
  final?: boolean;
}) {
  const synchronizedTime = useLoopTime();
  const synchronizedProgress = (synchronizedTime / SOURCE_LOOP_SECONDS) * 100;
  const responseFrames = RESPONSE_FRAMES[idea.id] ?? [
    { at: 0, src: idea.asset },
  ];
  const junction = IDEA_JUNCTION_SECONDS[idea.id] ?? 0;
  const junctionProgress = (junction / SOURCE_LOOP_SECONDS) * 100;

  return (
    <div
      className={joinClass(
        "join-preview",
        `join-${idea.layout}`,
        animated && "join-animated",
        "join-synchronized",
        final && "join-final",
      )}
    >
      <div className="join-source">
        <FrameSequence
          frames={SOURCE_FRAMES}
          time={synchronizedTime}
          alt="认真讲职场建议的女博主"
        />
        {idea.id === 0 &&
          !final &&
          synchronizedTime >= 2.35 &&
          synchronizedTime < 3.1 && (
            <span className="join-source-cue">稳住</span>
          )}
        {final && <span>先稳住</span>}
      </div>
      <div className="join-response">
        <FrameSequence
          frames={responseFrames}
          time={synchronizedTime}
          alt={idea.alt}
        />
        {showGuide && <span className="ghost-guide" />}
      </div>
      <i className="hard-seam" />
      <div
        className="join-sync-timeline"
        aria-label={`同步播放到 ${synchronizedTime.toFixed(1)} 秒，${junction.toFixed(1)} 秒接点`}
      >
        <span
          className="join-sync-progress"
          style={{ width: `${synchronizedProgress}%` }}
        />
        <i
          className="join-sync-point"
          style={{ left: `${junctionProgress}%` }}
        >
          <b>{junction.toFixed(1)}s 接点</b>
        </i>
        <small>{synchronizedTime.toFixed(1)} / 4.8s</small>
      </div>
    </div>
  );
}

function RecordScreen({
  idea,
  phase,
  countdown,
  onRecord,
  onUse,
}: {
  idea: Idea;
  phase: RecordPhase;
  countdown: number | null;
  onRecord: () => void;
  onUse: () => void;
}) {
  return (
    <div className="phone-screen camera-screen record-screen">
      <StatusBar />
      <button className="camera-close" aria-label="关闭相机">
        ×
      </button>
      <div className="original-sound">♫ 原声</div>
      <JoinPreview
        idea={idea}
        animated={phase === "countdown"}
        showGuide={phase !== "captured"}
      />
      <CameraToolbar />
      {countdown !== null && (
        <div className="record-countdown" aria-live="polite">
          {countdown === 0 ? "走！" : countdown}
        </div>
      )}
      <div className="record-prompt">{idea.prompt}</div>
      {phase === "captured" ? (
        <div className="captured-footer">
          <button onClick={onRecord}>重拍</button>
          <button className="primary" onClick={onUse}>
            用这段　›
          </button>
        </div>
      ) : (
        <CameraFooter onRecord={onRecord} phase={phase} />
      )}
    </div>
  );
}

function Timeline({ idea }: { idea: Idea }) {
  const frames = Array.from({ length: 6 });
  return (
    <div className="timeline">
      <div className="timeline-marks">
        <span>00:00</span>
        <span>00:02</span>
        <span>00:04</span>
        <span>00:06</span>
      </div>
      <div className="timeline-track source-track">
        {frames.map((_, index) => (
          <img key={index} src="/scenes/source-mentor.jpg" alt="" />
        ))}
      </div>
      <div className="timeline-track response-track">
        {frames.map((_, index) => (
          <img key={index} src={idea.asset} alt="" />
        ))}
      </div>
      <span className="playhead" />
    </div>
  );
}

function EditorScreen({ idea, onNext }: { idea: Idea; onNext: () => void }) {
  return (
    <div className="phone-screen editor-screen">
      <StatusBar />
      <button className="editor-back" aria-label="返回">
        ‹
      </button>
      <button className="editor-next" onClick={onNext}>
        下一步
      </button>
      <div className="editor-preview">
        <JoinPreview idea={idea} animated />
        <div className="edit-caption">
          {idea.id === 0
            ? "上半身听懂了，\n下半身没听进去。"
            : idea.id === 1
              ? "眼神刚到，\n人已经躲了。"
              : "桌子一响，\n动力来源启动。"}
        </div>
        <div className="alignment-pill">
          已对齐：{idea.id === 0 ? "“稳住”后 0.1 秒起跑" : idea.time}
          <button>换一段</button>
        </div>
      </div>
      <div className="play-controls" aria-hidden="true">
        <span>⛶</span>
        <span>▶</span>
        <span>↶　↷</span>
      </div>
      <Timeline idea={idea} />
      <div className="editor-tools" aria-hidden="true">
        {["T\n文字", "◉\n贴纸", "✦\n特效", "⌘\n滤镜", "◕\n音量", "⌗\n裁剪"].map(
          (tool) => (
            <span key={tool}>{tool}</span>
          ),
        )}
      </div>
    </div>
  );
}

function PublishScreen({ idea, onPublish }: { idea: Idea; onPublish: () => void }) {
  return (
    <div className="phone-screen publish-screen">
      <StatusBar />
      <div className="publish-title">
        <button aria-label="返回">‹</button>
        <strong>发布作品</strong>
      </div>
      <div className="publish-compose">
        <div className="cover-preview">
          <JoinPreview idea={idea} />
        </div>
        <div>
          <p>
            {idea.id === 0
              ? "老师讲得很好，腿有自己的职业规划。"
              : idea.id === 1
                ? "老师只是看了一眼，他已经开始避险。"
                : "谁在远程控制她的下半身？"}
          </p>
          <span>#合拍　#乱入一下</span>
        </div>
      </div>
      <div className="publish-settings">
        {[
          ["⌖", "添加位置", ""],
          ["▣", "谁可以看", "公开"],
          ["◉", "允许合拍", "on"],
          ["↓", "保存本地", "on"],
        ].map(([icon, label, value]) => (
          <div key={label}>
            <span className="setting-icon">{icon}</span>
            <strong>{label}</strong>
            {value === "on" ? (
              <span className="toggle on"><i /></span>
            ) : (
              <small>{value || "›"}</small>
            )}
          </div>
        ))}
      </div>
      <div className="publish-actions">
        <button>存草稿</button>
        <button className="primary" onClick={onPublish}>
          发布
        </button>
      </div>
    </div>
  );
}

function FinalGrid({ expanded }: { expanded: boolean }) {
  const synchronizedTime = useLoopTime();

  return (
    <div className={joinClass("final-grid", expanded && "expanded")}>
      <div className="grid-cell grid-source">
        <FrameSequence
          frames={SOURCE_FRAMES}
          time={synchronizedTime}
          alt="认真说稳住的女博主"
        />
        <span className="grid-label">先稳住</span>
      </div>
      <div className="grid-cell grid-hider">
        <FrameSequence
          frames={HIDE_FRAMES}
          time={synchronizedTime}
          alt="躲在边界后的陌生人"
        />
        <span className="grid-label">眼神一来：撤</span>
      </div>
      <div className="grid-cell grid-legs">
        <FrameSequence
          frames={LEGS_FRAMES}
          time={synchronizedTime}
          alt="已经离职的鸭脚蹼双腿"
        />
        <span className="grid-label">腿：已经离职</span>
      </div>
      <div className="grid-cell grid-mixer">
        <FrameSequence
          frames={MIXER_FRAMES}
          time={synchronizedTime}
          alt="摇打蛋器的陌生人"
        />
        <span className="grid-label">桌一响：开机</span>
      </div>
    </div>
  );
}

function FinalScreen({ expanded }: { expanded: boolean }) {
  return (
    <div className="phone-screen feed-screen final-screen">
      <StatusBar />
      <div className="feed-tabs" aria-hidden="true">
        <span>关注</span>
        <strong>推荐</strong>
        <i />
      </div>
      <FinalGrid expanded={expanded} />
      <div className={joinClass("native-notice", expanded && "show")}>
        <span className="notice-avatars">林</span>
        <strong>@小林 等 2 人合拍了你的作品</strong>
        <small>刚刚</small>
      </div>
      <SideActions />
      <FeedCopy final />
      <BottomNav />
    </div>
  );
}

function RoomLobby({ onStart }: { onStart: () => void }) {
  const roles = [
    ["满", "头"],
    ["K", "左手"],
    ["林", "右手"],
    ["周", "腿"],
    ["梨", "背景"],
  ];
  return (
    <div className="phone-screen room-screen">
      <StatusBar />
      <div className="room-title">
        <button aria-label="返回">‹</button>
        <strong>开个乱入局</strong>
      </div>
      <div className="room-party">
        <div className="party-collage">
          <img src="/scenes/source-mentor.jpg" alt="" />
          <img src="/scenes/hiding-stranger.jpg" alt="" />
          <img src="/scenes/runaway-legs.jpg" alt="" />
          <img src="/scenes/mixer-driver.jpg" alt="" />
        </div>
        <span>从创作 ＋ 主动进入</span>
      </div>
      <section className="room-sheet">
        <h2>今晚拼一个人</h2>
        <p>每人拍 3 秒，千万别商量。</p>
        <div className="role-row">
          {roles.map(([name, role]) => (
            <div key={role}>
              <span>{name}</span>
              <small>{role}</small>
            </div>
          ))}
        </div>
        <div className="room-code">
          <div className="fake-qr" aria-label="演示二维码">
            {Array.from({ length: 49 }).map((_, index) => (
              <i key={index} className={index % 3 === 0 || index % 7 === 0 ? "dark" : ""} />
            ))}
          </div>
          <div>
            <small>房间码</small>
            <strong>683 219</strong>
            <p>5 人已加入</p>
          </div>
        </div>
        <button className="room-primary" onClick={onStart}>
          开始胡来
        </button>
      </section>
    </div>
  );
}

function RoomResult({ onBack }: { onBack: () => void }) {
  return (
    <div className="phone-screen room-screen room-result">
      <StatusBar />
      <div className="room-title">
        <button onClick={onBack} aria-label="返回">
          ‹
        </button>
        <strong>这一局出了 3 个怪人</strong>
      </div>
      <div className="monster-grid">
        <div className="monster-head">
          <img src="/scenes/hiding-stranger.jpg" alt="乱入者的头" />
          <span>ZZZ</span>
        </div>
        <div className="monster-left-hand">
          <img src="/scenes/source-mentor.jpg" alt="乱入者的左手" />
        </div>
        <div className="monster-body">
          <img src="/scenes/mixer-driver.jpg" alt="乱入者的身体" />
        </div>
        <div className="monster-right-hand">
          <img src="/scenes/mixer-driver.jpg" alt="乱入者的右手" />
        </div>
        <div className="monster-legs">
          <img src="/scenes/runaway-legs.jpg" alt="乱入者的腿" />
        </div>
      </div>
      <div className="room-choices">
        {["勉强像人", "各忙各的", "谁也别认"].map((name, index) => (
          <button key={name} className={index === 1 ? "selected" : ""}>
            <span className={`choice-preview choice-${index + 1}`} />
            <small>{name}</small>
          </button>
        ))}
      </div>
      <div className="room-vote">
        <span>满</span><span>K</span><span>林</span><span>周</span><span>梨</span>
        <strong>5 人一致不认领</strong>
      </div>
      <div className="room-result-actions">
        <button onClick={onBack}>再看一个</button>
        <button className="primary">就发这个</button>
      </div>
    </div>
  );
}

function WorkflowBoard({ activeStep }: { activeStep: number }) {
  const activeNode =
    activeStep <= 1 ? 0 : activeStep === 2 ? 1 : activeStep === 3 ? 2 : activeStep + 1;
  return (
    <section className="workflow-board">
      <div className="workflow-heading">
        <div>
          <span className="eyebrow">AI WORKFLOW · 评审模式</span>
          <h2>不是“生成搞笑视频”，而是把人组织起来。</h2>
        </div>
        <div className="workflow-rule">
          <strong>硬规则</strong>
          <span>接缝始终可见</span>
          <span>用户必须真实拍摄</span>
          <span>发布必须由人确认</span>
        </div>
      </div>
      <div className="workflow-flow">
        {workflowNodes.map(([id, title, detail], index) => (
          <article
            key={id}
            className={joinClass(
              index < activeNode && "done",
              index === activeNode && "active",
            )}
          >
            <span>{id}</span>
            <div>
              <strong>{title}</strong>
              <p>{detail}</p>
            </div>
            <i>{index < activeNode ? "✓" : index === activeNode ? "●" : ""}</i>
          </article>
        ))}
      </div>
      <div className="workflow-output">
        <div>
          <span>输入</span>
          <strong>3–15 秒原视频 + 用户实时相机</strong>
        </div>
        <div>
          <span>关键结构</span>
          <strong>OpenPort → CaptureGuide → EditRecipe</strong>
        </div>
        <div>
          <span>完成条件</span>
          <strong>连得上 ≥ 80，红线检查全部通过</strong>
        </div>
      </div>
    </section>
  );
}

function Phone({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <div className="phone-stage" aria-label={label}>
      <div className="phone-hardware">
        <div className="phone-speaker" />
        {children}
        <div className="home-indicator" />
      </div>
    </div>
  );
}

function ReviewRail({
  current,
  onPrevious,
  onNext,
  onReset,
}: {
  current: (typeof mainSteps)[number];
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
}) {
  return (
    <aside className="review-rail">
      <div className="review-step">
        <span>{current.number} / 08</span>
        <h2>{current.label}</h2>
      </div>
      <div className="review-block">
        <small>用户此刻做什么</small>
        <p>{current.user}</p>
      </div>
      <div className="review-block">
        <small>系统只帮到哪里</small>
        <p>{current.system}</p>
      </div>
      <div className="truth-badge">
        <i />
        {current.truth}
      </div>
      <div className="review-nav">
        <button onClick={onPrevious} aria-label="上一步">
          ←
        </button>
        <button onClick={onNext} aria-label="下一步">
          →
        </button>
      </div>
      <button className="reset-link" onClick={onReset}>
        从头体验
      </button>
    </aside>
  );
}

export function Experience({
  initialMode = "experience",
  initialStep = "feed",
}: {
  initialMode?: Mode;
  initialStep?: MainStep;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [step, setStep] = useState<MainStep>(initialStep);
  const [selectedIdea, setSelectedIdea] = useState(0);
  const [recordPhase, setRecordPhase] = useState<RecordPhase>("idle");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [finalExpanded, setFinalExpanded] = useState(false);
  const [roomResult, setRoomResult] = useState(false);

  useQueryState(mode, step);

  const stepIndex = mainSteps.findIndex((item) => item.id === step);
  const current = mainSteps[stepIndex];
  const currentIdea = ideas[selectedIdea];

  const goTo = (next: MainStep) => {
    setStep(next);
    if (next !== "final") {
      setFinalExpanded(false);
    }
    if (next !== "record") {
      setRecordPhase("idle");
      setCountdown(null);
    }
  };

  const goNext = () => {
    const nextIndex = Math.min(stepIndex + 1, mainSteps.length - 1);
    goTo(mainSteps[nextIndex].id);
  };

  const goPrevious = () => {
    const previousIndex = Math.max(stepIndex - 1, 0);
    goTo(mainSteps[previousIndex].id);
  };

  const reset = () => {
    setSelectedIdea(0);
    setRecordPhase("idle");
    setCountdown(null);
    setFinalExpanded(false);
    setStep("feed");
    setMode("experience");
  };

  const chooseIdea = (id: number) => {
    setSelectedIdea(id);
    window.setTimeout(() => goTo("record"), 240);
  };

  const startRecording = () => {
    if (recordPhase === "countdown") return;
    setRecordPhase("countdown");
    setCountdown(3);
  };

  useEffect(() => {
    if (recordPhase !== "countdown") return;
    let value = 3;
    const interval = window.setInterval(() => {
      value -= 1;
      setCountdown(value);
      if (value === 0) {
        window.clearInterval(interval);
        window.setTimeout(() => {
          setRecordPhase("captured");
          setCountdown(null);
        }, 900);
      }
    }, 720);
    return () => window.clearInterval(interval);
  }, [recordPhase]);

  useEffect(() => {
    if (step !== "final") return;
    const timeout = window.setTimeout(() => setFinalExpanded(true), 750);
    return () => window.clearTimeout(timeout);
  }, [step]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (mode !== "experience") return;
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrevious();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const phoneContent = (() => {
    switch (step) {
      case "feed":
        return <FeedScreen onShare={() => goTo("share")} />;
      case "share":
        return (
          <ShareScreen
            onClose={() => goTo("feed")}
            onDuet={() => goTo("camera")}
          />
        );
      case "camera":
        return <CameraScreen onIdeas={() => goTo("ideas")} />;
      case "ideas":
        return (
          <IdeasScreen
            selected={selectedIdea}
            onSelect={chooseIdea}
            onClose={() => goTo("camera")}
          />
        );
      case "record":
        return (
          <RecordScreen
            idea={currentIdea}
            phase={recordPhase}
            countdown={countdown}
            onRecord={startRecording}
            onUse={() => goTo("edit")}
          />
        );
      case "edit":
        return <EditorScreen idea={currentIdea} onNext={() => goTo("publish")} />;
      case "publish":
        return <PublishScreen idea={currentIdea} onPublish={() => goTo("final")} />;
      case "final":
        return <FinalScreen expanded={finalExpanded} />;
    }
  })();

  return (
    <main className="app-shell">
      <header className="product-header">
        <button className="brand-lockup" onClick={reset} aria-label="回到体验开头">
          <span className="brand-mark">入</span>
          <span>
            <strong>乱入一下</strong>
            <small>给边界一个坏主意</small>
          </span>
        </button>
        <nav className="mode-switcher" aria-label="体验模式">
          <button
            className={mode === "experience" ? "active" : ""}
            onClick={() => setMode("experience")}
          >
            体验主链
          </button>
          <button
            className={mode === "room" ? "active" : ""}
            onClick={() => setMode("room")}
          >
            线下怪人局
          </button>
          <button
            className={mode === "workflow" ? "active" : ""}
            onClick={() => setMode("workflow")}
          >
            AI 工作流
          </button>
        </nav>
        <div className="header-note">视觉关系搜索 · 大区赛原型</div>
      </header>

      {mode === "workflow" ? (
        <div className="workflow-stage">
          <WorkflowBoard activeStep={stepIndex} />
        </div>
      ) : (
        <div className="experience-stage">
          <div className="stage-caption" aria-hidden="true">
            <span>{mode === "room" ? "可选支线" : "抖音原生合拍链路"}</span>
            <strong>
              {mode === "room"
                ? roomResult
                  ? "拼完谁都别认领"
                  : "每人贡献一块"
                : `${current.number} · ${current.label}`}
            </strong>
          </div>
          <Phone label={mode === "room" ? "线下乱入局原型" : `${current.label}原型`}>
            {mode === "room" ? (
              roomResult ? (
                <RoomResult onBack={() => setRoomResult(false)} />
              ) : (
                <RoomLobby onStart={() => setRoomResult(true)} />
              )
            ) : (
              phoneContent
            )}
          </Phone>
          {mode === "experience" && (
            <ReviewRail
              current={current}
              onPrevious={goPrevious}
              onNext={goNext}
              onReset={reset}
            />
          )}
          {mode === "room" && (
            <aside className="review-rail room-rail">
              <div className="review-step">
                <span>可选支线</span>
                <h2>{roomResult ? "拼完谁都别认领" : "每人贡献一块"}</h2>
              </div>
              <div className="review-block">
                <small>为什么独立</small>
                <p>房间、任务和现场选择只在用户主动开局后出现，不污染日常合拍。</p>
              </div>
              <div className="review-block">
                <small>这一局验证什么</small>
                <p>多段素材进入后，AI 可以排列关系，但不能替任何参与者生成身体。</p>
              </div>
              <div className="truth-badge">
                <i />
                线下房间模拟
              </div>
              <button
                className="room-rail-button"
                onClick={() => setRoomResult((value) => !value)}
              >
                {roomResult ? "回到房间" : "直接看怪人"}
              </button>
            </aside>
          )}
        </div>
      )}

      {mode === "experience" && (
        <div className="step-dock" aria-label="体验步骤">
          {mainSteps.map((item, index) => (
            <button
              key={item.id}
              className={joinClass(
                item.id === step && "active",
                index < stepIndex && "done",
              )}
              onClick={() => goTo(item.id)}
              aria-label={`跳到第 ${index + 1} 步：${item.label}`}
            >
              <span>{item.number}</span>
              <small>{item.label}</small>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
