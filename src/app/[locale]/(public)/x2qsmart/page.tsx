import Link from "next/link";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Cpu, Wifi, Shield, Zap, Check } from "lucide-react";
import { AddToCartButton } from "@/components/shop/AddToCartButton";

export const dynamic = "force-dynamic";

interface HardwarePackage {
  id: string;
  name: string;
  price: number;
  currency: "EUR";
  badge?: string;
  description: string;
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
        features: ["Azonnali QR fizetések", "MDB / SSP / PULSE", "Viva integráció"],
      },
      {
        id: "x2qsmart-full",
        name: "x2qsmart Full",
        price: 450,
        currency: "EUR",
        badge: "Ajánlott",
        featured: true,
        description: "Teljes modul: fizetések + telemetria + valós idejű riasztások.",
        features: [
          "Minden, ami a Payments verzióban van",
          "Hőmérséklet, készlet, ajtófigyelés",
          "Valós idejű riasztások",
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
        features: ["Instant QR payments", "MDB / SSP / PULSE", "Viva integration"],
      },
      {
        id: "x2qsmart-full",
        name: "x2qsmart Full",
        price: 450,
        currency: "EUR",
        badge: "Most popular",
        featured: true,
        description: "Complete module: payments + telemetry + live field alerts.",
        features: [
          "Everything in Payments",
          "Temperature, stock & door sensors",
          "Real-time alerts",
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
      features: ["Plăți QR instant", "MDB / SSP / PULSE", "Integrare Viva"],
    },
    {
      id: "x2qsmart-full",
      name: "x2qsmart Full",
      price: 450,
      currency: "EUR",
      badge: "Recomandat",
      featured: true,
      description: "Modul complet: plăți + telemetrie + alerte din teren.",
      features: [
        "Tot ce are varianta Payments",
        "Temperatură, stoc, ușă",
        "Alerte în timp real",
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

  const versions = await prisma.hardwareVersion.findMany({
    where: { locale },
    orderBy: { releasedAt: "desc" },
  });

  const latest = versions.find((v) => v.isLatest) || versions[0];
  const packages = getHardwarePackages(locale);

  const sectionHeading =
    locale === "ro"
      ? "Alege varianta potrivită"
      : locale === "hu"
        ? "Válassza ki a megfelelő verziót"
        : "Choose your version";
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-orange-100 bg-gradient-to-br from-orange-50 via-white to-orange-50/40 pt-16 pb-14 sm:pt-24 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-orange-600"
          >
            <ArrowLeft className="h-4 w-4" /> {t("back")}
          </Link>

          <div className="mt-8 grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-block rounded-full bg-orange-100 px-4 py-1.5 text-xs font-bold tracking-widest text-orange-600 uppercase">
                {t("eyebrow")}
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                x2qsmart
              </h1>
              <p className="mt-5 text-lg text-gray-600">{t("heroText")}</p>

              {latest && (
                <p className="mt-4 text-sm font-medium text-orange-600">
                  {t("latestVersion")}: {latest.version}
                </p>
              )}

              <div className="mt-7">
                <a
                  href="#packages"
                  className="inline-flex items-center rounded-full bg-orange-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-orange-700"
                >
                  {sectionHeading} • 250 – 450 EUR
                </a>
              </div>
            </div>

            <img
              src="/x2qsmart.jpg"
              alt="x2qsmart"
              className="w-full rounded-3xl border border-orange-100 shadow-xl"
            />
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
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm font-medium text-gray-700">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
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

      {/* Versions */}
      {versions.length > 0 && (
        <section className="border-y border-orange-100 bg-orange-50/30 py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-3xl font-bold">{t("versionsTitle")}</h2>
            <div className="mt-8 space-y-6">
              {versions.map((v) => (
                <div key={v.id} className="rounded-2xl border border-orange-100 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold">{v.title}</h3>
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-600">
                      v{v.version}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    {v.releasedAt.toLocaleDateString(locale)}
                  </p>
                  <p className="mt-4 whitespace-pre-line text-gray-700">{v.description}</p>
                  {v.changelog && (
                    <div className="mt-4 whitespace-pre-line border-t pt-4 text-sm text-gray-600">
                      {v.changelog}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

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
