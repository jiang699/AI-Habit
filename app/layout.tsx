import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "习惯追踪器 | 轻量习惯打卡与进度追踪",
  description:
    "习惯追踪器帮助学生和职场人快速创建习惯、设置每日提醒、完成打卡，并通过连续天数和完成率看见进步。",
  keywords: ["习惯追踪器", "习惯打卡", "自律 App", "每日提醒", "进度追踪"],
  authors: [{ name: "习惯追踪器" }],
  openGraph: {
    title: "习惯追踪器",
    description: "轻量、温和、有反馈感的习惯追踪 Web 应用。",
    type: "website",
    locale: "zh_CN"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3d8f72"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
