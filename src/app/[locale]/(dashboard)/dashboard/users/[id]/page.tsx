// src/app/[locale]/(dashboard)/dashboard/users/[id]/page.tsx
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/routing";

const ROLE = { SUPER_ADMIN: "Super Admin", ORG_ADMIN: "Admin", OPERATOR: "Operator", USER: "Utilizator" } as const;
const date = (d?: Date | null) => (d ? d.toLocaleDateString("ro-RO", { timeZone: "Europe/Bucharest" }) : "-");

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  const email = (await auth())?.user?.email;
  const me = email ? await prisma.user.findUnique({ where: { email }, select: { role: true } }) : null;
  if (me?.role !== "SUPER_ADMIN") redirect(`/${locale}/dashboard`);

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      name: true, email: true, role: true, locale: true, emailVerified: true,
      createdAt: true, termsAcceptedAt: true,
      organization: { select: { name: true, vatNumber: true } },
      assignedDevices: { select: { id: true, name: true, location: true, isOnline: true } },
      accounts: { select: { provider: true } },
    },
  });
  if (!user) notFound();

  const rows = [
    ["Email", user.email],
    ["Rol", ROLE[user.role]],
    ["Firmă", user.organization?.name],
    ["CUI", user.organization?.vatNumber],
    ["Limbă", user.locale.toUpperCase()],
    ["Conectare prin", user.accounts.map((a) => a.provider).join(", ") || "email și parolă"],
    ["Email confirmat", date(user.emailVerified)],
    ["Cont creat", date(user.createdAt)],
    ["Termeni acceptați", date(user.termsAcceptedAt)],
  ];
  const card = "rounded-xl border border-[var(--line)] bg-[var(--card)] p-5";

  return (
    <div className="space-y-4">
      <Link href={"/dashboard/users" as any} className="font-semibold text-[var(--accent)]">Înapoi la utilizatori</Link>
      <h1 className="text-2xl font-extrabold">{user.name || user.email}</h1>

      <dl className={`${card} grid gap-3 sm:grid-cols-2`}>
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-[var(--muted)]">{label}</dt>
            <dd className="break-words font-semibold">{value || "-"}</dd>
          </div>
        ))}
      </dl>

      <section className={card}>
        <h2 className="mb-2 font-bold">Aparate alocate</h2>
        {user.assignedDevices.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">Niciun aparat alocat.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {user.assignedDevices.map((d) => (
              <li key={d.id}>{d.name}{d.location ? `, ${d.location}` : ""} ({d.isOnline ? "online" : "offline"})</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}