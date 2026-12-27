"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useTranslations } from "next-intl";
import { LogOut, Menu, Moon, Sun, X } from "lucide-react";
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
    const full = `/${locale}${href}`;
    if (href === "/dashboard") {
      return pathname === full;
    }
    return pathname === full || pathname.startsWith(full + "/");
  };

  return (
    <div data-theme={dark ? "dark" : "light"} className="dash min-h-dvh bg-[var(--bg)] text-[var(--text)] md:flex">
      <style>{THEME}</style>

      {open && (
        <div aria-hidden="true" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/50 md:hidden" />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-[var(--line)] bg-[var(--card)] p-4 transition-transform md:static md:w-60 md:shrink-0 md:translate-x-0 ${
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
        <nav className="mt-6 space-y-1">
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
              <m.icon className="h-5 w-5" />
              {t(m.key)}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--card)] px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={t("openMenu")}
              className="rounded-lg border border-[var(--line)] p-2 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="truncate font-semibold">{name}</p>
          </div>

          <div className="flex items-center gap-1">
            {/* Language switcher */}
            {["ro", "en", "hu"].map((code) => (
              <Link
                key={code}
                href={pathname.replace(`/${locale}`, `/${code}`)}
                className={`rounded-md px-2 py-1 text-xs font-medium ${
                  code === locale
                    ? "ring-2 ring-[var(--accent)] text-[var(--accent)]"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                {code.toUpperCase()}
              </Link>
            ))}

            <button
              type="button"
              onClick={toggle}
              aria-label={dark ? t("light") : t("dark")}
              className="rounded-lg p-2.5 hover:bg-[var(--bg)]"
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: `/${locale}` })}
              aria-label={t("signOut")}
              className="rounded-lg p-2.5 hover:bg-[var(--bg)]"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}