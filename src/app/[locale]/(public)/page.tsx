import { use } from "react";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Wallet,
  Activity,
  Percent,
  CheckCircle2,
} from "lucide-react";

function DemoQrCard({ locale }: { locale: string }) {
  const size = 21;
  const modules: { r: number; c: number; accent?: boolean }[] = [];

  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  const isCenterLogo = (r: number, c: number) =>
    r >= 8 && r <= 12 && c >= 8 && c <= 12;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c) || isCenterLogo(r, c)) continue;
      const hash = (r * 31 + c * 17 + (r ^ c) * 7) % 11;
      if (hash < 5) {
        modules.push({ r, c, accent: (r + c) % 5 === 0 });
      }
    }
  }

  return (
    <Link
      href={`/${locale}/pay/demo`}
      className="group block w-full max-w-[320px] rounded-3xl border border-orange-200/80 bg-white p-6 shadow-2xl shadow-black/25 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/50"
    >
      {/* Header Card */}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-[10px] font-bold tracking-widest text-brand-500 uppercase">
          INSTANT QR CHECKOUT
        </span>
        <ArrowUpRight className="h-4 w-4 text-gray-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-500" />
      </div>

      {/* Zona pătrată cu intercalare smooth QR <-> Payment Approved */}
      <div className="relative my-5 aspect-square w-full overflow-hidden rounded-2xl border border-orange-100 bg-orange-50/30 p-4">
        {/* Strat 1: Codul QR + raza de scanare */}
        <div className="animate-cycle-qr absolute inset-4">
          <div className="animate-qr-laser pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-brand-500 to-transparent opacity-85" />

          <svg
            viewBox={`-1 -1 ${size + 2} ${size + 2}`}
            role="img"
            aria-label="Demo QR Code x2pay.online"
            className="block h-auto w-full"
          >
            <defs>
              <linearGradient id="qrBrand" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff5500" />
                <stop offset="100%" stopColor="#e61e1e" />
              </linearGradient>
            </defs>

            {[
              { x: 0, y: 0 },
              { x: size - 7, y: 0 },
              { x: 0, y: size - 7 },
            ].map((pos, idx) => (
              <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
                <rect
                  x="0"
                  y="0"
                  width="7"
                  height="7"
                  rx="1.8"
                  fill="none"
                  stroke="#111827"
                  strokeWidth="1"
                />
                <rect x="2" y="2" width="3" height="3" rx="0.9" fill="url(#qrBrand)" />
              </g>
            ))}

            {modules.map((m) => (
              <rect
                key={`${m.r}-${m.c}`}
                x={m.c + 0.12}
                y={m.r + 0.12}
                width="0.76"
                height="0.76"
                rx="0.25"
                fill={m.accent ? "url(#qrBrand)" : "#111827"}
              />
            ))}

            <rect x="8.2" y="8.2" width="4.6" height="4.6" rx="1.2" fill="#fff5ed" />
            <text
              x="10.5"
              y="11.35"
              textAnchor="middle"
              fontSize="2.6"
              fontWeight="800"
              className="font-sans"
              fill="url(#qrBrand)"
            >
              x2
            </text>
          </svg>
        </div>

        {/* Strat 2: Payment Approved + IoT Dispatch */}
        <div className="animate-cycle-paid pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/98 p-5 text-center">
          <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
            <CheckCircle2 className="h-7 w-7" />
          </div>

          <p className="mt-3 text-[11px] font-bold tracking-wider text-emerald-600 uppercase">
            Payment Approved
          </p>

          <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
            25.00 RON
          </p>

          <p className="mt-1 text-xs font-medium text-gray-400">
            Apple Pay • Viva.com
          </p>

          <div className="mt-3.5 inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-[11px] font-semibold text-gray-700">
            IoT Relay Triggered
          </div>
        </div>
      </div>

      {/* Footer Card */}
      <div className="flex items-center justify-between border-t border-gray-100 pt-3.5">
        <div>
          <span className="block text-[11px] font-medium text-gray-400">Demo amount</span>
          <strong className="text-base font-extrabold text-ink">25.00 RON</strong>
        </div>
        <span className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-200 group-hover:bg-brand-500">
          Apple Pay / Card
        </span>
      </div>
    </Link>
  );

}

