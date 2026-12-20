import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Manga Reader", description: "Discover, track, and read manga." };
export const viewport: Viewport = { themeColor: "#0B0D12" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">{children}</body>
    </html>
  );
}
