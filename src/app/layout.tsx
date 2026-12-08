import type { Metadata } from "next";
import { Geist_Mono, Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { StoreProvider } from "@/components/wms/store-provider";
import { Toaster } from "@/components/ui/sonner";

// Font mengikuti situs cargo.garuda-indonesia.com: Poppins untuk antarmuka, Playfair Display untuk judul
const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: ["600", "700"] });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WMS Garuda — Prototype",
  description: "Prototype Warehouse Management System v2.0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${poppins.variable} ${playfair.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><TooltipProvider><StoreProvider>{children}</StoreProvider></TooltipProvider><Toaster richColors position="top-right" /></body>
    </html>
  );
}