export default function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("HomePage");

  const cards = [
    {
      icon: Wallet,
      title: t("card1Title"),
      desc: t("card1Desc"),
    },
    {
      icon: Activity,
      title: t("card2Title"),
      desc: t("card2Desc"),
    },
    {
      icon: Percent,
      title: t("card3Title"),
      desc: t("card3Desc"),
    },
  ];

  return (
    <div className="bg-white text-ink">

      {/* 1. HERO CORPORATE PE POZĂ DARK CU ACCENTE PORTOCALII */}
      <section className="relative overflow-hidden bg-ink text-white">
        {/* Strat Poză Fundal + Overlay Portocaliu-Dark */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <img
            src="/x2pay.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-45"
          />
          {/* Gradient întunecat în stânga pentru contrast maxim pe text + aură portocalie */}
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950/95 via-gray-950/75 to-gray-950/40" />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(55% 60% at 85% 20%, rgba(255, 85, 0, 0.25) 0%, rgba(255, 85, 0, 0) 100%)",
            }}
          />
        </div>

        {/* Conținutul Hero (z-10 deasupra fundalului) */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
      

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                {t("title")}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-300 sm:text-lg">
                {t("text")}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href={`/${locale}/register`}
                  className="bg-brand-gradient inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:opacity-95"
                >
                  <span>{t("primaryCta")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href={`/${locale}/pricing`}
                  className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-orange-400/50 hover:bg-white/15"
                >
                  {t("secondaryCta")}
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-6 text-xs font-medium text-gray-300">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-brand-500" />
                  {t("trust1")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-brand-500" />
                  {t("trust2")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-brand-500" />
                  {t("trust3")}
                </span>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <DemoQrCard locale={locale} />
            </div>
          </div>
        </div>
      </section>



      {/* 2. SECȚIUNEA CU POZA TA REALĂ */}
      <section className="bg-section-warm border-y border-orange-100/80 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-orange-200/70 bg-white shadow-md shadow-orange-500/5">
                <img
                  src="/automat.jpg"
                  alt="Plată cu QR la automat x2pay"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-white px-4 py-2 text-xs font-semibold text-ink shadow-sm sm:absolute sm:-bottom-4 sm:left-6 sm:mt-0">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>{t("showcaseBadge")}</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-[0.16em] text-brand-500 uppercase">
                {t("showcaseEyebrow")}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {t("showcaseTitle")}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-500 sm:text-lg">
                {t("showcaseText")}
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* 3. CELE 3 CARDURI CORPORATE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.16em] text-brand-500 uppercase">
            {t("cardsEyebrow")}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {t("cardsTitle")}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="rounded-3xl border border-gray-200/90 bg-white p-7 transition hover:border-brand-500/40 hover:bg-orange-50/30 hover:shadow-lg hover:shadow-orange-500/5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                  <Icon className="h-5 w-5" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-ink">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

 {/* OFERTE HARDWARE */}
<section className="bg-section-warm border-y border-orange-100/80 py-16 lg:py-24">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div className="max-w-2xl">
      <p className="text-xs font-bold tracking-[0.16em] text-brand-500 uppercase">
        {t("hwEyebrow")}
      </p>
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {t("hwTitle")}
      </h2>
      <p className="mt-4 text-base text-gray-500 sm:text-lg">
        {t("hwText")}
      </p>
    </div>

    <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
      {/* Card 1 */}
      <div className="group relative overflow-hidden rounded-3xl border border-orange-200/70 bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-orange-500/15">
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-orange-100 to-orange-50">
          <img
            src="/x2qsmart.jpg"
            alt=""
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </div>

        <div className="p-7">
          <div className="inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-600">
            {t("hw1Price")}
          </div>
          <h3 className="mt-4 text-xl font-bold text-ink">{t("hw1Title")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">{t("hw1Desc")}</p>
          <ul className="mt-5 space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-500" />
              {t("hw1f1")}
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-500" />
              {t("hw1f2")}
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-500" />
              {t("hw1f3")}
            </li>
          </ul>

          <Link
            href={`/${locale}/x2qsmart`}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-orange-600 transition-all duration-300 hover:bg-orange-600 hover:text-white hover:border-orange-600"
          >
            {t("hwDetails")}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Card 2 */}
      <div className="group relative overflow-hidden rounded-3xl border border-orange-200/70 bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-orange-500/15">
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-orange-100 to-orange-50">
          <img
            src="/x2qsmart1.jpg"
            alt=""
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </div>

        <div className="p-7">
          <div className="inline-flex rounded-full bg-orange-600 px-3 py-1 text-xs font-bold text-white">
            {t("hw2Price")}
          </div>
          <h3 className="mt-4 text-xl font-bold text-ink">{t("hw2Title")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">{t("hw2Desc")}</p>
          <ul className="mt-5 space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-500" />
              {t("hw2f1")}
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-500" />
              {t("hw2f2")}
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-500" />
              {t("hw2f3")}
            </li>
          </ul>

          <Link
            href={`/${locale}/x2qsmart`}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-orange-600 transition-all duration-300 hover:bg-orange-600 hover:text-white hover:border-orange-600"
          >
            {t("hwDetails")}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  </div>
</section>
      
      {/* 4. CTA FINAL */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="bg-cta-warm flex flex-col items-start justify-between gap-6 rounded-3xl border border-orange-200/70 p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {t("ctaTitle")}
            </h2>
            <p className="mt-2 text-sm text-gray-600 sm:text-base">{t("ctaSubtitle")}</p>
          </div>

          <Link
            href={`/${locale}/register`}
            className="bg-brand-gradient inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-brand-500/25 transition hover:opacity-95"
          >
            <span>{t("ctaButton")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
