import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { RestorePreferences } from "@/components/RestorePreferences";
import "./globals.css";

// One family for everything. The `wdth` axis lets headlines use a wider cut
// of the same font (see `font-stretch-*` classes).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Vercel sets VERCEL_PROJECT_PRODUCTION_URL; locally, share images point at
// the dev server
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const description =
  "Put your logo on a tumbler or phone case, turn it in 3D, and download a photo for your Shopee or TikTok Shop listing. Free, in your browser.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Rupa: see your product before it's made", template: "%s · Rupa" },
  description,
  openGraph: {
    title: "Rupa: see your product before it's made",
    description,
    siteName: "Rupa",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <RestorePreferences />
        {children}
      </body>
    </html>
  );
}
