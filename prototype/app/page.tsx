"use client";

import { useState } from "react";
import {
  Experience,
  type MainStep,
  type Mode,
} from "./experience";

const validModes: Mode[] = ["experience", "room", "workflow"];
const validSteps: MainStep[] = [
  "feed",
  "share",
  "camera",
  "ideas",
  "record",
  "edit",
  "publish",
  "final",
];

// 静态导出下用 next/navigation 的 useSearchParams 不可靠（首次客户端渲染返回空，
// 深链 ?step=ideas 会失效）。直接读 window.location，行为与组件内已有的
// useQueryState 完全一致，且不触发 Suspense 降级。
function readQuery(): { mode: Mode; step: MainStep } {
  if (typeof window === "undefined") {
    return { mode: "experience", step: "feed" };
  }
  const params = new URL(window.location.href).searchParams;
  const requestedMode = params.get("mode") ?? "";
  const requestedStep = params.get("step") ?? "";
  const mode = validModes.includes(requestedMode as Mode)
    ? (requestedMode as Mode)
    : "experience";
  const step = validSteps.includes(requestedStep as MainStep)
    ? (requestedStep as MainStep)
    : "feed";
  return { mode, step };
}

export default function Home() {
  // 用 lazy initializer 在首次客户端渲染时就读到 URL 参数；
  // 服务端/预渲染阶段读到默认值，水合后状态稳定。
  const [initial] = useState(readQuery);

  return <Experience initialMode={initial.mode} initialStep={initial.step} />;
}
