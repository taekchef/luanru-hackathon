import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "乱入一下｜把普通视频接坏";
const description =
  "从抖音合拍进入，AI 找到原视频里值得乱入的一秒，教你拍一段，再用硬边界拼成一条无厘头合拍。";

// 静态导出不能用 headers()，这里固定为 GitHub Pages 的访问地址。
const metadataBase = new URL("https://taekchef.github.io/luanru-hackathon");
const socialImage = new URL("/og.png", metadataBase).toString();

export const metadata: Metadata = {
  metadataBase,
  title,
  description,
  applicationName: "乱入一下",
  keywords: ["抖音合拍", "视觉搜索", "多模态交互", "AI 视频创作"],
  openGraph: {
    type: "website",
    title,
    description,
    images: [
      {
        url: socialImage,
        width: 1200,
        height: 630,
        alt: "乱入一下：认真上半身和已经离职的鸭脚腿",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [socialImage],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#050505",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
