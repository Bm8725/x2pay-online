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
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}


/**  favicon browser  */
export const metadata: Metadata = {
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};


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
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
//****************************    end of story ************************************ */
//********************************** BM all rights reserved *********************** */