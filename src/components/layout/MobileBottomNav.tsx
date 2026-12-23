"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Home, Tag, QrCode, User } from "lucide-react";

export function MobileBottomNav() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();

  const isActive = (href: string) => {
    const fullHref = `/${locale}${href}`;
    return href === "" ? pathname === fullHref : pathname.startsWith(fullHref);
  };

  return (
    <nav className="fixed right-0 bottom-0 left-0 z-50 border-t border-gray-200/80 bg-white/95 px-2 pt-1.5 pb-2 backdrop-blur-md md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-4 items-end">
        <Link
          href={`/${locale}`}
          className={`flex flex-col items-center gap-1 py-1 text-[11px] font-medium transition ${
            isActive("") ? "text-brand-500 font-semibold" : "text-gray-500"
          }`}
        >
          <Home className="h-5 w-5" />
          <span>{t("home")}</span>
        </Link>

        <Link
          href={`/${locale}/pricing`}
          className={`flex flex-col items-center gap-1 py-1 text-[11px] font-medium transition ${
            isActive("/pricing") ? "text-brand-500 font-semibold" : "text-gray-500"
          }`}
        >
          <Tag className="h-5 w-5" />
          <span>{t("pricing")}</span>
        </Link>

        <Link
          href={`/${locale}/pay/demo`}
          className="flex flex-col items-center gap-1 text-[11px] font-semibold text-gray-700"
        >
          <span className="bg-brand-gradient -mt-5 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg shadow-brand-500/35 ring-4 ring-white transition active:scale-95">
            <QrCode className="h-6 w-6" />
          </span>
          <span>{t("scanQr")}</span>
        </Link>

        <Link
          href={`/${locale}/login`}
          className={`flex flex-col items-center gap-1 py-1 text-[11px] font-medium transition ${
            isActive("/login") ? "text-brand-500 font-semibold" : "text-gray-500"
          }`}
        >
          <User className="h-5 w-5" />
          <span>{t("account")}</span>
        </Link>
      </div>
    </nav>
  );
}
