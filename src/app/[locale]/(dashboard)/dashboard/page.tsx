// src/app/[locale]/(dashboard)/dashboard/page.tsx
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";    // verifică importul
import { Link } from "@/i18n/routing";

export const dynamic = "force-dynamic";

const TZ = "Europe/Bucharest";
const ROLE = { SUPER_ADMIN: "Super Admin", ORG_ADMIN: "Admin", OPERATOR: "Operator", USER: "Utilizator" } as const;
const ORDER_STATUS: Record<string, string> = {
  PENDING_PAYMENT: "Așteaptă plata", PAID: "Plătită", PROCESSING: "În pregătire",
  SHIPPED: "Expediată", DELIVERED: "Livrată", CANCELLED: "Anulată",
};

const date = (d?: Date | null) =>
  d ? d.toLocaleString("ro-RO", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" }) : "-";
const money = (v: unknown, currency: string) =>
  new Intl.NumberFormat("ro-RO", { style: "currency", currency }).format(Number(v ?? 0));
const total = (rows: { currency: string; _sum: { amount: unknown } }[]) =>
  rows.map((r) => money(r._sum.amount, r.currency)).join(" + ") || money(0, "RON");

// miezul nopții din România, cu `daysAgo` zile în urmă
function startOfDay(daysAgo = 0) {
  const now = new Date();
  const local = new Date(now.toLocaleString("en-US", { timeZone: TZ }));
  const offset = local.getTime() - now.getTime();
  local.setHours(0, 0, 0, 0);
  local.setDate(local.getDate() - daysAgo);
  return new Date(local.getTime() - offset);
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5">
      <h2 className="mb-3 font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">{value}</p>
    </div>
  );
}

