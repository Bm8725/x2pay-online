"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X, ChevronDown, Info, Mail, ArrowRight } from "lucide-react";
import { LocaleFlag } from "@/components/ui/LocaleFlag";

const LOCALES = [
  { code: "ro", label: "Română" },
  { code: "en", label: "English" },
  { code: "hu", label: "Magyar" },
] as const;

const DESKTOP_LINKS = [
  { key: "home", href: "" },
  { key: "about", href: "/about" },
  { key: "pricing", href: "/pricing" },
  { key: "contact", href: "/contact" },
] as const;

const MOBILE_DRAWER_LINKS = [
  { key: "about", href: "/about", icon: Info },
  { key: "contact", href: "/contact", icon: Mail },
] as const;

export function Header() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setLangOpen(false);
  }, [pathname]);

  const switchLocalePath = (targetLocale: string) => {
    const segments = pathname.split("/");
    segments[1] = targetLocale;
    return segments.join("/") || `/${targetLocale}`;
  };

  const isActive = (href: string) => {
    const fullHref = `/${locale}${href}`;
    return href === "" ? pathname === fullHref : pathname.startsWith(fullHref);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full px-4 pt-4 sm:px-6 lg:px-8">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between rounded-full border border-gray-200/80 bg-white/95 px-4 shadow-lg shadow-gray-900/5 backdrop-blur-md transition-shadow duration-300 sm:px-6">
          {/* Logo x2pay */}
          <Link
            href={`/${locale}`}
            className="flex items-center text-2xl font-extrabold tracking-tight transition-opacity duration-200 hover:opacity-90"
          >
            <span className="text-brand-gradient">x2</span>
            <span className="text-ink">
              pay
              <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-brand-red align-top" />
            </span>
          </Link>

          {/* Navigare Desktop */}
          <nav className="hidden items-center gap-1 rounded-full bg-gray-100/80 p-1 md:flex">
            {DESKTOP_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.key}
                  href={`/${locale}${item.href}`}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ease-out ${
                    active
                      ? "bg-brand-gradient font-semibold text-white shadow-sm shadow-brand-500/30"
                      : "text-gray-600 hover:bg-white/60 hover:text-ink"
                  }`}
                >
                  {t(item.key)}
                </Link>
              );
            })}
          </nav>

          {/* Acțiuni Desktop */}
          <div className="hidden items-center gap-3 md:flex">
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                onBlur={() => setTimeout(() => setLangOpen(false), 180)}
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50/70 px-3 py-1.5 text-xs font-bold text-gray-800 transition-all duration-200 hover:border-brand-500/40 hover:bg-white"
              >
                <LocaleFlag code={locale} />
                <span className="uppercase">{locale}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-gray-400 transition-transform duration-300 ease-out ${
                    langOpen ? "rotate-180 text-brand-500" : ""
                  }`}
                />
              </button>

              <div
                className={`absolute right-0 mt-2 w-40 origin-top-right overflow-hidden rounded-2xl border border-gray-100 bg-white p-1.5 shadow-xl shadow-gray-900/10 transition-all duration-200 ease-out ${
                  langOpen
                    ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                    : "pointer-events-none -translate-y-2 scale-95 opacity-0"
                }`}
              >
                {LOCALES.map((loc) => (
                  <Link
                    key={loc.code}
                    href={switchLocalePath(loc.code)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors duration-150 ${
                      locale === loc.code
                        ? "bg-brand-50 font-bold text-brand-500"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <LocaleFlag code={loc.code} />
                      <span>{loc.label}</span>
                    </span>
                    {locale === loc.code && (
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                    )}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href={`/${locale}/login`}
              className="rounded-full border border-gray-200 px-4 py-1.5 text-sm font-semibold text-gray-700 transition-all duration-200 hover:border-gray-300 hover:bg-gray-50/60 hover:text-ink"
            >
              {t("signIn")}
            </Link>

            <Link
              href={`/${locale}/register`}
              className="bg-brand-gradient group inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold text-white shadow-sm shadow-brand-500/25 transition-all duration-200 hover:shadow-md hover:shadow-brand-500/35 hover:opacity-95"
            >
              <span>{t("getStarted")}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
          {/* Buton Hamburger Mobil cu rotație smooth */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition-colors duration-200 hover:bg-gray-100 active:scale-95 md:hidden"
            aria-label="Menu"
            aria-expanded={mobileOpen}
          >
            <Menu
              className={`absolute h-5 w-5 transition-all duration-300 ease-out ${
                mobileOpen ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
              }`}
            />
            <X
              className={`absolute h-5 w-5 transition-all duration-300 ease-out ${
                mobileOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
              }`}
            />
          </button>

          {/* Meniu Dropdown Mobil PLUTITOR cu animație smooth */}
          <div
            className={`absolute top-[calc(100%+10px)] right-0 left-0 z-50 origin-top rounded-3xl border border-gray-200/90 bg-white/98 p-4 shadow-2xl shadow-gray-900/15 backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
              mobileOpen
                ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                : "pointer-events-none -translate-y-3 scale-[0.97] opacity-0"
            }`}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
              <span className="text-[11px] font-bold tracking-wider text-gray-400 uppercase">
                {t("language")}
              </span>
              <div className="flex gap-1.5">
                {LOCALES.map((loc) => (
                  <Link
                    key={loc.code}
                    href={switchLocalePath(loc.code)}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase transition-all duration-200 ${
                      locale === loc.code
                        ? "bg-brand-50 text-brand-500 ring-1 ring-brand-500/30"
                        : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <LocaleFlag code={loc.code} className="h-3 w-4" />
                    <span>{loc.code}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="my-2.5 flex flex-col gap-1">
              {MOBILE_DRAWER_LINKS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.key}
                    href={`/${locale}${item.href}`}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
                      active
                        ? "bg-brand-50 font-semibold text-brand-500"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 transition-colors ${
                        active ? "text-brand-500" : "text-gray-400"
                      }`}
                    />
                    <span>{t(item.key)}</span>
                  </Link>
                );
              })}
            </div>

            <Link
              href={`/${locale}/register`}
              onClick={() => setMobileOpen(false)}
              className="bg-brand-gradient group mt-2 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-500/25 transition-all duration-200 hover:opacity-95"
            >
              <span>{t("createAccount")}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Backdrop cu fade-in/fade-out smooth */}
      <div
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-gray-900/25 backdrop-blur-[2px] transition-opacity duration-300 ease-out md:hidden ${
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
    </>
  );
}

