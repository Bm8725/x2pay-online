"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ShieldCheck, Cpu, ArrowUpRight } from "lucide-react";

function PaymentLogos() {
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Visa, Mastercard, Viva.com">
      {/* VISA */}
      <div className="flex h-8 items-center justify-center rounded-lg bg-white px-3 shadow-xs">
        <span className="text-[12px] font-black italic tracking-tighter text-brand-500">
          VISA
        </span>
      </div>

      {/* MASTERCARD */}
      <div
        className="flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 shadow-xs"
        title="Mastercard"
      >
        <svg viewBox="0 0 32 20" className="h-4 w-6 shrink-0" aria-hidden="true">
          <circle cx="11" cy="10" r="8" fill="#e61e1e" />
          <circle cx="21" cy="10" r="8" fill="#ff5500" fillOpacity="0.9" />
        </svg>
        <span className="text-[10px] font-bold tracking-tight text-ink">
          mastercard
        </span>
      </div>

      {/* VIVA.COM */}
      <div className="flex h-8 items-center justify-center rounded-lg border border-white/30 bg-ink px-3 shadow-xs">
        <span className="text-[11px] font-extrabold tracking-tight text-white">
          viva.com
        </span>
      </div>
    </div>
  );
}

export function Footer() {
  const tNav = useTranslations("Nav");
  const t = useTranslations("Footer");
  const locale = useLocale();

  return (
    <footer className="bg-footer-warm pb-28 text-white md:pb-0">
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10 lg:px-8 lg:pt-16">
        {/* Grid Responsive: 2 coloane pe mobil pentru link-uri, 12 coloane pe desktop */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-10">
          {/* Coloana 1: Brand & Descriere (toată lățimea pe mobil/tabletă, 5 col pe desktop) */}
          <div className="col-span-2 lg:col-span-5">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center text-2xl font-extrabold tracking-tight"
            >
              <span className="text-white">x2</span>
              <span className="text-orange-100">
                pay
                <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-white align-top" />
              </span>
            </Link>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-orange-50/95 sm:mt-4">
              {t("description")}
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
              <ShieldCheck className="h-4 w-4 shrink-0 text-white" />
              <span>PSD2 &amp; PCI-DSS Compliant</span>
            </div>
          </div>

          {/* Coloana 2: Platformă (1 col pe mobil -> stă lângă Companie) */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-wider text-orange-100/85 uppercase sm:text-xs">
              {t("platformTitle")}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm font-medium text-white/95 sm:mt-4 sm:space-y-3">
              <li>
                <Link href={`/${locale}/pricing`} className="transition hover:text-white hover:underline">
                  {tNav("pricing")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/pay/demo`} className="transition hover:text-white hover:underline">
                  {tNav("scanQr")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/login`} className="transition hover:text-white hover:underline">
                  {tNav("signIn")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/register`} className="transition hover:text-white hover:underline">
                  {tNav("createAccount")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Coloana 3: Companie (1 col pe mobil -> stă lângă Platformă) */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-wider text-orange-100/85 uppercase sm:text-xs">
              {t("companyTitle")}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm font-medium text-white/95 sm:mt-4 sm:space-y-3">
              <li>
                <Link href={`/${locale}/about`} className="transition hover:text-white hover:underline">
                  {tNav("about")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/contact`} className="transition hover:text-white hover:underline">
                  {tNav("contact")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Coloana 4: Hardware x2qsmart (toată lățimea pe mobil, 3 col pe desktop) */}
          <div className="col-span-2 lg:col-span-3">
            <h3 className="text-[11px] font-bold tracking-wider text-orange-100/85 uppercase sm:text-xs">
              {t("hardwareTitle")}
            </h3>
            <Link
              href={`/${locale}/pricing`}
              className="group mt-3 block rounded-2xl border border-white/25 bg-white/12 p-4 backdrop-blur-xs transition hover:border-white/50 hover:bg-white/20 sm:mt-4"
            >
              <div className="flex items-center justify-between text-xs font-bold text-white">
                <span className="inline-flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-white" />
                  <span>x2qsmart</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-orange-100 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </div>
              <p className="mt-1 text-[11px] font-bold tracking-wide text-orange-100 uppercase">
                MDB • GPRS • GPS
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-orange-50/90">
                {t("hardwareDesc")}
              </p>
            </Link>
          </div>
        </div>

        {/* Bara de jos Corporate Responsive */}
        <div className="mt-10 flex flex-col gap-5 border-t border-white/20 pt-6 sm:mt-12 sm:pt-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 text-xs font-medium text-orange-100/90 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
            <span className="text-white">
              © {new Date().getFullYear()} x2pay.online. All rights reserved.
            </span>
            <span className="hidden text-white/30 sm:inline">|</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Link href={`/${locale}/terms`} className="transition hover:text-white hover:underline">
                {t("terms")}
              </Link>
              <Link href={`/${locale}/gdpr`} className="transition hover:text-white hover:underline">
                {t("gdpr")}
              </Link>
              <Link href={`/${locale}/privacy`} className="transition hover:text-white hover:underline">
                {t("privacy")}
              </Link>
                <Link href={`/${locale}/legal`} className="transition hover:text-white hover:underline">
                {t("legal")}
                </Link>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="text-xs font-medium text-orange-50">
              {t("poweredBy")}
            </span>
            <PaymentLogos />
          </div>
        </div>
      </div>
    </footer>
  );
}
