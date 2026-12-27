import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Scale, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("LegalPage");

  const doc = await prisma.legalDocument
    .findUnique({ where: { slug_locale: { slug: "compliance", locale } } })
    .catch(() => null);

  const title = doc?.title || t("complianceTitle");
  const content = doc?.content || [t("complianceP1"), t("complianceP2")].join("\n\n");

  return (
    <div className="bg-white text-ink">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-50/30 border-b border-orange-100 pt-16 pb-14 sm:pt-24 sm:pb-20">
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-orange-200/40 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-orange-100/60 blur-3xl" />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white/80 px-4 py-1.5 text-xs font-bold tracking-widest text-orange-600 uppercase shadow-sm backdrop-blur">
            {t("eyebrow")}
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            {title}
          </h1>

          <p className="mt-5 text-lg text-gray-600">
            {t("subtitle")}
          </p>

          {doc?.updatedAt && (
            <p className="mt-6 text-sm font-medium text-gray-400">
              {t("lastUpdated").split(":")[0]}:{" "}
              {doc.updatedAt.toLocaleDateString(
                locale === "ro" ? "ro-RO" : locale === "hu" ? "hu-HU" : "en-GB",
                { day: "2-digit", month: "long", year: "numeric" }
              )}
            </p>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <article className="rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-50 to-white p-7 shadow-md sm:p-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30">
              <Scale className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h2>
          </div>

          <div className="whitespace-pre-line text-base leading-relaxed text-gray-700 sm:text-lg">
            {content}
          </div>
        </article>

        <div className="mt-10">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-orange-600"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>x2pay.online</span>
          </Link>
        </div>
      </section>
    </div>
  );
}