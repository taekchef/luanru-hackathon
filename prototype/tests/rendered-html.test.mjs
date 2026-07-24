import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("服务端能直接交付乱入一下原型", async () => {
  const response = await render("/?mode=experience&step=feed");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="zh-CN">/i);
  assert.match(html, /<title>乱入一下｜把普通视频接坏<\/title>/i);
  assert.match(html, /把普通视频接坏/);
  assert.match(html, /如何做一个情绪稳定的成年人/);
  assert.match(html, /体验主链/);
  assert.doesNotMatch(html, /Starter Project|Building your site|react-loading-skeleton/i);
});

test("评委可用链接会直接进入正确状态", async () => {
  const cases = [
    ["/?mode=experience&step=ideas", /想从哪里乱入/],
    ["/?mode=experience&step=record", /她说“稳住”，你就蹬/],
    ["/?mode=experience&step=final", /三位陌生人各自理解了一下/],
    ["/?mode=workflow&step=final", /不是“生成搞笑视频”，而是把人组织起来/],
  ];

  for (const [path, expected] of cases) {
    const response = await render(path);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, expected);
  }
});

test("关键场景和评审模式均被真实实现", async () => {
  const [experience, css] = await Promise.all([
    readFile(new URL("../app/experience.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  for (const step of [
    "feed",
    "share",
    "camera",
    "ideas",
    "record",
    "edit",
    "publish",
    "final",
  ]) {
    assert.match(experience, new RegExp(`"${step}"`));
  }

  assert.match(experience, /给她一双已经离职的腿/);
  assert.match(experience, /AI 工作流/);
  assert.match(experience, /线下怪人局/);
  assert.match(experience, /window\.history\.replaceState/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(css, /data:image\/svg\+xml/);

  for (const asset of [
    "source-00.jpg",
    "source-12.jpg",
    "source-mentor.jpg",
    "source-40.jpg",
    "legs-24.jpg",
    "legs-30.jpg",
    "legs-36.jpg",
    "runaway-legs.jpg",
    "hide-00.jpg",
    "hide-28.jpg",
    "hiding-stranger.jpg",
    "hide-36.jpg",
    "hide-44.jpg",
    "mixer-00.jpg",
    "mixer-40.jpg",
    "mixer-driver.jpg",
    "mixer-46.jpg",
  ]) {
    await access(new URL(`../public/scenes/${asset}`, import.meta.url));
  }
});
