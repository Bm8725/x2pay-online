import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const doc = await prisma.legalDocument
    .findUnique({ where: { slug_locale: { slug: "compliance", locale } } })
    .catch(() => null);

  const content = doc?.content || "Conținutul nu este disponibil momentan.";

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <article className="rounded-3xl border border-orange-100 bg-white p-8 shadow-sm sm:p-12">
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