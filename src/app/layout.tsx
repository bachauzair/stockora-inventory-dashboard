import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Stockora — Modern Inventory & Stock Management Platform",
  description: "Know Your Stock. Control Your Business. A complete, enterprise-grade inventory management SaaS built by Bemrix Digital for retail stores, wholesalers, distributors, and warehouses.",
  keywords: ["inventory management", "stock control", "warehouse management", "SaaS", "purchasing", "sales tracking", "Bemrix Digital"],
  authors: [{ name: "Bemrix Digital" }],
  openGraph: {
    title: "Stockora — Modern Inventory & Stock Management Platform",
    description: "Know Your Stock. Control Your Business. Complete inventory operations in one place.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans bg-[#F5F7FA] text-[#202B3C]">
        {children}
      </body>
    </html>
  );
}
