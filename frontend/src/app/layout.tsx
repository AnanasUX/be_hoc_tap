import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { ViewportStage } from "@/components/ViewportStage";
import "bootstrap/dist/css/bootstrap.min.css";
import "@/styles/design-system.css";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nunito = Nunito({
  subsets: ["vietnamese", "latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "BÉ VUI HỌC – Thế giới khám phá tiếng Việt",
  description:
    "Ứng dụng vui chơi và khám phá tiếng Việt dành cho trẻ mầm non 3–6 tuổi",
  manifest: `${basePath}/manifest.json`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-full font-sans bg-[#FFFDF5] text-[#2B2D42] selection:bg-amber-200 overflow-x-hidden">
        <ViewportStage>{children}</ViewportStage>
      </body>
    </html>
  );
}
