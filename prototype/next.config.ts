import type { NextConfig } from "next";

// 静态导出：GitHub Pages 只能托管静态文件，原型本身是纯客户端交互
// （experience.tsx 是 "use client"，无 fetch / API 路由），可以安全地静态化。
// 不用 basePath：它会让 Vinext 不再导出 index.html。改为在 CI 部署前把产物里的
// 绝对路径 /assets/ /scenes/ /og.png 重写成相对路径（见 .github/workflows/deploy.yml）。
const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
