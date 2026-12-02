import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Feedcust",
  description: "Customer satisfaction questionnaires for PT Sugih Instrumendo Abadi",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.className} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
