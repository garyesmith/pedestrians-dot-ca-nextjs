import type { Metadata } from "next";
import { Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { ThemeProvider } from "next-themes";
import type { AppProps } from 'next/app';
import { Analytics } from '@vercel/analytics/next';
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Pedestrians.ca | Ontario Pedestrian Collision Monitor",
  description: "Tracking and mapping breaking news about pedestrian-involved collisions in Ontario, Canada.",
  openGraph: {
    title: "Pedestrians.ca | Ontario Pedestrian Collision Monitor",
    description:
      "Tracking and mapping daily breaking news about pedestrian-involved collisions in Ontario, Canada",
    url: "https://www.pedestrians.ca",
    siteName: "Pedestrians",
    images: [
      {
        url: "https://www.pedestrians.ca/pedestrians-ca-og-1200-x-630.png",
        width: 1200,
        height: 630,
        alt: "Pedestrian Streetscape in Toronto",
      },
    ],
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
        <Analytics />
      </body>
    </html>
  );
}
