import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const UI = {
  ro: { title: "Conformitate", updated: "Actualizat la", toc: "Cuprins", empty: "Conținutul nu este disponibil momentan." },
  en: { title: "Compliance", updated: "Last updated", toc: "Contents", empty: "This content is currently unavailable." },
  hu: { title: "Megfelelőség", updated: "Frissítve", toc: "Tartalom", empty: "A tartalom jelenleg nem elérhető." },
};

type Block = { type: "h" | "p" | "li"; text: string; id?: string };

/** "## Titlu" sau "1. Titlu" = secțiune; "- " sau "•" = listă; restul = paragraf */
function parse(content: string): Block[] {
  let section = 0;
  return content
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line): Block => {
      const heading = line.match(/^#{1,3}\s+(.+)$/) ?? line.match(/^(\d{1,2}\.\s+.{2,80}[^.;:,])$/);
      if (heading) return { type: "h", text: heading[1], id: `s${++section}` };
      const item = line.match(/^[-•*]\s+(.+)$/);
      return item ? { type: "li", text: item[1] } : { type: "p", text: line };
    });
}

export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const ui = UI[locale as keyof typeof UI] ?? UI.en;

  const doc = await prisma.legalDocument
    .findUnique({ where: { slug_locale: { slug: "compliance", locale } } })
    .catch(() => null);

  const blocks = parse(doc?.content || ui.empty);
  const sections = blocks.filter((b) => b.type === "h");

  return (
    <div className="bg-gray-50">
      <header className="border-b border-orange-100 bg-linear-to-b from-orange-50 to-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <h1 className="text-ink text-3xl font-extrabold tracking-tight sm:text-5xl">
            {doc?.title || ui.title}
          </h1>
          {doc?.updatedAt && (
            <p className="mt-3 text-sm text-gray-500">
              {ui.updated} {new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(doc.updatedAt)}
            </p>
          )}
        </div>
      </header>

      <div className={`mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:px-8 ${sections.length > 1 ? "lg:grid-cols-[240px_minmax(0,1fr)]" : ""}`}>
        {sections.length > 1 && (
          <aside className="hidden lg:block">
            <nav aria-label={ui.toc} className="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto">
              <p className="mb-3 text-xs font-bold tracking-wider text-gray-400 uppercase">{ui.toc}</p>
              <ul className="space-y-1 border-l border-gray-200">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-gray-600 hover:border-orange-500 hover:text-orange-600">
                      {s.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}

        <main className="mx-auto w-full max-w-3xl">
          <article className="rounded-2xl border border-gray-200 bg-white p-6 text-base leading-7 break-words text-gray-700 shadow-sm sm:p-10">
            {blocks.map((b, i) =>
              b.type === "h" ? (
                <h2 key={i} id={b.id} className="text-ink mt-10 mb-4 scroll-mt-28 text-xl font-bold first:mt-0 sm:text-2xl">
                  {b.text}
                </h2>
              ) : b.type === "li" ? (
                <p key={i} className="relative mb-2 pl-6 before:absolute before:top-3 before:left-1 before:h-1.5 before:w-1.5 before:rounded-full before:bg-orange-500">
                  {b.text}
                </p>
              ) : (
                <p key={i} className="mb-4 last:mb-0">{b.text}</p>
              )
            )}
          </article>
        </main>
      </div>
    </div>
  );
}