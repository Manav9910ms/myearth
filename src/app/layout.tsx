import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "MyEarth — Explore worlds",
  description: "A shared 3D world viewer for MCRAFT creations."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}