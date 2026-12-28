/**
 * ============================================================================
 *  x2pay-online-app — Enterprise Payment & IoT Telemetry Platform
 * ============================================================================
 *
 * @project      x2pay-online-app
 * @application  Modern Payment Solutions (https://x2pay.online)
 * @module       src/app/[locale]/layout.tsx
 * @author       BM
 * @created      2026-12-13
 * @version      1.13.2
 * @copyright    Copyright (c) 2026 x2pay.online. All Rights Reserved. by BM26
 * @license      Proprietary & Confidential
 *
 * ----------------------------------------------------------------------------
 * CONFIDENTIALITY & PROPRIETARY NOTICE:
 * This file is part of the x2pay-online-app proprietary codebase. Unauthorized
 * copying, modification, distribution, reverse engineering, or disclosure of
 * this file, via any medium, is strictly prohibited without prior written
 * consent from x2pay.online.
 * ============================================================================
 */

import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import '../globals.css';
import { CookieConsent } from "@/components/ui/CookieConsent";
import { SwRegister } from "@/components/pwa/SwRegister";
import type { Metadata } from 'next';
import { Analytics } from "@vercel/analytics/next"
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  // PUNE AICI NUMELE POZEI TALE DIN FOLDERUL /public (ex: "/poza-share.jpg")
  const shareImage = "/share.jpeg";

  const titles: Record<string, string> = {
    ro: "x2pay — Plăți QR pentru automate comerciale",
    en: "x2pay — QR Payments for Vending Machines",
    hu: "x2pay — QR fizetés automatákhoz",
  };

  const descriptions: Record<string, string> = {
    ro: "Alternativă legală de plată electronică pentru automate. Plăți QR instant, telemetrie live, fără POS fizic. Conform Legea 406/2023.",
    en: "Legal electronic payment alternative for vending machines. Instant QR payments, live telemetry, no physical POS.",
    hu: "Jogszerű elektronikus fizetési alternatíva automatákhoz. Azonnali QR fizetés, élő telemetria, fizikai POS nélkül.",
  };

  const currentTitle = titles[locale] || titles.ro;
  const currentDescription = descriptions[locale] || descriptions.ro;
  const currentUrl = `https://x2pay.online{locale}`;

  return {
    metadataBase: new URL("https://x2pay.online"),
    title: {
      default: currentTitle,
      template: `%s | x2pay`,
    },
    description: currentDescription,
    icons: {
      icon: '/favicon.ico',
      shortcut: '/favicon.ico',
      apple: '/apple-touch-icon.png',
    },
    alternates: {
      canonical: currentUrl,
      languages: {
        ro: "https://x2pay.online",
        en: "https://x2pay.online",
        hu: "https://x2pay.online",
      },
    },
    openGraph: {
      type: "website",
      url: currentUrl,
      locale: locale === "ro" ? "ro_RO" : locale === "hu" ? "hu_HU" : "en_US",
      siteName: "x2pay",
      title: currentTitle,
      description: currentDescription,
      images: [
        {
          url: shareImage,
          width: 1200,
          height: 630,
          alt: currentTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: currentTitle,
      description: currentDescription,
      images: [shareImage],
    },
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
          <SwRegister />
          {/* <Analytics /> */}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
//****************************    end of story ************************************ */
//********************************** BM all rights reserved *********************** */
