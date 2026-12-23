"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ShieldCheck, Cpu } from "lucide-react";

function OrangePaymentBadges() {
  return (
    <div className="flex items-center gap-2" aria-label="Visa, Mastercard, Viva Wallet">
      {/* VISA (tema portocalie) */}
      <span className="inline-flex h-7 items-center rounded-lg border border-orange-200/80 bg-brand-50 px-2.5 text-[11px] font-black italic tracking-tighter text-brand-500">
        VISA
      </span>

      {/* MASTERCARD (două cercuri portocaliu-roșiatic) */}
      <span
        className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-orange-200/80 bg-brand-50 px-2.5"
        title="Mastercard"
      >
        <span className="flex items-center">
          <span className="h-3.5 w-3.5 rounded-full bg-brand-red opacity-90" />
          <span className="-ml-1.5 h-3.5 w-3.5 rounded-full bg-brand-500 opacity-90" />
        </span>
        <span className="text-[10px] font-bold tracking-tight text-brand-600">mastercard</span>
      </span>

      {/* VIVA WALLET (gradient brand) */}
      <span className="bg-brand-gradient inline-flex h-7 items-center rounded-lg px-2.5 text-[11px] font-extrabold tracking-tight text-white shadow-2xs">
        viva.com
      </span>
    </div>
  );
}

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

          {/* Coloana 4: Hardware x2qsmart */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wider text-ink uppercase">
              {t("hardwareTitle")}
            </h3>
            <Link
              href={`/${locale}/pricing`}
              className="mt-4 block rounded-2xl border border-orange-200/70 bg-brand-50/50 p-4 transition hover:border-brand-500/40 hover:bg-brand-50"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-brand-500">
                <Cpu className="h-4 w-4" />
                <span>x2qsmart • MDB / GPRS / GPS</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                {t("hardwareDesc")}
              </p>
            </Link>
          </div>
        </div>

        {/* Bara de jos Corporate: Copyright + Termeni/GDPR/Policy + Viva/Visa/Mastercard portocalii */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-gray-100 pt-8 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-400">
            <span>© {new Date().getFullYear()} x2pay.online. All rights reserved.</span>
            <span className="hidden text-gray-200 sm:inline">|</span>
            <Link href={`/${locale}/contact`} className="text-gray-500 transition hover:text-brand-500">
              {t("terms")}
            </Link>
            <Link href={`/${locale}/contact`} className="text-gray-500 transition hover:text-brand-500">
              {t("gdpr")}
            </Link>
            <Link href={`/${locale}/contact`} className="text-gray-500 transition hover:text-brand-500">
              {t("privacy")}
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <ShieldCheck className="h-4 w-4 text-brand-500" />
              <span>{t("poweredBy")}</span>
            </div>
            <OrangePaymentBadges />
          </div>
        </div>
      </div>
    </footer>
  );
}
