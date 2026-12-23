"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";

type ConsentState = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
};

const STORAGE_KEY = "x2pay_cookie_consent_v1";

export function CookieConsent() {
  const t = useTranslations("CookieConsent");
  const locale = useLocale();

  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      setOpen(true);
      return;
    }
    try {
      const parsed = JSON.parse(saved) as ConsentState;
      setAnalytics(Boolean(parsed.analytics));
      setMarketing(Boolean(parsed.marketing));
    } catch {
      setOpen(true);
    }
  }, []);

  const persistConsent = (prefs: Omit<ConsentState, "necessary" | "updatedAt">) => {
    const payload: ConsentState = {
      necessary: true,
      analytics: prefs.analytics,
      marketing: prefs.marketing,
      updatedAt: new Date().toISOString(),
    };
    setAnalytics(prefs.analytics);
    setMarketing(prefs.marketing);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    document.cookie = `${STORAGE_KEY}=${encodeURIComponent(
      JSON.stringify({ n: 1, a: prefs.analytics ? 1 : 0, m: prefs.marketing ? 1 : 0 })
    )}; path=/; max-age=15552000; SameSite=Lax`;
    setOpen(false);
    setExpanded(false);
  };

  if (!mounted) return null;

  return (
    <>
      {/* Buton permanent în stânga-jos (deasupra barei pe mobil) pentru modificarea/retragerea consimțământului */}
      {!open && (
        <button
          type="button"
          onClick={() => {
            setExpanded(true);
            setOpen(true);
          }}
          aria-label={t("title")}
          title={t("title")}
          className="fixed bottom-24 left-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-orange-200 bg-white/95 text-brand-500 shadow-lg shadow-gray-900/10 backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-brand-500 hover:bg-brand-50 active:scale-95 md:bottom-6 md:left-6"
        >
          <Cookie className="h-5 w-5" />
        </button>
      )}

      {/* Dialog Preferințe Cookie */}
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={t("title")}
          className="fixed right-4 bottom-24 left-4 z-50 mx-auto max-w-2xl md:right-auto md:bottom-6 md:left-6"
        >
          <div className="rounded-3xl border border-orange-200/90 bg-white/98 p-5 shadow-2xl shadow-gray-900/20 backdrop-blur-xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                  <Cookie className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-ink">{t("title")}</h2>
                  <Link
                    href={`/${locale}/privacy`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-500 hover:underline"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{t("policyLink")}</span>
                  </Link>
                </div>
              </div>

              <button
                type="button"
                onClick={() => persistConsent({ analytics: false, marketing: false })}
                aria-label="Close"
                className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-gray-600 sm:text-sm">
              {t("description")}
            </p>

            {expanded && (
              <div className="mt-4 space-y-2.5 border-t border-gray-100 pt-4">
                <div className="flex items-start justify-between gap-4 rounded-2xl border border-gray-100 bg-gray-50/80 p-3.5">
                  <div>
                    <p className="text-xs font-bold text-ink">{t("catNecessaryTitle")}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-gray-500">
                      {t("catNecessaryDesc")}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked
                    disabled
                    className="mt-1 h-4 w-4 accent-brand-500"
                  />
                </div>

                <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-gray-200/80 bg-white p-3.5 transition hover:border-orange-200">
                  <div>
                    <p className="text-xs font-bold text-ink">{t("catAnalyticsTitle")}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-gray-500">
                      {t("catAnalyticsDesc")}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-brand-500"
                  />
                </label>

                <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-gray-200/80 bg-white p-3.5 transition hover:border-orange-200">
                  <div>
                    <p className="text-xs font-bold text-ink">{t("catMarketingTitle")}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-gray-500">
                      {t("catMarketingDesc")}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-brand-500"
                  />
                </label>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:border-orange-200 hover:bg-gray-50"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-brand-500" />
                <span>{t("customize")}</span>
              </button>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => persistConsent({ analytics: false, marketing: false })}
                  className="rounded-full border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-ink transition hover:bg-gray-50"
                >
                  {t("rejectOptional")}
                </button>

                {expanded ? (
                  <button
                    type="button"
                    onClick={() => persistConsent({ analytics, marketing })}
                    className="bg-brand-gradient rounded-full px-5 py-2 text-xs font-bold text-white shadow-sm shadow-brand-500/25 transition hover:opacity-95"
                  >
                    {t("savePreferences")}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => persistConsent({ analytics: true, marketing: true })}
                    className="bg-brand-gradient rounded-full px-5 py-2 text-xs font-bold text-white shadow-sm shadow-brand-500/25 transition hover:opacity-95"
                  >
                    {t("acceptAll")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
