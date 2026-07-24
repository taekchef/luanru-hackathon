# 《乱入一下》— 抖音 AI 创变者计划 2026 黑客松联赛·赛道四

> AI 不负责生成搞笑视频。它从原视频的身体裁切、视线和动作峰值里找到可以继续表演的一秒，给普通人一句能照着拍的指令，再把两段真实视频按空间与时间关系接坏。

## 在线体验

原型 H5 已部署到 GitHub Pages（手机优先，建议用手机或浏览器开发者工具的移动端视图打开）：

**🔗 https://taekchef.github.io/luanru-hackathon/**

评审可直接进入指定状态：

- 体验主链（从 Feed 刷到开始）：https://taekchef.github.io/luanru-hackathon/?mode=experience
- 三个接点选择：https://taekchef.github.io/luanru-hackathon/?mode=experience&step=ideas
- 拍摄引导（她说“稳住”，你就蹬）：https://taekchef.github.io/luanru-hackathon/?mode=experience&step=record
- 三位陌生人各自理解了一下（最终成片）：https://taekchef.github.io/luanru-hackathon/?mode=experience&step=final
- AI 工作流评审视图：https://taekchef.github.io/luanru-hackathon/?mode=workflow

## 仓库内容

本仓库包含两个部分：

- **`prototype/`** — 可交互 H5 原型。基于 Next.js（静态导出），体验主链、三条接法、AI 工作流展示。
- **根目录文档** — 选题推演、产品方案、交互示意图（五版迭代）、能力边界与验证结果、提交物。

关键文档：

- `提交物/提交清单.md` — 交付物总览
- `提交物/能力边界与验证结果.md` — 哪些是真实实现、哪些是平台模拟
- `prototype/README.md` — 原型说明与本地运行方式

## 本地运行原型

需要 Node.js `>=22.13.0`。

```bash
cd prototype
npm install
npm run dev      # 开发模式：http://localhost:3000/
```

静态构建（即 GitHub Pages 部署的产物）：

```bash
cd prototype
npm install
npm run build    # 产物输出到 prototype/dist/client/
```

## 部署

push 到 `main` 分支会自动触发 `.github/workflows/deploy.yml`：在 `prototype/` 里安装依赖、静态导出，再发布到 GitHub Pages。

## 真实性边界

- ✅ **真实实现**：可点击的状态链、三个共享时钟的连续帧、空间接点选择、拍摄倒计时、编辑/发布交互、评审工作流展示。
- 🎭 **平台模拟**：抖音 Feed、分享面板、相机素材、编辑器、发布和陌生人通知。
- 🚫 **不宣称**：已接入生产抖音 API、自动替用户发布、或已对任意公开视频完成稳定实时分析。

更完整的边界说明见 `提交物/能力边界与验证结果.md`。
