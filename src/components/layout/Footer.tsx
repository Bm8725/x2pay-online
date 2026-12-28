"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ShieldCheck, Cpu, ArrowUpRight } from "lucide-react";
import pkg from "../../../package.json";
const VERSION = pkg.version;

function PaymentLogos() {
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Visa, Mastercard, Viva.com">
      <div className="flex h-8 items-center justify-center rounded-lg bg-white px-3 shadow-xs">
        <span className="text-[12px] font-black italic tracking-tighter text-orange-600">VISA</span>
      </div>
      <div className="flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 shadow-xs" title="Mastercard">
        <svg viewBox="0 0 32 20" className="h-4 w-6 shrink-0" aria-hidden="true">
          <circle cx="11" cy="10" r="8" fill="#e61e1e" />
          <circle cx="21" cy="10" r="8" fill="#ff5500" fillOpacity="0.9" />
        </svg>
        <span className="text-[10px] font-bold tracking-tight text-gray-900">mastercard</span>
      </div>
      <div className="flex h-8 items-center justify-center rounded-lg border border-white/30 bg-gray-900 px-3 shadow-xs">
        <span className="text-[11px] font-extrabold tracking-tight text-white">viva.com</span>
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
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-6 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-12 lg:gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4 lg:col-span-4">
            <Link href={`/${locale}`} className="inline-flex items-center text-2xl font-extrabold tracking-tight">
              <span className="text-white">x2</span>
              <span className="text-orange-100">
                pay
                <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-white align-top" />
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-orange-50/95">{t("description")}</p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>PSD2 &amp; PCI-DSS Compliant</span>
            </div>
          </div>

          {/* Platforma */}
          <nav aria-label={t("platformTitle")} className="lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-wider text-orange-100/85 uppercase sm:text-xs">
              {t("platformTitle")}
            </h3>
            <ul className="mt-2 text-sm font-medium text-white/95 sm:mt-3">
                <li>
                  <Link
                    href={`/${locale}/pricing`}
                    className="block py-1.5 transition hover:text-white hover:underline"
                  >
                    {tNav("pricing")}
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/${locale}/scan/qr`}
                    className="block py-1.5 transition hover:text-white hover:underline"
                  >
                    {tNav("scanQr")}
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/${locale}/login`}
                    className="block py-1.5 transition hover:text-white hover:underline"
                  >
                    {tNav("signIn")}
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/${locale}/register`}
                    className="block py-1.5 transition hover:text-white hover:underline"
                  >
                    {tNav("createAccount")}
                  </Link>
                </li>
            </ul>
          </nav>

          {/* Companie */}
          <nav aria-label={t("companyTitle")} className="lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-wider text-orange-100/85 uppercase sm:text-xs">
              {t("companyTitle")}
            </h3>
            <ul className="mt-2 text-sm font-medium text-white/95 sm:mt-3">
                <li>
                  <Link
                    href={`/${locale}/about`}
                    className="block py-1.5 transition hover:text-white hover:underline"
                  >
                    {tNav("about")}
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/${locale}/contact`}
                    className="block py-1.5 transition hover:text-white hover:underline"
                  >
                    {tNav("contact")}
                  </Link>
                </li>
            </ul>
          </nav>

          {/* Hardware */}
          <div className="col-span-2 md:col-span-2 lg:col-span-4">
            <h3 className="text-[11px] font-bold tracking-wider text-orange-100/85 uppercase sm:text-xs">{t("hardwareTitle")}</h3>
            <Link
              href={`/${locale}/pricing`}
              className="group mt-3 block rounded-2xl border border-white/25 bg-white/10 p-4 transition hover:border-white/50 hover:bg-white/20 sm:mt-4"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-2">
                  <Cpu className="h-4 w-4" />
                  x2qsmart
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-orange-100 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <p className="mt-1 text-[11px] font-bold tracking-wide text-orange-100 uppercase">MDB • GPRS • GPS</p>
              <p className="mt-1.5 text-xs leading-relaxed text-orange-50/90">{t("hardwareDesc")}</p>
            </Link>
          </div>
        </div>

        {/* Subsol corporate: Legal + Dispute */}
         {/* Subsol corporate: Dispute */}
        <div className="mt-10 border-t border-white/15 pt-6">
          <nav
            aria-label={t("disputesTitle")}
            className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="text-[11px] font-bold tracking-widest text-orange-100/60 uppercase">
              {t("disputesTitle")}
            </span>

            <ul className="flex flex-wrap items-center gap-y-1.5 text-xs font-medium text-white/85">
              <li>
                <Link
                  href={`/${locale}/https://europa.eu/youreurope/business/selling-in-eu/solving-disputes-with-customers/alternative-dispute-resolution/`}
                  className="transition hover:text-white hover:underline"
                >
                  {t("disputes")}
                </Link>
              </li>
              <li aria-hidden="true" className="px-2.5 text-white/25">|</li>
              <li>
                <a
                  href="https://anpc.ro/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition hover:text-white hover:underline"
                >
                  {t("anpc")}
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              </li>
              <li aria-hidden="true" className="px-2.5 text-white/25">|</li>
              <li>
                <a
                  href="https://europa.eu"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition hover:text-white hover:underline"
                >
                  {t("odr")}
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              </li>
            </ul>
          </nav>
        </div>


        {/* Plăți */}
        <div className="mt-8 flex flex-col items-start gap-3 border-t border-white/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-medium text-orange-50">
            {t("poweredBy")}
          </span>
          <PaymentLogos />
        </div>

        {/* Copyright + versiune */}
        {/* Copyright + Legal + Versiune */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/20 pt-5 text-center text-xs font-medium text-orange-100/80 lg:flex-row lg:text-left">
          <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start lg:gap-x-4">
            <p className="text-orange-100/90">
              © {new Date().getFullYear()} x2pay.online. All rights reserved.
            </p>

            <span className="hidden text-white/25 sm:inline" aria-hidden="true">|</span>

            <nav aria-label={t("legalTitle")}>
              <ul className="flex flex-wrap items-center justify-center gap-y-1">
                <li>
                  <Link
                    href={`/${locale}/terms`}
                    className="transition hover:text-white hover:underline"
                  >
                    {t("terms")}
                  </Link>
                </li>
                <li aria-hidden="true" className="px-2.5 text-white/25">|</li>
                <li>
                  <Link
                    href={`/${locale}/privacy`}
                    className="transition hover:text-white hover:underline"
                  >
                    {t("privacy")}
                  </Link>
                </li>
                <li aria-hidden="true" className="px-2.5 text-white/25">|</li>
                <li>
                  <Link
                    href={`/${locale}/gdpr`}
                    className="transition hover:text-white hover:underline"
                  >
                    {t("gdpr")}
                  </Link>
                </li>
                <li aria-hidden="true" className="px-2.5 text-white/25">|</li>
                <li>
                  <Link
                    href={`/${locale}/legal`}
                    className="transition hover:text-white hover:underline"
                  >
                    {t("legal")}
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {VERSION && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-orange-100/50 transition-colors hover:text-white/90">
              v{VERSION}
            </span>
          )}
        </div>

      </div>
    </footer>
  );
}