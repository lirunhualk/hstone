import type { Metadata } from "next";
import "./game.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "酒馆战棋 · 单机版",
    template: "%s · 酒馆战棋单机版",
  },
  description:
    "本地单人战棋「霜灯旅季」，一名玩家与七名 AI 对战，没有回合倒计时。",
  icons: {
    icon: `${process.env.NEXT_PUBLIC_PAGES_BASE_PATH ?? ""}/ui/battle-crossed-weapons.webp`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body data-hstone-app="battlegrounds-solo-local">{children}</body>
    </html>
  );
}
