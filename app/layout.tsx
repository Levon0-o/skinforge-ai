import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SKINFORGE — Minecraft Skin Studio",
  description: "Design, preview and export Minecraft skins with a dedicated skin creation workspace."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
