import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/routing";

const DOCS = [
  { slug: "terms", label: "Termeni și condiții" },
  { slug: "privacy", label: "Politică de confidențialitate" },
  { slug: "gdpr", label: "GDPR" },
  { slug: "compliance", label: "Compliance" },
];

export default async function LegalPage() {
  const session = await auth();
  
  // Debug
  console.log("ROLE:", (session?.user as any)?.role);

  const docs = await prisma.legalDocument.findMany();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-2">Documente legale</h1>
      <p className="mb-6 text-sm text-[var(--muted)]">
        Rolul tău: {(session?.user as any)?.role || "necunoscut"}
      </p>

      <div className="space-y-3">
        {DOCS.map((d) => {
          const count = docs.filter((x) => x.slug === d.slug).length;
          return (
            <div key={d.slug} className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5">
              <div>
                <p className="font-semibold">{d.label}</p>
                <p className="text-sm text-[var(--muted)]">{count} versiuni</p>
              </div>
              <Link href={`/dashboard/legal/${d.slug}` as any} className="rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white">
                Editează
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}