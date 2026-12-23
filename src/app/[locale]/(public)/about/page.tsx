import { use } from "react";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  ShieldCheck,
  Radio,
  Cpu,
  Building2,
} from "lucide-react";

export default function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("AboutPage");

  const stats = [
    { value: t("stat1Value"), label: t("stat1Label") },
    { value: t("stat2Value"), label: t("stat2Label") },
    { value: t("stat3Value"), label: t("stat3Label") },
  ];

  const pillars = [
    {
      icon: ShieldCheck,
      step: "01",
      title: t("pillar1Title"),
      desc: t("pillar1Desc"),
    },
    {
      icon: Radio,
      step: "02",
      title: t("pillar2Title"),
      desc: t("pillar2Desc"),
    },
    {
      icon: Cpu,
      step: "03",
      title: t("pillar3Title"),
      desc: t("pillar3Desc"),
    },
  ];

  return (
    <div className="bg-white text-ink">
      {/* 1. HERO CORPORATE */}
      <section className="bg-hero-glow border-b border-orange-100/80">
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-brand-50 px-3.5 py-1 text-[11px] font-bold tracking-widest text-brand-500 uppercase">
              <Building2 className="h-3.5 w-3.5" />
              {t("eyebrow")}
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[52px] lg:leading-[1.1]">
              {t("title")}
            </h1>

            <p className="mt-6 text-base leading-relaxed text-gray-500 sm:text-lg">
              {t("subtitle")}
            </p>
          </div>

          {/* 3 Indicatori cheie pe linii fine */}
          <div className="mt-14 grid grid-cols-1 divide-y divide-orange-200/60 border-y border-orange-200/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="py-6 sm:px-8 sm:py-8 sm:first:pl-0 sm:last:pr-0"
              >
                <div className="text-brand-gradient text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {stat.value}
                </div>
                <div className="mt-1.5 text-sm font-medium text-gray-600">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. POVESTEA + LOC DE POZĂ FAINĂ */}
      <section className="bg-section-warm py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Stânga: Text editorial */}
            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-[0.16em] text-brand-500 uppercase">
                {t("storyEyebrow")}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {t("storyTitle")}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-gray-600">
                {t("storyP1")}
              </p>
              <p className="mt-4 text-base leading-relaxed text-gray-600">
                {t("storyP2")}
              </p>
            </div>

            {/* Dreapta: Ramă Poză (pune imaginea ta în public/about.jpg) */}
            <div className="relative lg:col-span-6">
              <div
                aria-hidden="true"
                className="bg-brand-gradient absolute -inset-2 rounded-[32px] opacity-10 blur-xl"
              />
              <div className="relative overflow-hidden rounded-3xl border border-orange-200/80 bg-white shadow-xl shadow-orange-500/5">
                <img
                  src="/about.jpg"
                  alt={t("photoCaption")}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="flex items-center justify-between border-t border-gray-100 bg-white px-5 py-3.5">
                  <span className="text-xs font-semibold text-gray-600">
                    {t("photoCaption")}
                  </span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-500">
                    x2pay.online
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CEI 3 PILONI AI PLATFORMEI */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.16em] text-brand-500 uppercase">
            {t("pillarsEyebrow")}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {t("pillarsTitle")}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group rounded-3xl border border-gray-200/90 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:bg-orange-50/25 hover:shadow-xl hover:shadow-orange-500/5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-gray-300 transition-colors group-hover:text-brand-500">
                    {item.step}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-gray-500">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. CTA FINAL */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="bg-cta-warm flex flex-col items-start justify-between gap-6 rounded-3xl border border-orange-200/70 p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {t("ctaTitle")}
            </h2>
            <p className="mt-2 text-sm text-gray-600 sm:text-base">
              {t("ctaSubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/register`}
              className="bg-brand-gradient group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-brand-500/25 transition hover:opacity-95"
            >
              <span>{t("ctaPrimary")}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              href={`/${locale}/contact`}
              className="inline-flex items-center rounded-full border border-orange-200 bg-white px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-brand-500/40"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
