import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aiu Lab | Engineering demos",
  description:
    "Three independent interactive engineering demonstrations by Ayu Shahirah Salem.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
