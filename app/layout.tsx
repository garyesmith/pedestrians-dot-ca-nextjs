import type { Metadata } from "next";
import { Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { ThemeProvider } from "next-themes";
import type { AppProps } from 'next/app';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import "./globals.css";

const defaultUrl =
  process.env.NODE_ENV === "production"
    ? "https://www.pedestrians.ca"
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  alternates: {
    canonical: "/",
  },
  title: "Pedestrians.ca | Ontario Pedestrian Collision Map",
  description:
    "Tracking, mapping, and analysing breaking news about pedestrian-involved collisions in Ontario, Canada.",
  openGraph: {
    title: "Pedestrians.ca | Ontario Pedestrian Collision Map",
    description:
      "Tracking and mapping daily breaking news about pedestrian-involved collisions in Ontario, Canada",
    url: "https://www.pedestrians.ca",
    siteName: "Pedestrians.ca",
    locale: "en_CA",
    type: "website",
  },
};

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isProd = process.env.NODE_ENV === "production";
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${sourceSans3.variable} ${sourceSerif4.variable}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        {isProd && <Analytics />}
        {isProd && <SpeedInsights />}
      </body>
    </html>
  );
}
