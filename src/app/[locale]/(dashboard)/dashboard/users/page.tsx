// src/app/[locale]/(dashboard)/dashboard/users/page.tsx
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/routing";

const PER_PAGE = 20;
const ROLE = { SUPER_ADMIN: "Super Admin", ORG_ADMIN: "Admin", OPERATOR: "Operator", USER: "Utilizator" } as const;

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  const email = (await auth())?.user?.email;
  const me = email ? await prisma.user.findUnique({ where: { email }, select: { role: true } }) : null;
  if (me?.role !== "SUPER_ADMIN") redirect(`/${locale}/dashboard`);

  const total = await prisma.user.count();
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number((await searchParams).page)) || 1));

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true, organization: { select: { name: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * PER_PAGE,
    take: PER_PAGE,
  });

  const button = "rounded-lg border border-[var(--line)] px-4 py-2 font-semibold";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Utilizatori ({total})</h1>

      <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--card)]">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="text-[var(--muted)]">
            <tr>{["Nume", "Email", "Rol", "Firmă", "Creat", ""].map((h, i) => <th key={i} className="p-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-[var(--line)]">
                <td className="p-3 font-semibold">{u.name || "-"}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3"><span className="rounded-md bg-orange-700 px-2 py-1 font-bold text-white">{ROLE[u.role]}</span></td>
                <td className="p-3">{u.organization?.name || "-"}</td>
                <td className="p-3">{u.createdAt.toLocaleDateString("ro-RO", { timeZone: "Europe/Bucharest" })}</td>
                <td className="p-3">
                  <Link href={`/dashboard/users/${u.id}` as any} className="font-semibold text-[var(--accent)]">Detalii</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <nav className="flex items-center justify-between text-sm">
        {page > 1 ? <Link href={`/dashboard/users?page=${page - 1}` as any} className={button}>Înapoi</Link> : <span />}
        <span>Pagina {page} din {pages}</span>
        {page < pages ? <Link href={`/dashboard/users?page=${page + 1}` as any} className={button}>Înainte</Link> : <span />}
      </nav>
    </div>
  );
}