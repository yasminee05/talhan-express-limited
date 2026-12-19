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
  title: "Talhan Express Limited | Freight & Logistics",

  description:
    "Talhan Express Limited provides freight transportation and logistics solutions for businesses. Explore our fleet, services and request a freight quote.",

  applicationName: "Talhan Express Limited",

  openGraph: {
    title: "Talhan Express Limited | Freight & Logistics",

    description:
      "Freight transportation and logistics. We deliver results.",

    siteName: "Talhan Express Limited",

    type: "website",
  },

  twitter: {
    card: "summary_large_image",

    title: "Talhan Express Limited",

    description:
      "Freight transportation and logistics. We deliver results.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}