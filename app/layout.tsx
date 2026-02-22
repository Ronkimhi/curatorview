import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CuratorView — Art Visualization for Curators",
  description:
    "Visualize artwork on walls at accurate real-world proportions. The precision tool for art curators and interior designers.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
