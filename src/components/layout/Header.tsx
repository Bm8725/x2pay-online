"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSession, signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { useLocale, useTranslations } from "next-intl";
import {
  Menu, X, ChevronDown, Info, Mail, ArrowRight, LogOut, ShoppingBag,
  Banknote, Building2, Coffee, Car, Milk, QrCode, ShoppingBasket, Zap, type LucideIcon,
} from "lucide-react";
import { LocaleFlag } from "@/components/ui/LocaleFlag";
import { getCart } from "@/lib/cart";

const LOCALES = [
  { code: "ro", label: "Română" },
  { code: "en", label: "English" },
  { code: "hu", label: "Magyar" },
] as const;

const MOBILE_DRAWER_LINKS = [
  { key: "home", href: "", icon: Building2 },
  { key: "pricing", href: "/pricing", icon: Banknote },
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

/* ===== Meniu desktop cu panouri la hover ===== */
type L = { ro: string; en: string; hu: string };
type Item = { icon: LucideIcon; href: string; title: L; text: L };
type Menu = { id: string; label: L; href?: string; items?: Item[]; promo?: { title: L; cta: L; href: string } };

const MENUS: Menu[] = [
  {
    id: "product",
    label: { ro: "Produs", en: "Product", hu: "Termék" },
    items: [
      { icon: QrCode, href: "/about", title: { ro: "Plată prin QR", en: "QR payments", hu: "QR fizetés" },
        text: { ro: "Clientul scanează și plătește", en: "Customers scan and pay", hu: "Beolvas és fizet" } },
      { icon: ShoppingBasket, href: "/about", title: { ro: "MDB cashless", en: "MDB cashless", hu: "MDB cashless" },
        text: { ro: "Pentru automate de vânzare", en: "For vending machines", hu: "Árusító automatákhoz" } },
      { icon: Banknote, href: "/about", title: { ro: "Acceptor SSP", en: "SSP acceptor", hu: "SSP elfogadó" },
        text: { ro: "În locul cititorului de bancnote", en: "Replaces the note reader", hu: "A bankjegyolvasó helyett" } },
      { icon: Zap, href: "/about", title: { ro: "Impulsuri", en: "Pulse", hu: "Impulzus" },
        text: { ro: "Pentru aparate mai vechi", en: "For older machines", hu: "Régebbi gépekhez" } },
    ],
    promo: { title: { ro: "Modulul x2qsmart", en: "The x2qsmart module", hu: "Az x2qsmart modul" },
             cta: { ro: "Vezi prețurile", en: "See pricing", hu: "Árak" }, href: "/pricing" },
  },
  {
    id: "solutions",
    label: { ro: "Soluții", en: "Solutions", hu: "Megoldások" },
    items: [
      { icon: Coffee, href: "/contact", title: { ro: "Cafea", en: "Coffee", hu: "Kávé" },
        text: { ro: "Automate de cafea", en: "Coffee machines", hu: "Kávéautomaták" } },
      { icon: Milk, href: "/contact", title: { ro: "Lapte", en: "Milk", hu: "Tej" },
        text: { ro: "Dozatoare de lapte", en: "Milk dispensers", hu: "Tejautomaták" } },
      { icon: ShoppingBasket, href: "/contact", title: { ro: "Vending", en: "Vending", hu: "Vending" },
        text: { ro: "Snack și băuturi", en: "Snacks and drinks", hu: "Snack és ital" } },
      { icon: Car, href: "/contact", title: { ro: "Spălătorii", en: "Car wash", hu: "Autómosó" },
        text: { ro: "Spălătorii self-service", en: "Self-service car wash", hu: "Önkiszolgáló mosó" } },
    ],
    promo: { title: { ro: "Ai alt tip de aparat?", en: "A different machine?", hu: "Más típusú gép?" },
             cta: { ro: "Scrie-ne", en: "Talk to us", hu: "Írj nekünk" }, href: "/contact" },
  },
  { id: "pricing", label: { ro: "Prețuri", en: "Pricing", hu: "Árak" }, href: "/pricing" },
  {
    id: "company",
    label: { ro: "Companie", en: "Company", hu: "Cég" },
    items: [
      { icon: Building2, href: "/about", title: { ro: "Despre noi", en: "About us", hu: "Rólunk" },
        text: { ro: "Cine este x2pay", en: "Who we are", hu: "Kik vagyunk" } },
      { icon: Mail, href: "/contact", title: { ro: "Contact", en: "Contact", hu: "Kapcsolat" },
        text: { ro: "Vânzări și suport", en: "Sales and support", hu: "Értékesítés és támogatás" } },
    ],
  },
];

function DesktopNav() {
  const locale = useLocale() as keyof L;
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [last, setLast] = useState("product");   // continutul ramane cat se inchide
  const show = (id: string | null) => { clearTimeout(timer.current); setOpen(id); if (id) setLast(id); };
  const hideSoon = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(null), 150); };

  useEffect(() => { setOpen(null); }, [pathname]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pill = "flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-medium transition-colors duration-200 xl:px-5";

  return (
    <nav
      className="hidden items-center gap-1 lg:flex"
      onMouseLeave={hideSoon}
      onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && hideSoon()}
    >
      {MENUS.map((m) =>
        m.href ? (
          <Link key={m.id} href={`/${locale}${m.href}`} onMouseEnter={() => show(null)} onFocus={() => show(null)}
            className={`${pill} text-[#0b1b3b] hover:bg-[#eef2ff]`}>
            {m.label[locale]}
          </Link>
        ) : (
          <button key={m.id} type="button" aria-expanded={open === m.id}
            onMouseEnter={() => show(m.id)} onFocus={() => show(m.id)} onClick={() => show(m.id)}
            className={`${pill} ${open === m.id ? "bg-[#0b1b3b] text-white" : "text-[#0b1b3b] hover:bg-[#eef2ff]"}`}>
            {m.label[locale]}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open === m.id ? "rotate-180" : ""}`} />
          </button>
        )
      )}

      {/* mereu in pagina: se anima doar aparitia, fara reconstruire */}
      <div
        className={`absolute top-full right-0 left-0 z-50 pt-3 transition-[visibility] duration-300 ${open ? "visible" : "pointer-events-none invisible"}`}
        onMouseEnter={() => show(last)}
      >
        <div
          className={`rounded-[1.75rem] border border-white/70 bg-white/85 p-4 shadow-2xl ring-1 shadow-gray-900/15 ring-gray-900/5 backdrop-blur-2xl backdrop-saturate-150 transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none xl:p-6 ${
            open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
          }`}
        >
          <div className="grid">
            {MENUS.filter((m) => m.items).map((m) => (
              <div
                key={m.id}
                className={`flex gap-4 transition-[opacity,visibility] duration-200 [grid-area:1/1] xl:gap-6 ${
                  last === m.id ? "opacity-100" : "invisible opacity-0"
                }`}
              >
                <div className="grid flex-1 grid-cols-2 content-start gap-2 xl:gap-3">
                  {m.items!.map(({ icon: Icon, href, title, text }) => (
                    <Link key={title.en} href={`/${locale}${href}`} onClick={() => setOpen(null)}
                      className="group flex items-center gap-4 rounded-2xl p-4 transition-colors duration-200 hover:bg-[#eef2ff] xl:p-5">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eef2ff] text-[#1f4bff] transition-colors group-hover:bg-[#1f4bff] group-hover:text-white xl:h-14 xl:w-14">
                        <Icon className="h-6 w-6 xl:h-7 xl:w-7" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="text-ink block text-base font-bold xl:text-lg">{title[locale]}</span>
                        <span className="block text-sm text-gray-600 xl:text-[15px]">{text[locale]}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 -translate-x-1 text-[#1f4bff] opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  ))}
                </div>
                {m.promo && (
                  <Link href={`/${locale}${m.promo.href}`} onClick={() => setOpen(null)}
                    className="group relative flex min-h-56 w-64 shrink-0 flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br from-[#0b1b3b] via-[#132a63] to-[#1f4bff] p-6 text-white xl:w-80 xl:p-8">
                    <QrCode aria-hidden="true" className="absolute -right-8 -bottom-8 h-48 w-48 opacity-15" />
                    <span className="relative text-2xl font-extrabold xl:text-3xl">{m.promo.title[locale]}</span>
                    <span className="relative inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0b1b3b] transition-transform group-hover:translate-x-1">
                      {m.promo.cta[locale]} <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

/* ===== Header ===== */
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

  const isActive = (href: string) => pathname.startsWith(`/${locale}${href}`);

  return (
    <>
      <header className="sticky top-0 z-50 w-full px-4 pt-4 sm:px-6 lg:px-8">
        <div className="relative mx-auto flex h-16 max-w-7xl lg:h-[4.5rem] items-center justify-between rounded-full px-4 before:absolute before:inset-0 before:-z-10 before:rounded-full before:border before:border-white/60 before:bg-white/70 before:shadow-lg before:shadow-gray-900/10 before:backdrop-blur-xl before:backdrop-saturate-150 sm:px-6">
          <Link href={`/${locale}`} className="flex items-center text-2xl font-extrabold tracking-tight hover:opacity-90">
            <span className="text-brand-gradient">x2</span>
            <span className="text-ink">
              pay
              <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-brand-red align-top" />
            </span>
          </Link>

          <DesktopNav />

          <div className="hidden items-center gap-2.5 lg:flex">
            {/* Selector limbă */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                aria-expanded={langOpen}
                onBlur={() => setTimeout(() => setLangOpen(false), 180)}
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50/70 px-3 py-1.5 text-xs font-bold text-gray-800 hover:bg-white"
              >
                <LocaleFlag code={locale} />
                <span className="uppercase">{locale}</span>
                <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform ${langOpen ? "rotate-180" : ""}`} />
              </button>

              <div
                className={`absolute right-0 z-[60] mt-2 w-44 rounded-2xl border border-gray-100 bg-white p-1.5 shadow-xl transition ${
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
                <Link href={`/${locale}/login`} className="rounded-full border border-[#0b1b3b]/15 px-5 py-2 text-sm font-semibold text-[#0b1b3b] transition-colors hover:bg-[#eef2ff]">
                  {t("signIn")}
                </Link>
                <Link href={`/${locale}/register`} className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1b3b] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1f4bff]">
                  {t("getStarted")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 lg:hidden">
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
            className={`absolute top-[calc(100%+10px)] right-0 left-0 z-50 rounded-3xl border border-white/60 bg-white/85 p-4 max-h-[calc(100dvh-7rem)] overflow-y-auto shadow-2xl backdrop-blur-2xl backdrop-saturate-150 transition lg:hidden ${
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
                    item.href && isActive(item.href) ? "bg-brand-50 font-semibold text-brand-500" : "text-gray-700 hover:bg-gray-50"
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
        className={`fixed inset-0 z-40 bg-gray-900/25 transition-opacity lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
    </>
  );
}