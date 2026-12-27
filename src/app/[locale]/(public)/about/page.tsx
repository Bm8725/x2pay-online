import Link from "next/link";
import { setRequestLocale, getTranslations } from "next-intl/server";
import {
  ArrowRight,
  ShieldCheck,
  Radio,
  Cpu,
  Building2,
  CheckCircle2,
} from "lucide-react";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("AboutPage");

  const stats = [
    { value: t("stat1Value"), label: t("stat1Label") },
    { value: t("stat2Value"), label: t("stat2Label") },
    { value: t("stat3Value"), label: t("stat3Label") },
  ];

  const pillars = [
    { icon: ShieldCheck, step: "01", title: t("pillar1Title"), desc: t("pillar1Desc") },
    { icon: Radio, step: "02", title: t("pillar2Title"), desc: t("pillar2Desc") },
    { icon: Cpu, step: "03", title: t("pillar3Title"), desc: t("pillar3Desc") },
  ];

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-50/40 border-b border-orange-100 pt-16 pb-14 sm:pt-24 sm:pb-20">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-orange-200/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-orange-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-1.5 text-xs font-bold tracking-widest text-orange-600 uppercase shadow-sm">
              <Building2 className="h-3.5 w-3.5" />
              {t("eyebrow")}
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl lg:leading-[1.1]">
              {t("title")}
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-gray-600">
              {t("subtitle")}
            </p>
          </div>

          {/* Stats */}
          <div className="mt-14 grid grid-cols-1 divide-y divide-orange-200/60 border-y border-orange-200/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {stats.map((stat, idx) => (
              <div key={idx} className="py-6 sm:px-8 sm:py-8 sm:first:pl-0 sm:last:pr-0">
                <div className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-3xl font-extrabold text-transparent sm:text-4xl">
                  {stat.value}
                </div>
                <div className="mt-1.5 text-sm font-medium text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story + Image 1 */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-orange-600 uppercase">
                {t("storyEyebrow")}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                {t("storyTitle")}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-gray-600">{t("storyP1")}</p>
              <p className="mt-4 text-base leading-relaxed text-gray-600">{t("storyP2")}</p>
            </div>

            <div className="group relative">
              <div className="absolute -inset-3 rounded-[32px] bg-gradient-to-br from-orange-200 to-orange-100 opacity-50 blur-2xl transition-opacity group-hover:opacity-70" />
              <div className="relative overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-xl">
                <img
                  src="/about2.jpg"
                  alt={t("photoCaption")}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="flex items-center justify-between border-t border-gray-100 bg-white px-5 py-3.5">
                  <span className="text-xs font-semibold text-gray-600">{t("photoCaption")}</span>
                  <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-600">
                    x2pay
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Image 2 + Features */}
      <section className="border-y border-orange-100 bg-orange-50/30 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="group relative order-2 lg:order-1">
              <div className="absolute -inset-3 rounded-[32px] bg-gradient-to-br from-orange-200 to-orange-100 opacity-50 blur-2xl transition-opacity group-hover:opacity-70" />
              <div className="relative overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-xl">
                <img
                  src="/about.jpg"
                  alt=""
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <p className="text-xs font-bold tracking-[0.16em] text-orange-600 uppercase">
                {t("whyEyebrow")}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                {t("whyTitle")}
              </h2>
              <ul className="mt-6 space-y-4">
                {[t("why1"), t("why2"), t("why3"), t("why4")].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.16em] text-orange-600 uppercase">
            {t("pillarsEyebrow")}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {t("pillarsTitle")}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group rounded-3xl border border-gray-200 bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:border-orange-300 hover:shadow-xl hover:shadow-orange-500/10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 transition-colors group-hover:bg-orange-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-sm font-bold text-gray-300 transition-colors group-hover:text-orange-500">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-gray-900">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-gray-500">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-orange-200 bg-gradient-to-r from-orange-50 to-white p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              {t("ctaTitle")}
            </h2>
            <p className="mt-2 text-gray-600">{t("ctaSubtitle")}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/register`}
              className="group inline-flex items-center gap-2 rounded-full bg-orange-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-orange-500/25 transition hover:bg-orange-700"
            >
              {t("ctaPrimary")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href={`/${locale}/contact`}
              className="inline-flex items-center rounded-full border border-orange-200 bg-white px-6 py-3.5 text-sm font-semibold text-gray-900 transition hover:border-orange-400"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}