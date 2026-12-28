import Link from "next/link";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { Check, ArrowRight, Zap, Cpu } from "lucide-react";

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Pricing");

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-orange-100 bg-gradient-to-br from-orange-50 via-white to-orange-50/40 pt-16 pb-14 sm:pt-24 sm:pb-20">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-orange-200/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-orange-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <span className="inline-block rounded-full bg-orange-100 px-4 py-1.5 text-xs font-bold tracking-widest text-orange-600 uppercase">
            {t("eyebrow")}
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-600">
            {t("subtitle")}
          </p>
        </div>
      </section>

      {/* Plans */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid gap-8 md:grid-cols-2">
          {/* Plan 1 - 250 EUR (x2qsmart Payments) */}
          <div className="relative flex flex-col justify-between rounded-3xl border border-gray-200 bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div>
              <div className="flex items-center gap-3">
                <Cpu className="h-6 w-6 text-orange-500" />
                <h2 className="text-xl font-bold text-gray-900">{t("plan1Name")}</h2>
              </div>

              <div className="mt-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-extrabold text-gray-900">250</span>
                  <span className="text-xl font-medium text-gray-500">EUR</span>
                </div>
                <p className="mt-1 text-sm font-medium text-orange-600">{t("perModule")}</p>
              </div>

              <div className="mt-6 space-y-3 rounded-2xl bg-gray-50 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{t("modules")}</span>
                  <span className="font-bold text-gray-900">1</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{t("subscription")}</span>
                  <span className="font-bold text-emerald-600">0 EUR</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{t("products")}</span>
                  <span className="font-bold text-gray-900">10</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{t("commission")}</span>
                  <span className="font-bold text-gray-900">8%</span>
                </div>
              </div>

              <ul className="mt-6 space-y-3">
                {[t("p1f1"), t("p1f2"), t("p1f3"), t("p1f4"), t("p2f5"), t("Conectivity")].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-gray-700">
                    <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/${locale}/x2qsmart`}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full border border-orange-200 px-6 py-3.5 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
            >
              {t("buy")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Plan 2 - 450 EUR (x2qsmart Full - 1 modul) */}
          <div className="relative flex flex-col justify-between rounded-3xl border border-orange-300 bg-gradient-to-b from-orange-50 to-white p-8 shadow-lg shadow-orange-500/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-orange-600 px-4 py-1 text-xs font-bold text-white">
              {t("bestValue")}
            </span>

            <div>
              <div className="flex items-center gap-3">
                <Zap className="h-6 w-6 text-orange-600" />
                <h2 className="text-xl font-bold text-gray-900">{t("plan2Name")}</h2>
              </div>

              <div className="mt-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-extrabold text-gray-900">450</span>
                  <span className="text-xl font-medium text-gray-500">EUR</span>
                </div>
                <p className="mt-1 text-sm font-medium text-orange-600">{t("perModule")}</p>
              </div>

              <div className="mt-6 space-y-3 rounded-2xl bg-orange-100/60 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{t("modules")}</span>
                  <span className="font-bold text-orange-600">1</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{t("subscription")}</span>
                  <span className="font-bold text-emerald-600">0 EUR</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{t("products")}</span>
                  <span className="font-bold text-gray-900">30</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{t("commission")}</span>
                  <span className="font-bold text-gray-900">8%</span>
                </div>
              </div>

              <ul className="mt-6 space-y-3">
                {[t("p2f1"), t("p2f2"), t("p2f3"), t("p2f4"), t("p2f5"), t("Conectivity")].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-gray-700">
                    <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/${locale}/x2qsmart`}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-orange-700"
            >
              {t("buy")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <p className="mt-12 text-center text-sm text-gray-500">
          {t("note")}
        </p>
      </section>

      {/* CTA */}
      <section className="border-t border-orange-100 bg-orange-50/40 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{t("ctaTitle")}</h2>
          <p className="mt-3 text-gray-600">{t("ctaText")}</p>
          <Link
            href={`/${locale}/contact`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange-600 px-8 py-4 font-semibold text-white hover:bg-orange-700"
          >
            {t("ctaButton")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
