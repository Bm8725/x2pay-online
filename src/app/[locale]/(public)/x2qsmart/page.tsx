import Link from "next/link";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Check, ArrowLeft, Cpu, Wifi, Shield, Zap } from "lucide-react";

export const dynamic = "force-dynamic";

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

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-50/40 border-b border-orange-100 pt-16 pb-14 sm:pt-24 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link href={`/${locale}`} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-orange-600">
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
            </div>
            <img src="/x2qsmart.jpg" alt="x2qsmart" className="w-full rounded-3xl border border-orange-100 shadow-xl" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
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

      {/* Versions from DB */}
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
                  <p className="mt-4 text-gray-700 whitespace-pre-line">{v.description}</p>
                  {v.changelog && (
                    <div className="mt-4 text-sm text-gray-600 whitespace-pre-line border-t pt-4">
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