function Rows({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-2">
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-[var(--muted)]">{k}</dt>
          <dd className="truncate font-semibold">{v || "-"}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user?.email) redirect(`/${locale}/login`);

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { organization: { include: { vivaAccount: true } } },
  });
  if (!user) redirect(`/${locale}/login`);

  const isSuper = user.role === "SUPER_ADMIN";
  const isAdmin = user.role === "ORG_ADMIN";
  const orgId = user.organizationId;
  const hasFleet = isSuper || (user.role !== "USER" && !!orgId);

  const profile = (
    <Card title="Datele tale">
      <Rows
        items={[
          ["Nume", user.name],
          ["Email", user.email],
          ["Rol", <span key="r" className="rounded-md bg-orange-700 px-2 py-0.5 text-white">{ROLE[user.role]}</span>],
          ["Email confirmat", user.emailVerified ? "Da" : "Nu"],
          ["Cont creat", date(user.createdAt)],
          ["Termeni acceptați", date(user.termsAcceptedAt)],
        ]}
      />
    </Card>
  );

  const org = user.organization;
  const company = org && (
    <Card title="Firma ta">
      <Rows
        items={[
          ["Denumire", org.name],
          ["CUI", org.vatNumber],
          ["Adresă", [org.address, org.city, org.county].filter(Boolean).join(", ")],
          ["Telefon", org.phone],
          ["Cont Viva", org.vivaAccount?.isConnected ? "Conectat" : "Neconectat"],
          ["Stare", org.isActive ? "Activă" : "Inactivă"],
        ]}
      />
    </Card>
  );

  // Comenzile proprii de echipamente (după email doar dacă e confirmat)
  const orders = await prisma.hardwareOrder.findMany({
    where: { OR: [{ userId: user.id }, ...(user.emailVerified ? [{ email: user.email }] : [])] },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  const myOrders = orders.length > 0 && (
    <Card title="Comenzile tale">
      <ul className="space-y-2 text-sm">
        {orders.map((o) => (
          <li key={o.id} className="flex flex-wrap justify-between gap-2">
            <span className="font-semibold">{o.orderNumber}</span>
            <span>{ORDER_STATUS[o.status]}</span>
            <span>{money(o.totalAmount, o.currency)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );

  if (!hasFleet) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold">Salut, {user.name || user.email}</h1>
        <p className="text-[var(--muted)]">Contul tău nu are încă aparate asociate.</p>
        {profile}
        {company}
        {myOrders}
      </div>
    );
  }

  // Ce are voie să vadă fiecare rol
  const deviceWhere = isSuper
    ? {}
    : isAdmin
      ? { organizationId: orgId! }
      : { organizationId: orgId!, operators: { some: { id: user.id } } };
  const paymentWhere = isSuper ? {} : isAdmin ? { organizationId: orgId! } : { device: deviceWhere };
  const paid = { ...paymentWhere, status: { in: ["PAID" as const, "DISPENSED" as const, "DISPENSE_ERROR" as const] } };

  const [devices, today, month, errors, alerts, recent] = await Promise.all([
    prisma.device.findMany({ where: deviceWhere, orderBy: [{ isOnline: "asc" }, { name: "asc" }] }),
    prisma.payment.groupBy({ by: ["currency"], where: { ...paid, createdAt: { gte: startOfDay() } }, _sum: { amount: true } }),
    prisma.payment.groupBy({ by: ["currency"], where: { ...paid, createdAt: { gte: startOfDay(29) } }, _sum: { amount: true } }),
    prisma.payment.count({ where: { ...paymentWhere, status: "DISPENSE_ERROR" } }),
    prisma.alert.findMany({
      where: { isResolved: false, device: deviceWhere },
      include: { device: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.payment.findMany({
      where: paid,
      include: { device: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const [orgCount, newMessages] = isSuper
    ? await Promise.all([
        prisma.organization.count(),
        prisma.contactMessage.count({ where: { status: "NEW" } }),
      ])
    : [0, 0];

  const online = devices.filter((d) => d.isOnline).length;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Prezentare</h1>

      {errors > 0 && (
        <p className="rounded-xl bg-red-700 p-4 font-semibold text-white">
          Plăți fără confirmare de livrare: {errors}. Verifică aparatele.
        </p>
      )}
      {isAdmin && !org?.vivaAccount?.isConnected && (
        <p className="rounded-xl border-2 border-[var(--accent)] p-4 font-semibold">
          Contul Viva nu este conectat.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Vânzări azi" value={total(today)} />
        <Stat label="Vânzări, ultimele 30 de zile" value={total(month)} />
        <Stat label="Aparate online" value={`${online} / ${devices.length}`} />
        <Stat label="Ultimele alerte nerezolvate" value={alerts.length === 10 ? "10+" : alerts.length} />
        {isSuper && <Stat label="Organizații" value={orgCount} />}
        {isSuper && <Stat label="Mesaje noi" value={newMessages} />}
      </div>

      {alerts.length > 0 && (
        <Card title="Alerte">
          <ul className="space-y-2 text-sm">
            {alerts.map((a) => (
              <li key={a.id} className={a.severity === "CRITICAL" ? "font-bold text-red-600" : ""}>
                {a.device.name}: {a.message} <span className="text-[var(--muted)]">({date(a.createdAt)})</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title={user.role === "OPERATOR" ? "Aparatele alocate ție" : "Aparate"}>
        {devices.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">Niciun aparat încă.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="text-[var(--muted)]">
                <tr>{["Aparat", "Stare", "Temp.", "Stoc", "Ușă", "Văzut ultima dată"].map((h) => <th key={h} className="py-2 pr-4">{h}</th>)}</tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.id} className="border-t border-[var(--line)]">
                    <td className="py-2 pr-4 font-semibold">{d.name}</td>
                    <td className={`pr-4 ${d.isOnline ? "text-green-600" : "text-red-600"}`}>{d.isOnline ? "Online" : "Offline"}</td>
                    <td className="pr-4">{d.currentTemp != null ? `${d.currentTemp} °C` : "-"}</td>
                    <td className="pr-4">{d.stockLevel ?? "-"}</td>
                    <td className="pr-4">{d.isDoorOpen ? "Deschisă" : "Închisă"}</td>
                    <td>{date(d.lastSeenAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {recent.length > 0 && (
        <Card title="Ultimele vânzări">
          <ul className="space-y-2 text-sm">
            {recent.map((p) => (
              <li key={p.id} className="flex flex-wrap justify-between gap-2">
                <span>{p.device.name}</span>
                <span className="text-[var(--muted)]">{date(p.createdAt)}</span>
                <span className="font-semibold">{money(p.amount, p.currency)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {isSuper && <Link href={"/dashboard/users" as any} className="inline-block font-semibold text-[var(--accent)]">Vezi utilizatorii</Link>}

      <div className="grid gap-4 xl:grid-cols-2">
        {profile}
        {company}
      </div>
      {myOrders}
    </div>
  );
}