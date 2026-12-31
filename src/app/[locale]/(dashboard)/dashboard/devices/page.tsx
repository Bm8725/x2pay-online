// src/app/[locale]/(dashboard)/dashboard/devices/page.tsx
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/routing";

const TZ = "Europe/Bucharest";
const date = (d?: Date | null) => (d ? d.toLocaleString("en-GB", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" }) : "-");
const box = "rounded-lg border border-[var(--line)] bg-[var(--card)]";
const head = "border-b border-[var(--line)] px-5 py-3 font-semibold";

// Ce aparate are voie să vadă utilizatorul logat
async function getAccess(locale: string) {
  const email = (await auth())?.user?.email;
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (!user) redirect(`/${locale}/login`);
  const isSuper = user.role === "SUPER_ADMIN";
  if (!isSuper && (user.role === "USER" || !user.organizationId)) redirect(`/${locale}/dashboard`);
  const where = isSuper
    ? {}
    : user.role === "ORG_ADMIN"
      ? { organizationId: user.organizationId! }
      : { organizationId: user.organizationId!, operators: { some: { id: user.id } } };
  return { where, canEdit: isSuper || user.role === "ORG_ADMIN" };
}

const PER_PAGE = 20;

export default async function DevicesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { locale } = await params;
  const { q = "", page: p } = await searchParams;
  const { where: scope } = await getAccess(locale);
  const where = q
    ? { AND: [scope, { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { serialNumber: { contains: q, mode: "insensitive" as const } }] }] }
    : scope;

  const [count, total, online] = await Promise.all([
    prisma.device.count({ where }),
    prisma.device.count({ where: scope }),
    prisma.device.count({ where: { AND: [scope, { isOnline: true }] } }),
  ]);
  const pages = Math.max(1, Math.ceil(count / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(p)) || 1));
  const devices = await prisma.device.findMany({
    where,
    select: { id: true, name: true, serialNumber: true, location: true, isOnline: true, isActive: true, stockLevel: true, currentTemp: true, lastSeenAt: true },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    skip: (page - 1) * PER_PAGE,
    take: PER_PAGE,
  });
  const url = (n: number) => `/dashboard/devices?page=${n}&q=${encodeURIComponent(q)}`;

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <h1 className="text-2xl font-bold">Devices</h1>
          <p className="text-sm text-[var(--muted)]">{total} total, {online} online, {total - online} offline</p>
        </div>
        <form className="flex gap-2">
          <input name="q" defaultValue={q} placeholder="Name or serial" aria-label="Search devices" className="rounded-md border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm" />
          <button type="submit" className="rounded-md bg-orange-700 px-4 text-sm font-bold text-white">Search</button>
        </form>
      </header>

      <div className={`${box} overflow-x-auto`}>
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="text-[var(--muted)]">
            <tr>{["Device", "Location", "Status", "Temp.", "Stock", "Last seen", ""].map((h, i) => <th key={i} className="px-5 py-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {devices.map((d) => (
              <tr key={d.id} className="border-t border-[var(--line)]">
                <td className="px-5 py-3"><p className="font-semibold">{d.name}</p><p className="text-[var(--muted)]">{d.serialNumber}</p></td>
                <td className="px-5">{d.location || "-"}</td>
                <td className={`px-5 font-semibold ${d.isOnline ? "text-green-600" : "text-red-600"}`}>
                  {d.isOnline ? "Online" : "Offline"}{!d.isActive && " (disabled)"}
                </td>
                <td className="px-5">{d.currentTemp != null ? `${d.currentTemp} °C` : "-"}</td>
                <td className="px-5">{d.stockLevel ?? "-"}</td>
                <td className="px-5">{date(d.lastSeenAt)}</td>
                <td className="px-5 text-right"><Link href={`/dashboard/devices/${d.id}` as any} className="font-semibold text-[var(--accent)]">Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {devices.length === 0 && <p className="p-5 text-sm text-[var(--muted)]">No devices found.</p>}
      </div>

      <nav className="flex justify-between text-sm">
        {page > 1 ? <Link href={url(page - 1) as any}>Previous</Link> : <span />}
        <span className="text-[var(--muted)]">Page {page} of {pages}</span>
        {page < pages ? <Link href={url(page + 1) as any}>Next</Link> : <span />}
      </nav>
    </div>
  );
}