"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  const tNav = useTranslations("Nav");
  const t = useTranslations("Footer");
  const locale = useLocale();

  return (
    <footer className="border-t border-gray-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Coloana 1: Brand & Status */}
          <div className="lg:col-span-5">
            <Link href={`/${locale}`} className="inline-flex items-center text-2xl font-extrabold tracking-tight">
              <span className="text-brand-gradient">x2</span>
              <span className="text-ink">
                pay
                <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-brand-red align-top" />
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-gray-500">
              {t("description")}
            </p>

 
          </div>

          {/* Coloana 2: Platformă */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold tracking-wider text-ink uppercase">
              {t("platformTitle")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-500">
              <li>
                <Link href={`/${locale}/pricing`} className="transition hover:text-brand-500">
                  {tNav("pricing")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/pay/demo`} className="transition hover:text-brand-500">
                  {tNav("scanQr")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/login`} className="transition hover:text-brand-500">
                  {tNav("signIn")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/register`} className="transition hover:text-brand-500">
                  {tNav("createAccount")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Coloana 3: Companie */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold tracking-wider text-ink uppercase">
              {t("companyTitle")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-500">
              <li>
                <Link href={`/${locale}/about`} className="transition hover:text-brand-500">
                  {tNav("about")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/contact`} className="transition hover:text-brand-500">
                  {tNav("contact")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Coloana 4: Legal & Securitate */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wider text-ink uppercase">
              {t("legalTitle")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-500">
              <li>
                <Link href={`/${locale}/contact`} className="transition hover:text-brand-500">
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/contact`} className="transition hover:text-brand-500">
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} className="transition hover:text-brand-500">
                  {t("security")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bara de jos Corporate */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-8 sm:flex-row">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} x2pay.online. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
            <ShieldCheck className="h-4 w-4 text-brand-500" />
            <span>{t("poweredBy")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
