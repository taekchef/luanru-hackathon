import type { NextConfig } from "next";

// 静态导出：GitHub Pages 只能托管静态文件，原型本身是纯客户端交互
// （experience.tsx 是 "use client"，无 fetch / API 路由），可以安全地静态化。
const nextConfig: NextConfig = {
  output: "export",
  images: {
    // 原型里用的是原生 <img>，不经过 next/image 优化；关闭以保证静态导出。
    unoptimized: true,
  },
};

export default nextConfig;
