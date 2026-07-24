"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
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

// 静态导出走纯客户端渲染：从 URL 查询串读 mode / step，等价于原来的 SSR searchParams。
// useSearchParams 必须包在 Suspense 里，否则 Next 会让整页退化为动态渲染、静态导出会失败。
function ExperienceFromQuery() {
  const searchParams = useSearchParams();
  const requestedMode = searchParams.get("mode") ?? undefined;
  const requestedStep = searchParams.get("step") ?? undefined;
  const initialMode = validModes.includes(requestedMode as Mode)
    ? (requestedMode as Mode)
    : "experience";
  const initialStep = validSteps.includes(requestedStep as MainStep)
    ? (requestedStep as MainStep)
    : "feed";

  return <Experience initialMode={initialMode} initialStep={initialStep} />;
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <ExperienceFromQuery />
    </Suspense>
  );
}
