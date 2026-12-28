"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSession, signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X, ChevronDown, Info, Mail, ArrowRight, LogOut, ShoppingBag } from "lucide-react";
import { LocaleFlag } from "@/components/ui/LocaleFlag";
import { getCart } from "@/lib/cart";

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

const LOGOUT: Record<string, string> = { ro: "Ieși din cont", en: "Sign out", hu: "Kijelentkezés" };
const CART_LABEL: Record<string, string> = { ro: "Coș de cumpărături", en: "Shopping cart", hu: "Kosár" };

function Avatar({ user }: { user: NonNullable<Session["user"]> }) {
  return user.image ? (
    <img src={user.image} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full object-cover" />
  ) : (
    <span className="bg-brand-gradient flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white">
      {(user.name || user.email || "?").charAt(0).toUpperCase()}
    </span>
  );
}

export function Header() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [user, setUser] = useState<Session["user"] | null>(null);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    setMobileOpen(false);
    setLangOpen(false);
  }, [pathname]);

  useEffect(() => {
    getSession().then((s) => setUser(s?.user ?? null));
  }, []);

  useEffect(() => {
    const syncCart = () => {
      const total = getCart().reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(total);
    };

    syncCart();
    window.addEventListener("cart-updated", syncCart);
    window.addEventListener("storage", syncCart);
    return () => {
      window.removeEventListener("cart-updated", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, []);

  const logout = () => signOut({ callbackUrl: `/${locale}` });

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
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between rounded-full border border-gray-200/80 bg-white/95 px-4 shadow-lg shadow-gray-900/5 backdrop-blur-md sm:px-6">
          <Link href={`/${locale}`} className="flex items-center text-2xl font-extrabold tracking-tight hover:opacity-90">
            <span className="text-brand-gradient">x2</span>
            <span className="text-ink">
              pay
              <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-brand-red align-top" />
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full bg-gray-100/80 p-1 md:flex">
            {DESKTOP_LINKS.map((item) => (
              <Link
                key={item.key}
                href={`/${locale}${item.href}`}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  isActive(item.href)
                    ? "bg-brand-gradient font-semibold text-white shadow-sm"
                    : "text-gray-600 hover:bg-white/60 hover:text-ink"
                }`}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {/* Selector limbă */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                onBlur={() => setTimeout(() => setLangOpen(false), 180)}
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50/70 px-3 py-1.5 text-xs font-bold text-gray-800 hover:bg-white"
              >
                <LocaleFlag code={locale} />
                <span className="uppercase">{locale}</span>
                <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform ${langOpen ? "rotate-180" : ""}`} />
              </button>

              <div
                className={`absolute right-0 mt-2 w-40 rounded-2xl border border-gray-100 bg-white p-1.5 shadow-xl transition ${
                  langOpen ? "opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
                }`}
              >
                {LOCALES.map((loc) => (
                  <Link
                    key={loc.code}
                    href={switchLocalePath(loc.code)}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium ${
                      locale === loc.code ? "bg-brand-50 font-bold text-brand-500" : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <LocaleFlag code={loc.code} />
                    {loc.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Coș de cumpărături (Desktop) */}
            <Link
              href={`/${locale}/cart`}
              aria-label={CART_LABEL[locale] || CART_LABEL.en}
              title={CART_LABEL[locale] || CART_LABEL.en}
              className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition ${
                isActive("/cart")
                  ? "border-brand-500 bg-brand-50 text-brand-500"
                  : "border-gray-200 bg-gray-50/70 text-gray-700 hover:bg-white hover:text-ink"
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="bg-brand-500 absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <>
                <Link
                  href={`/${locale}/dashboard`}
                  className="flex items-center gap-2 rounded-full border border-gray-200 py-1 pr-4 pl-1 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                >
                  <Avatar user={user} />
                  <span className="max-w-32 truncate">{user.name || user.email}</span>
                </Link>
                <button type="button" onClick={logout} aria-label={LOGOUT[locale]} title={LOGOUT[locale]} className="rounded-full p-2 text-gray-500 hover:bg-gray-100">
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link href={`/${locale}/login`} className="rounded-full border border-gray-200 px-4 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  {t("signIn")}
                </Link>
                <Link href={`/${locale}/register`} className="bg-brand-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold text-white">
                  {t("getStarted")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 md:hidden">
            {user && <Avatar user={user} />}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100"
              aria-label="Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <div
            className={`absolute top-[calc(100%+10px)] right-0 left-0 z-50 rounded-3xl border border-gray-200 bg-white p-4 shadow-2xl transition md:hidden ${
              mobileOpen ? "opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
            }`}
          >
            {user && (
              <div className="mb-3 flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
                <Avatar user={user} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-gray-800">{user.name}</p>
                  <p className="truncate text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
              <span className="text-xs font-bold text-gray-400">{t("language")}</span>
              <div className="flex gap-1.5">
                {LOCALES.map((loc) => (
                  <Link
                    key={loc.code}
                    href={switchLocalePath(loc.code)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase ${
                      locale === loc.code ? "bg-brand-50 text-brand-500" : "bg-gray-50 text-gray-600"
                    }`}
                  >
                    <LocaleFlag code={loc.code} className="h-3 w-4" />
                    {loc.code}
                  </Link>
                ))}
              </div>
            </div>

            <div className="my-2.5 flex flex-col gap-1">
              {MOBILE_DRAWER_LINKS.map((item) => (
                <Link
                  key={item.key}
                  href={`/${locale}${item.href}`}
                  className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive(item.href) ? "bg-brand-50 font-semibold text-brand-500" : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {t(item.key)}
                </Link>
              ))}
            </div>

            {user ? (
              <>
                <Link href={`/${locale}/dashboard`} className="bg-brand-gradient flex w-full items-center justify-center rounded-full py-2.5 text-sm font-semibold text-white">
                  Dashboard
                </Link>
                <button type="button" onClick={logout} className="mt-2 flex w-full items-center justify-center gap-2 py-2 text-sm font-medium text-gray-600">
                  <LogOut className="h-4 w-4" />
                  {LOGOUT[locale]}
                </button>
              </>
            ) : (
              <Link href={`/${locale}/register`} className="bg-brand-gradient flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white">
                {t("createAccount")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      <div
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-gray-900/25 transition-opacity md:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
    </>
  );
}
