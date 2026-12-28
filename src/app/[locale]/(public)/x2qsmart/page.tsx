import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { ArrowLeft, Cpu, Wifi, Shield, Zap, Check, Plus, Cloud } from "lucide-react";
import { AddToCartButton } from "@/components/shop/AddToCartButton";
import { ShareProductButton } from "@/components/shop/ShareProductButton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const metaByLocale: Record<string, { title: string; description: string }> = {
    ro: {
      title: "x2qsmart — Terminal IoT & Plăți QR (250 – 450 EUR) | x2pay",
      description:
        "Modul hardware MDB / SSP / PULSE cu Dashboard Cloud inclus (0 EUR/lună). Variante: x2qsmart Payments (250 EUR) și x2qsmart Full cu telemetrie și senzori (450 EUR).",
    },
    hu: {
      title: "x2qsmart — IoT Terminál & QR Fizetés (250 – 450 EUR) | x2pay",
      description:
        "MDB / SSP / PULSE hardver modul Cloud Dashboard-dal (0 EUR/hó). Verziók: x2qsmart Payments (250 EUR) és x2qsmart Full telemetriával (450 EUR).",
    },
    en: {
      title: "x2qsmart — IoT Terminal & QR Payments (250 – 450 EUR) | x2pay",
      description:
        "MDB / SSP / PULSE hardware module with Cloud Dashboard included (0 EUR/mo). Models: x2qsmart Payments (250 EUR) & x2qsmart Full with telemetry (450 EUR).",
    },
  };

  const current = metaByLocale[locale] || metaByLocale.en;
  const pageUrl = `https://x2pay.online{locale}/x2qsmart`;
  const imageUrl = "https://x2pay.online";

  return {
    title: current.title,
    description: current.description,
    openGraph: {
      title: current.title,
      description: current.description,
      url: pageUrl,
      siteName: "x2pay.online",
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: "x2qsmart IoT Hardware (250 - 450 EUR)",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: current.title,
      description: current.description,
      images: [imageUrl],
    },
  };
}

interface HardwarePackage {
  id: string;
  name: string;
  price: number;
  currency: "EUR";
  badge?: string;
  description: string;
  plusFeatures?: string[];
  features: string[];
  featured?: boolean;
}

