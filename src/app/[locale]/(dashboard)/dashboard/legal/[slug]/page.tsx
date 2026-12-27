import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { LegalEditor } from "./LegalEditor";

export default async function EditLegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if ((session?.user as any)?.role !== "SUPER_ADMIN") redirect("/dashboard");

  const { slug } = await params;
  const docs = await prisma.legalDocument.findMany({ where: { slug } });
  const byLocale = Object.fromEntries(docs.map((d) => [d.locale, d]));

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-6 capitalize">{slug}</h1>
      <LegalEditor slug={slug} initial={byLocale} />
    </div>
  );
}