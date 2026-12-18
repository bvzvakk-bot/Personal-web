import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Markaz Automation | Reseller Command Center",
  description: "AI-powered product, marketing, customer and order operations for Markaz resellers in Pakistan.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
