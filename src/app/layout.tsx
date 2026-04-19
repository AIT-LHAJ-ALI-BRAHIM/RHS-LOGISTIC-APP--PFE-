import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RHS Logistic",
  description: "Plateforme de gestion globale de transport, flotte et missions logistiques.",
  keywords: ["Logistique", "Transport", "Facturation", "Missions", "RHS Logistic"],
  authors: [{ name: "RHS Logistic Team" }],
  icons: {
    icon: "/rhs-logo.png",
  },
  openGraph: {
    title: "RHS Logistic - Plateforme de gestion",
    description: "Solution complète de gestion logistique, flotte et équipage.",
    url: "https://rhs-logistic.com",
    siteName: "RHS Logistic",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RHS Logistic",
    description: "Solution complète de gestion logistique.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
