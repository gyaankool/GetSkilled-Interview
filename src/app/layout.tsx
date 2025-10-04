import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "GetSkilled Interview Taker",
  description: "AI-powered interview practice tool",
  openGraph: {
    title: "GetSkilled Interview Taker",
    description: "AI-powered interview practice tool",
    siteName: "GetSkilled Interview Taker",
    images: [
      {
        url: "/getskilled-logo.png",
        width: 800,
        height: 600,
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
