import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { FileText, ShieldCheck, Lock, Scale, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("LegalPage");

  // Citim documentele din baza de date pentru limba curentă
  const dbDocs = await prisma.legalDocument
    .findMany({ where: { locale } })
    .catch(() => []);

  const docMap = new Map(dbDocs.map((d) => [d.slug, d]));

  // Calculăm cea mai recentă dată de actualizare din DB (dacă există)
  const latestUpdate = dbDocs.reduce<Date | null>((latest, doc) => {
    if (!latest || doc.updatedAt > latest) return doc.updatedAt;
    return latest;
  }, null);

  const sections = [
    {
      id: "terms",
      icon: FileText,
      navLabel: t("navTerms"),
      title: docMap.get("terms")?.title || t("termsTitle"),
      content:
        docMap.get("terms")?.content ||
        [t("termsP1"), t("termsP2"), t("termsP3")].join("\n\n"),
      highlight: false,
    },
    {
      id: "gdpr",
      icon: ShieldCheck,
      navLabel: t("navGdpr"),
      title: docMap.get("gdpr")?.title || t("gdprTitle"),
      content:
        docMap.get("gdpr")?.content ||
        [t("gdprP1"), `• ${t("gdprPoint1")}`, `• ${t("gdprPoint2")}`, `• ${t("gdprPoint3")}`].join(
          "\n\n"
        ),
      highlight: false,
    },
    {
      id: "privacy",
      icon: Lock,
      navLabel: t("navPrivacy"),
      title: docMap.get("privacy")?.title || t("privacyTitle"),
      content:
        docMap.get("privacy")?.content ||
        [t("privacyP1"), t("privacyP2")].join("\n\n"),
      highlight: false,
    },
    {
      id: "compliance",
      icon: Scale,
      navLabel: t("navCompliance"),
      title: docMap.get("compliance")?.title || t("complianceTitle"),
      content:
        docMap.get("compliance")?.content ||
        [t("complianceP1"), t("complianceP2")].join("\n\n"),
      highlight: true,
    },
  ];

  return (
    <div className="bg-white text-ink">
      {/* Header Corporate */}
      <section className="bg-hero-glow border-b border-orange-100/80 pt-14 pb-12 sm:pt-20 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full border border-orange-200/80 bg-brand-50 px-3.5 py-1 text-[11px] font-bold tracking-widest text-brand-500 uppercase">
              {t("eyebrow")}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl lg:leading-[1.1]">
              {t("title")}
            </h1>

            <p className="mt-5 text-base leading-relaxed text-gray-600 sm:text-lg">
              {t("subtitle")}
            </p>

            <p className="mt-4 text-xs font-semibold text-gray-400">
              {latestUpdate
                ? `${t("lastUpdated").split(":")[0]}: ${latestUpdate.toLocaleDateString(
                    locale === "ro" ? "ro-RO" : locale === "hu" ? "hu-HU" : "en-GB",
                    { day: "2-digit", month: "long", year: "numeric" }
                  )}`
                : t("lastUpdated")}
            </p>
          </div>
        </div>
      </section>

      {/* Conținut Juridic din DB + Meniu Sticky */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <aside className="lg:col-span-4">
            <nav className="sticky top-24 space-y-1.5 rounded-3xl border border-gray-200/90 bg-gray-50/60 p-3">
              {sections.map((sec) => {
                const Icon = sec.icon;
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-white hover:text-brand-500 hover:shadow-2xs"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-brand-500" />
                    <span>{sec.navLabel}</span>
                  </a>
                );
              })}
            </nav>
          </aside>

          <div className="space-y-10 lg:col-span-8">
            {sections.map((sec) => {
              const Icon = sec.icon;
              return (
                <article
                  key={sec.id}
                  id={sec.id}
                  className={`scroll-mt-28 rounded-3xl border p-7 sm:p-9 ${
                    sec.highlight
                      ? "border-orange-200/80 bg-brand-50/40"
                      : "border-gray-200/90 bg-white shadow-2xs"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        sec.highlight
                          ? "bg-brand-gradient text-white"
                          : "bg-brand-50 text-brand-500"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
                      {sec.title}
                    </h2>
                  </div>

                  <div className="mt-5 space-y-4 whitespace-pre-line text-sm leading-relaxed text-gray-600 sm:text-base">
                    {sec.content}
                  </div>
                </article>
              );
            })}

            <div className="pt-2">
              <Link
                href={`/${locale}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-brand-500"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>x2pay.online</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
