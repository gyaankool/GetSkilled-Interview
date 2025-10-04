import type { Metadata } from "next";
import Providers from "@/components/providers";

export const metadata: Metadata = {
  title: "GetSkilled Interview Taker",
  description: "AI-powered Interviews",
  openGraph: {
    title: "GetSkilled Interview Taker",
    description: "AI-powered Interviews",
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

export default function CallLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      {children}
    </Providers>
  );
}
