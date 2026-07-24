// 把静态导出产物里所有绝对路径 /assets/ /scenes/ /og.png 加上仓库子路径前缀。
// 用于 GitHub Pages 项目站点（taekchef.github.io/<repo>/）部署。
// Vinext + output:export 不支持 basePath（会丢失 index.html），所以用产物后重写。
import { readFile, writeFile, readdir } from "node:fs/promises";
import { join, extname } from "node:path";

const PREFIX = process.env.PAGES_PREFIX || "/luanru-hackathon";
const ROOT = process.argv[2] || "dist/client";

// 只重写以这些前缀开头的「站点根绝对路径」。注意不要误伤 //（协议相对）或 http://。
const ABSOLUTE_PATHS = ["/assets/", "/scenes/", "/og.png", "/_assets/", "/_next/"];

function rewriteText(text) {
  let out = text;
  for (const p of ABSOLUTE_PATHS) {
    // 匹配 p 前面不是「/」（避免把已经是 // 协议相对或已带前缀的再次替换），
    // 也不是字母/数字（避免误伤 https:// 等里的子串）。
    // 简化：直接按字符串替换，因为这些都是极特殊的路径前缀，正文中几乎不会自然出现。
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
