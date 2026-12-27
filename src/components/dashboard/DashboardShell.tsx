"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useTranslations } from "next-intl";
import { LogOut, Menu, Moon, Sun, X, Globe, ExternalLink } from "lucide-react";
import { MODULES, type Role } from "./modules";

const THEME = `
.dash{--bg:#fffaf5;--card:#ffffff;--text:#1f2937;--muted:#6b7280;--line:#fdba74;--accent:#c2410c;color-scheme:light}
.dash[data-theme="dark"]{--bg:#1e1e1e;--card:#252526;--text:#d4d4d4;--muted:#9d9d9d;--line:#3c3c3c;--accent:#fb923c;color-scheme:dark;font-family:Monaco,Menlo,Consolas,monospace}
`;

type Props = { locale: string; role: Role; name: string; children: React.ReactNode };

export function DashboardShell({ locale, role, name, children }: Props) {
  const pathname = usePathname();
  const t = useTranslations("Dashboard");
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const items = MODULES.filter((m) => m.roles.includes(role));

  useEffect(() => {
    const saved = localStorage.getItem("x2pay-theme");
    setDark(saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const toggle = () => {
    localStorage.setItem("x2pay-theme", dark ? "light" : "dark");
    setDark(!dark);
  };

const isActive = (href: string) => {
  // Normalizează pathname (scoate locale-ul)
  let cleanPath = pathname;
  const locales = ["ro", "en", "hu"];
  for (const loc of locales) {
    if (cleanPath.startsWith(`/${loc}/`) || cleanPath === `/${loc}`) {
      cleanPath = cleanPath.replace(`/${loc}`, "") || "/";
      break;
    }
  }

  if (href === "/dashboard") {
    return cleanPath === "/dashboard" || cleanPath === "/dashboard/";
  }

  return cleanPath === href || cleanPath.startsWith(href + "/");
};

  return (
    <div data-theme={dark ? "dark" : "light"} className="dash min-h-dvh bg-[var(--bg)] text-[var(--text)] md:flex">
      <style>{THEME}</style>

      {open && (
        <div aria-hidden="true" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/50 md:hidden" />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--line)] bg-[var(--card)] p-4 transition-transform md:static md:w-60 md:shrink-0 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t("closeMenu")}
          className="absolute top-5 right-4 p-1 md:hidden"
        >
          <X className="h-5 w-5" />
        </button>

        <Link href={`/${locale}`} className="block px-3 py-2 text-2xl font-black text-[var(--accent)]">
          x2pay
        </Link>

        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
          {items.map((m) => (
            <Link
              key={m.href}
              href={`/${locale}${m.href}`}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive(m.href)
                  ? "bg-orange-600 text-white"
                  : "text-[var(--muted)] hover:bg-[var(--bg)]"
              }`}
            >
              <m.icon className="h-5 w-5 shrink-0" />
              {t(m.key)}
            </Link>
          ))}
        </nav>

        <div className="mt-4 border-t border-[var(--line)] pt-4 space-y-1">
          {/* Language */}
          <div className="flex items-center gap-1 px-3 py-2">
            <Globe className="h-4 w-4 text-[var(--muted)]" />
            {["ro", "en", "hu"].map((code) => (
              <Link
                key={code}
                href={pathname.replace(`/${locale}`, `/${code}`)}
                className={`rounded px-2 py-1 text-xs font-medium ${
                  code === locale ? "bg-orange-600 text-white" : "text-[var(--muted)] hover:bg-[var(--bg)]"
                }`}
              >
                {code.toUpperCase()}
              </Link>
            ))}
          </div>

          <Link
            href={`/${locale}`}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--bg)] transition"
          >
            <ExternalLink className="h-5 w-5" />
            <span>Site public</span>
          </Link>

          <button
            type="button"
            onClick={toggle}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--bg)] transition"
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            <span>{dark ? t("light") : t("dark")}</span>
          </button>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: `/${locale}` })}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
          >
            <LogOut className="h-5 w-5" />
            <span>{t("signOut")}</span>
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center gap-3 border-b border-[var(--line)] bg-[var(--card)] px-4 md:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t("openMenu")}
            className="rounded-lg border border-[var(--line)] p-2 md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="truncate font-semibold">{name}</p>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}