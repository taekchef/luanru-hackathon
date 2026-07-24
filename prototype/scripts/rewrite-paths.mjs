// 把静态导出产物里 /scenes/ 和 /og.png 加上仓库子路径前缀。
// 用于 GitHub Pages 项目站点（taekchef.github.io/<repo>/）部署。
//
// 分工：
// - Vite 基础设施路径（JS chunk / CSS / modulepreload）由 vite.config.ts 的
//   base（PAGES_BASE）统一处理，这里不碰 /assets/，避免重复加前缀。
// - 应用代码里的字符串字面量 "/scenes/xxx"（experience.tsx 的帧数组）和
//   "/og.png" 是 Next/Vite 看不到的运行时字符串，base 管不到，由这里补上。
import { readFile, writeFile, readdir } from "node:fs/promises";
import { join, extname } from "node:path";

const PREFIX = process.env.PAGES_PREFIX || "/luanru-hackathon";
const ROOT = process.argv[2] || "dist/client";

const ABSOLUTE_PATHS = ["/scenes/", "/og.png"];

function rewriteText(text) {
  let out = text;
  for (const p of ABSOLUTE_PATHS) {
    out = out.split(p).join(PREFIX + p);
  }
  return out;
}

const TARGET_EXT = new Set([".html", ".css", ".js", ".json", ".mjs", ".rsc"]);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(full);
    } else if (TARGET_EXT.has(extname(entry.name)) || entry.name.endsWith(".rsc")) {
      const orig = await readFile(full, "utf8");
      const rewritten = rewriteText(orig);
      if (rewritten !== orig) {
        await writeFile(full, rewritten);
        console.log("rewrote:", full);
      }
    }
  }
}

await walk(ROOT);
console.log("path rewrite done, prefix =", PREFIX);

