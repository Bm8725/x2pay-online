import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { ShieldCheck, FileText, Lock, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function GdprPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("LegalPage");

  const doc = await prisma.legalDocument
    .findUnique({
      where: { slug_locale: { slug: "gdpr", locale } },
    })
    .catch(() => null);

  const title = doc?.title || t("gdprTitle");
  const content =
    doc?.content ||
    [
      t("gdprP1"),
      `• ${t("gdprPoint1")}`,
      `• ${t("gdprPoint2")}`,
      `• ${t("gdprPoint3")}`,
    ].join("\n\n");

  const updatedLabel = doc?.updatedAt
    ? `${t("lastUpdated").split(":")[0]}: ${doc.updatedAt.toLocaleDateString(
        locale === "ro" ? "ro-RO" : locale === "hu" ? "hu-HU" : "en-GB",
        { day: "2-digit", month: "long", year: "numeric" }
      )}`
    : t("lastUpdated");

  return (
    <div className="bg-white text-ink">
      <section className="bg-hero-glow border-b border-orange-100/80 pt-14 pb-12 sm:pt-20 sm:pb-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-brand-50 px-3.5 py-1 text-[11px] font-bold tracking-widest text-brand-500 uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t("eyebrow")}
          </span>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl lg:leading-[1.1]">
            {title}
          </h1>

          <p className="mt-4 text-xs font-semibold text-gray-400">{updatedLabel}</p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <article className="rounded-3xl border border-gray-200/90 bg-white p-7 shadow-2xs sm:p-10">
          <div className="space-y-4 whitespace-pre-line text-sm leading-relaxed text-gray-600 sm:text-base">
            {content}
          </div>
        </article>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href={`/${locale}/terms`}
            className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50/60 p-4 text-sm font-bold text-ink transition hover:border-brand-500/40 hover:bg-brand-50/40"
          >
            <span className="inline-flex items-center gap-2.5">
              <FileText className="h-4 w-4 text-brand-500" />
              <span>{t("navTerms")}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
          </Link>

          <Link
            href={`/${locale}/privacy`}
            className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50/60 p-4 text-sm font-bold text-ink transition hover:border-brand-500/40 hover:bg-brand-50/40"
          >
            <span className="inline-flex items-center gap-2.5">
              <Lock className="h-4 w-4 text-brand-500" />
              <span>{t("navPrivacy")}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
          </Link>
        </div>
      </section>
    </div>
  );
}
