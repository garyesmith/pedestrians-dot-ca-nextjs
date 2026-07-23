import type { Metadata } from "next";
import { Varela_Round , Lora } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
//import "leaflet/dist/leaflet.css";
//import "leaflet.markercluster/dist/MarkerCluster.css";
//import "leaflet.markercluster/dist/MarkerCluster.Default.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Pedestrian Collision Monitor",
  description: "A tool to track and visualize pedestrian collisions and related news in Ontario,",
};

const varelaRound = Varela_Round({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-varela",
  display: "swap",
});

const lora = Lora({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${varelaRound.variable} ${lora.variable}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
