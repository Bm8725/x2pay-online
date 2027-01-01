
/**
 * ../components/layout/MobileBottomNav.tsx
 */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSession } from "next-auth/react";
import type { Session } from "next-auth";
import { useLocale, useTranslations } from "next-intl";
import { Home, Tag, QrCode, User, ShoppingBag } from "lucide-react";

export function MobileBottomNav() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const [user, setUser] = useState<Session["user"] | null>(null);
  const [cartCount, setCartCount] = useState<number>(0);

  useEffect(() => {
    getSession().then((s) => setUser(s?.user ?? null));
  }, []);

  // Sincronizează numărul de produse din coș (localStorage + eveniment custom)
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const raw = localStorage.getItem("x2pay_cart");
        if (!raw) {
          setCartCount(0);
          return;
        }
        const items = JSON.parse(raw);
        const total = Array.isArray(items)
          ? items.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0)
          : 0;
        setCartCount(total);
      } catch {
        setCartCount(0);
      }
    };

    updateCartCount();
    window.addEventListener("storage", updateCartCount);
    window.addEventListener("cart-updated", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("cart-updated", updateCartCount);
    };
  }, []);

  const item = (href: string) => {
    const full = `/${locale}${href}`;
    const active = href === "" ? pathname === full : pathname.startsWith(full);
    return `flex flex-col items-center gap-1 py-1 text-[11px] transition-colors ${
      active ? "font-semibold text-brand-500" : "font-medium text-gray-500 hover:text-gray-800"
    }`;
  };

  return (
    <nav className="fixed right-0 bottom-0 left-0 z-50 border-t border-gray-200/80 bg-white/95 px-1 pt-1.5 pb-2 backdrop-blur-md md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 items-end">
        {/* 1. Acasă */}
        <Link href={`/${locale}`} className={item("")}>
          <Home className="h-5 w-5" />
          <span className="truncate">{t("home")}</span>
        </Link>

        {/* 2. Prețuri */}
        <Link href={`/${locale}/pricing`} className={item("/pricing")}>
          <Tag className="h-5 w-5" />
          <span className="truncate">{t("pricing")}</span>
        </Link>

        {/* 3. Centru: Scan QR */}
        <Link
          href={`/${locale}/scan/qr`}
          className="flex flex-col items-center gap-1 text-[11px] font-semibold text-gray-700"
        >
          <span className="bg-brand-gradient -mt-5 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg ring-4 ring-white transition active:scale-95">
            <QrCode className="h-6 w-6" />
          </span>
          <span className="truncate">{t("scanQr")}</span>
        </Link>

        {/* 4. Coș de cumpărături */}
        <Link href={`/${locale}/cart`} className={item("/cart")}>
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="bg-brand-500 absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </span>
          <span className="truncate">{locale === "ro" ? "Coș" : "Cart"}</span>
        </Link>

        {/* 5. Cont */}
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
            <span className="truncate">{t("account")}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