function getHardwarePackages(locale: string): HardwarePackage[] {
  if (locale === "hu") {
    return [
      {
        id: "x2qsmart-payments",
        name: "x2qsmart Payments",
        price: 250,
        currency: "EUR",
        description: "Hardver modul kizárólag fizetésekhez. MDB / SSP / PULSE támogatás.",
        features: [
          "Cloud Dashboard mellékelve (0 EUR havidíj)",
          "Azonnali QR fizetések",
          "MDB / SSP / PULSE",
          "Viva integráció",
        ],
      },
      {
        id: "x2qsmart-full",
        name: "x2qsmart Full",
        price: 450,
        currency: "EUR",
        badge: "Ajánlott",
        featured: true,
        description: "Teljes modul: fizetések + telemetria + valós idejű riasztások.",
        plusFeatures: [
          "Hőmérséklet-figyelés és nyitott ajtó érzékelő",
          "Valós idejű riasztások és értesítések",
          "3 digitális bemenet + 1 hőmérséklet-érzékelő tartozék",
        ],
        features: [
          "Haladó Cloud Dashboard mellékelve (0 EUR havidíj)",
          "Minden, ami a Payments verzióban van (akár 30 termék)",
        ],
      },
    ];
  }

  if (locale === "en") {
    return [
      {
        id: "x2qsmart-payments",
        name: "x2qsmart Payments",
        price: 250,
        currency: "EUR",
        description: "Hardware module for payments only. MDB / SSP / PULSE support.",
        features: [
          "Cloud Dashboard included (0 EUR monthly fee)",
          "Instant QR payments",
          "MDB / SSP / PULSE",
          "Viva integration",
        ],
      },
      {
        id: "x2qsmart-full",
        name: "x2qsmart Full",
        price: 450,
        currency: "EUR",
        badge: "Most popular",
        featured: true,
        description: "Complete module: payments + telemetry + live field alerts.",
        plusFeatures: [
          "Temperature monitoring & open door sensor",
          "Real-time alarms & notifications",
          "3 digital inputs + 1 temperature sensor included",
        ],
        features: [
          "Advanced Cloud Dashboard included (0 EUR monthly fee)",
          "Everything included in Payments (up to 30 products)",
        ],
      },
    ];
  }

  return [
    {
      id: "x2qsmart-payments",
      name: "x2qsmart Payments",
      price: 250,
      currency: "EUR",
      description: "Modul hardware doar pentru plăți. Suport MDB / SSP / PULSE.",
      features: [
        "Dashboard Cloud inclus (0 EUR abonament lunar)",
        "Plăți QR instant",
        "MDB / SSP / PULSE",
        "Integrare Viva",
      ],
    },
    {
      id: "x2qsmart-full",
      name: "x2qsmart Full",
      price: 450,
      currency: "EUR",
      badge: "Recomandat",
      featured: true,
      description: "Modul complet: plăți + telemetrie + alerte din teren.",
      plusFeatures: [
        "Monitorizare temperatură & senzor ușă deschisă",
        "Alarme și notificări în timp real",
        "3 intrări digitale + 1 senzor temperatură inclus",
      ],
      features: [
        "Dashboard Cloud Avansat inclus (0 EUR abonament lunar)",
        "Tot ce include varianta Payments (până la 30 de produse)",
      ],
    },
  ];
}
export default async function X2qsmartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("X2qsmart");

  const packages = getHardwarePackages(locale);

  const sectionHeading =
    locale === "ro"
      ? "Alege varianta potrivită"
      : locale === "hu"
        ? "Válassza ki a megfelelő verziót"
        : "Choose your version";

  const thumbLabels =
    locale === "ro"
      ? { from: "De la", cloud: "Dashboard Cloud Inclus", sub: "0 EUR / lună" }
      : locale === "hu"
        ? { from: "Ár", cloud: "Cloud Dashboard Mellékelve", sub: "0 EUR / hó" }
        : { from: "Starting at", cloud: "Cloud Dashboard Included", sub: "0 EUR / mo" };

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-orange-100 bg-gradient-to-br from-orange-50 via-white to-orange-50/40 pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Bară sus: Înapoi + Buton Share */}
          <div className="flex items-center justify-between gap-4">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-orange-600"
            >
              <ArrowLeft className="h-4 w-4" /> {t("back")}
            </Link>

            <ShareProductButton locale={locale} />
          </div>

          <div className="mt-8 grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-block rounded-full bg-orange-100 px-4 py-1.5 text-xs font-bold tracking-widest text-orange-600 uppercase">
                {t("eyebrow")}
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                x2qsmart
              </h1>
              <p className="mt-5 text-lg text-gray-600">{t("heroText")}</p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#packages"
                  className="inline-flex items-center rounded-full bg-orange-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-orange-700"
                >
                  {sectionHeading} • 250 – 450 EUR
                </a>
              </div>
            </div>

            {/* Imagine + Thumbnail de preț plutitor */}
            <div className="relative">
              <img
                src="/x2qsmart.jpg"
                alt="x2qsmart"
                className="w-full rounded-3xl border border-orange-100 shadow-xl"
              />

              {/* Thumbnail Card cu preț & Cloud inclus */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-100 bg-white/95 p-4 shadow-lg backdrop-blur-md sm:absolute sm:right-5 sm:bottom-5 sm:left-5 sm:mt-0">
                <div className="flex items-center gap-3">
                  <img
                    src="/x2qsmart.jpg"
                    alt="x2qsmart thumb"
                    className="h-12 w-12 rounded-xl border border-orange-100 object-cover"
                  />
                  <div>
                    <p className="text-xs font-extrabold text-gray-900">x2qsmart IoT</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                      <Cloud className="h-3 w-3" />
                      {thumbLabels.cloud} ({thumbLabels.sub})
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    {thumbLabels.from}
                  </span>
                  <span className="text-lg font-extrabold text-gray-900">
                    250 <span className="text-xs font-bold text-orange-600">– 450 EUR</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Variante Hardware: Payments (250 EUR) & Full (450 EUR) */}
      <section id="packages" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">{sectionHeading}</h2>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative flex flex-col justify-between rounded-3xl border p-7 shadow-sm transition sm:p-8 ${
                pkg.featured
                  ? "border-orange-500 bg-gradient-to-b from-orange-50/50 to-white ring-2 ring-orange-500/20"
                  : "border-gray-200 bg-white"
              }`}
            >
              {pkg.badge && (
                <span className="absolute -top-3.5 right-6 rounded-full bg-orange-600 px-3.5 py-1 text-xs font-bold text-white shadow-xs">
                  {pkg.badge}
                </span>
              )}

              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-gray-900">{pkg.price}</span>
                  <span className="text-lg font-bold text-orange-600">{pkg.currency}</span>
                </div>

                <h3 className="mt-4 text-2xl font-extrabold text-gray-900">{pkg.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{pkg.description}</p>

                <ul className="mt-6 space-y-3 border-t border-gray-100 pt-6">
                  {pkg.plusFeatures?.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm font-semibold text-gray-900">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                        <Plus className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm font-medium text-gray-700">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-gray-100 pt-6">
                <AddToCartButton
                  locale={locale}
                  product={{
                    id: pkg.id,
                    name: pkg.name,
                    price: pkg.price,
                    currency: "EUR",
                    image: "/x2qsmart.jpg",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl border-t border-gray-100 px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Cpu, title: t("f1Title"), desc: t("f1Desc") },
            { icon: Wifi, title: t("f2Title"), desc: t("f2Desc") },
            { icon: Shield, title: t("f3Title"), desc: t("f3Desc") },
            { icon: Zap, title: t("f4Title"), desc: t("f4Desc") },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <f.icon className="h-8 w-8 text-orange-600" />
              <h3 className="mt-4 font-bold">{f.title}</h3>
              <p className="mt-1 text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="text-3xl font-bold">{t("ctaTitle")}</h2>
        <p className="mt-3 text-gray-600">{t("ctaText")}</p>
        <Link
          href={`/${locale}/contact`}
          className="mt-6 inline-flex rounded-full bg-orange-600 px-8 py-4 font-semibold text-white hover:bg-orange-700"
        >
          {t("ctaButton")}
        </Link>
      </section>
    </div>
  );
}
