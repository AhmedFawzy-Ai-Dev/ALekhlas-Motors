import type { ReactNode } from "react";
import "./globals.css";

/**
 * Pass-through root. The real <html>/<body> (with locale lang/dir and fonts) live
 * in app/[locale]/layout.tsx so RTL and Arabic typography are set per-locale.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
