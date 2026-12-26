// MENIUL DE JOS (telefon) -> inlocuieste fisierul care contine "export function MobileBottomNav"
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSession } from "next-auth/react";
import type { Session } from "next-auth";
import { useLocale, useTranslations } from "next-intl";
import { Home, Tag, QrCode, User } from "lucide-react";

export function MobileBottomNav() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const [user, setUser] = useState<Session["user"] | null>(null);

  useEffect(() => {
    getSession().then((s) => setUser(s?.user ?? null));
  }, [pathname]);

  const item = (href: string) => {
    const full = `/${locale}${href}`;
    const active = href === "" ? pathname === full : pathname.startsWith(full);
    return `flex flex-col items-center gap-1 py-1 text-[11px] ${
      active ? "font-semibold text-brand-500" : "font-medium text-gray-500"
    }`;
  };

  return (
    <nav className="fixed right-0 bottom-0 left-0 z-50 border-t border-gray-200/80 bg-white/95 px-2 pt-1.5 pb-2 backdrop-blur-md md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-4 items-end">
        <Link href={`/${locale}`} className={item("")}>
          <Home className="h-5 w-5" />
          <span>{t("home")}</span>
        </Link>

        <Link href={`/${locale}/pricing`} className={item("/pricing")}>
          <Tag className="h-5 w-5" />
          <span>{t("pricing")}</span>
        </Link>

        <Link href={`/${locale}/scan/qr`} className="flex flex-col items-center gap-1 text-[11px] font-semibold text-gray-700">
          <span className="bg-brand-gradient -mt-5 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg ring-4 ring-white active:scale-95">
            <QrCode className="h-6 w-6" />
          </span>
          <span>{t("scanQr")}</span>
        </Link>

        {user ? (
          <Link href={`/${locale}/dashboard`} className={item("/dashboard")}>
            {user.image ? (
              <img src={user.image} alt="" referrerPolicy="no-referrer" className="h-5 w-5 rounded-full" />
            ) : (
              <span className="bg-brand-gradient flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white">
                {(user.name || user.email || "?").charAt(0).toUpperCase()}
              </span>
            )}
            <span className="max-w-full truncate">{user.name?.split(" ")[0] || t("account")}</span>
          </Link>
        ) : (
          <Link href={`/${locale}/login`} className={item("/login")}>
            <User className="h-5 w-5" />
            <span>{t("account")}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}