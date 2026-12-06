import type { Metadata } from "next";
import { Bodoni_Moda, Raleway } from "next/font/google";
import Script from "next/script";
import { PhoneNumberProvider } from "@/components/PhoneNumber";
import { GOOGLE_TAG_ID, PHONE_CONVERSION_SEND_TO, PHONE_CONVERSION_NUMBER } from "@/lib/googleAds";
import { GA4_MEASUREMENT_ID } from "@/lib/analytics";
import { JsonLd } from "@/components/seo/SeoBlocks";
import { businessLd, websiteLd } from "@/lib/seo/site";
import "./globals.css";

const raleway = Raleway({
  subsets: ["latin"],
  variable: "--font-raleway",
  weight: ["400", "500", "600", "700", "800"],
});

/** Headlines across the public site (h1/h2, and .font-display): Bodoni Moda, a high-contrast fashion-magazine serif */
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: 'Stonegate Moving Solutions · Movers in Metro Vancouver',
    template: '%s · Stonegate Moving Solutions',
  },
  description: 'Local movers serving Vancouver, Burnaby, Richmond, Surrey, Coquitlam and all of Metro Vancouver. Apartment, house, commercial moves and packing. 2 movers with a truck from $130/hr + GST. Request a free estimate online in minutes.',
  keywords: [
    'Vancouver movers', 'Vancouver moving company', 'Burnaby movers', 'Richmond movers', 'Surrey moving',
    'apartment moving Vancouver', 'Metro Vancouver movers', 'moving company BC', 'Coquitlam movers',
  ],
  metadataBase: new URL('https://www.stonegatemoving.com'),
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    url: 'https://www.stonegatemoving.com',
    siteName: 'Stonegate Moving Solutions',
    title: 'Stonegate Moving Solutions · Movers in Metro Vancouver',
    description: 'Local movers serving all of Metro Vancouver. 2 movers with a truck from $130/hr + GST.',
  },
  robots: {
    index: true,
    follow: true,
    // Full text snippets and large photo previews for Google results and AI answers
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${raleway.variable} ${bodoni.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-[family-name:var(--font-raleway)]">
        <JsonLd graph={[businessLd, websiteLd]} />
        <PhoneNumberProvider>{children}</PhoneNumberProvider>
      </body>
      <Script
        async
        src="https://www.googletagmanager.com/gtag/js?id=AW-18221842465"
        strategy="afterInteractive"
      />
      <Script id="google-tag" strategy="afterInteractive">
        {`
          // Admin pages are not tracked: turn the Google Ads and GA4 destinations off before anything is sent
          if (location.pathname.startsWith('/admin')) {
            window['ga-disable-${GOOGLE_TAG_ID}'] = true;
            window['ga-disable-${GA4_MEASUREMENT_ID}'] = true;
          }
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'AW-18221842465');
          gtag('config', '${PHONE_CONVERSION_SEND_TO}', {
            'phone_conversion_number': '${PHONE_CONVERSION_NUMBER}'
          });
        `}
      </Script>
    </html>
  );
}
