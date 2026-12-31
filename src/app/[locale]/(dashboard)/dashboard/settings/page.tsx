// src/app/[locale]/(dashboard)/dashboard/settings/page.tsx
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MerchantWizard } from "@/components/auth/MerchantWizard";
import { Link } from "@/i18n/routing";

const FIELDS = [
  ["name", "Company name"],
  ["vatNumber", "VAT number (CUI)"],
  ["phone", "Phone"],
  ["address", "Address"],
  ["city", "City"],
  ["county", "County"],
  ["businessType", "Business type"],
  ["fleetSize", "Fleet size"],
] as const;

const ROLE = { SUPER_ADMIN: "Super Admin", ORG_ADMIN: "Admin", OPERATOR: "Operator", USER: "User" } as const;
const PER_PAGE = 10;

async function getUser() {
  const email = (await auth())?.user?.email;
  return email ? prisma.user.findUnique({ where: { email }, include: { organization: true } }) : null;
}

export default async function SettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; org?: string; q?: string; page?: string }>;
}) {
  const { locale } = await params;
  const { saved, org: orgParam, q = "", page: pageParam } = await searchParams;
  const user = await getUser();
  if (!user) redirect(`/${locale}/login`);

  if (user.role === "USER" && !user.organizationId) {
    return (
      <div className="max-w-lg">
        <MerchantWizard loggedIn />
      </div>
    );
  }

  const isSuper = user.role === "SUPER_ADMIN";

  // Super Admin poate deschide orice firmă; ceilalți doar firma lor
  const orgId = isSuper ? orgParam || user.organizationId : user.organizationId;
  const org = orgId
    ? await prisma.organization.findUnique({
        where: { id: orgId },
        include: {
          vivaAccount: { select: { isConnected: true } },
          users: { select: { id: true, name: true, email: true, role: true }, orderBy: { createdAt: "asc" } },
          devices: { select: { isOnline: true } },
        },
      })
    : null;

  const canEdit = !!org && (isSuper || user.role === "ORG_ADMIN");
  const needsApproval = !!org && !org.isActive;

  // Lista tuturor firmelor (doar Super Admin), cele în așteptare primele
  const where = q ? { name: { contains: q, mode: "insensitive" as const } } : {};
  const count = isSuper ? await prisma.organization.count({ where }) : 0;
  const pages = Math.max(1, Math.ceil(count / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(pageParam)) || 1));
  const orgs = isSuper
    ? await prisma.organization.findMany({
        where,
        orderBy: [{ isActive: "asc" }, { name: "asc" }, { id: "asc" }],
        skip: (page - 1) * PER_PAGE,
        take: PER_PAGE,
      })
    : [];

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const sales =
    canEdit && org
      ? await prisma.payment.groupBy({
          by: ["currency"],
          where: { organizationId: org.id, status: { in: ["PAID", "DISPENSED", "DISPENSE_ERROR"] }, createdAt: { gte: since } },
          _sum: { amount: true },
        })
      : [];

  const missing = org ? FIELDS.filter(([key]) => !org[key]).map(([, label]) => label) : [];
  const listUrl = (p: number) => `/dashboard/settings?page=${p}&q=${encodeURIComponent(q)}`;

  async function approve() {
    "use server";

    const me = await getUser();
    if (me?.role !== "SUPER_ADMIN" || !orgId) return;

    await prisma.$transaction(async (tx) => {
      await tx.organization.update({ where: { id: orgId }, data: { isActive: true } });
      const admins = await tx.user.count({ where: { organizationId: orgId, role: { in: ["ORG_ADMIN", "SUPER_ADMIN"] } } });
      // fără admin: primul utilizator al firmei devine admin
      if (admins === 0) {
        const first = await tx.user.findFirst({ where: { organizationId: orgId, role: "USER" }, orderBy: { createdAt: "asc" } });
        if (first) await tx.user.update({ where: { id: first.id }, data: { role: "ORG_ADMIN" } });
      }
    });

    revalidatePath(`/${locale}/dashboard`, "layout");
    redirect(`/${locale}/dashboard/settings?saved=${Date.now()}&org=${orgId}`);
  }

  async function save(form: FormData) {
    "use server";

    // permisiunile se verifică din nou pe server
    const me = await getUser();
    if (!me || !orgId) return;
    const allowed = me.role === "SUPER_ADMIN" || (me.role === "ORG_ADMIN" && me.organizationId === orgId);
    if (!allowed) return;

    const text = (key: string) => String(form.get(key) ?? "").trim().slice(0, 200) || null;
    const name = text("name");
    if (!name) return;

    await prisma.organization.update({
      where: { id: orgId },
      data: {
        name,
        vatNumber: text("vatNumber"),
        phone: text("phone"),
        address: text("address"),
        city: text("city"),
        county: text("county"),
        businessType: text("businessType"),
        fleetSize: text("fleetSize"),
        // doar Super Admin poate activa sau dezactiva firma
        ...(me.role === "SUPER_ADMIN" && { isActive: form.get("isActive") === "on" }),
      },
    });

    revalidatePath(`/${locale}/dashboard`, "layout");
    redirect(`/${locale}/dashboard/settings?saved=${Date.now()}&org=${orgId}`);
  }

  const stats = org
    ? [
        ["Sales, last 30 days", sales.map((r) => `${Number(r._sum.amount).toFixed(2)} ${r.currency}`).join(" + ") || "0"],
        ["Devices online", `${org.devices.filter((d) => d.isOnline).length} / ${org.devices.length}`],
        ["Team members", org.users.length],
        ["Viva payments", org.vivaAccount?.isConnected ? "Connected" : "Not connected"],
      ]
    : [];
  const complete = Math.round(((FIELDS.length - missing.length) / FIELDS.length) * 100);
  const head = "border-b border-[var(--line)] px-5 py-3 font-semibold";

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold">{org?.name ?? "Settings"}</h1>
          <p className="text-sm text-[var(--muted)]">Company profile, team and account status</p>
        </div>
        {org && (
          <div className="flex items-center gap-3">
            <span className={`rounded-md px-3 py-1.5 text-sm font-semibold text-white ${org.isActive ? "bg-green-700" : "bg-orange-700"}`}>
              {org.isActive ? "Active" : "Pending approval"}
            </span>
            {isSuper && needsApproval && (
              <form action={approve}>
                <button type="submit" title="If there is no admin, the first user becomes Admin" className="rounded-md bg-green-700 px-4 py-1.5 text-sm font-bold text-white">
                  Approve company
                </button>
              </form>
            )}
          </div>
        )}
      </header>

      {saved && (
        <div key={saved} role="status" className="toast fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-lg bg-green-700 px-5 py-3 font-semibold text-white shadow-xl">
          <style>{`
            .toast{animation:toast-in .4s ease-out,toast-out .4s ease-in 3.5s forwards}
            .toast path{stroke-dasharray:24;stroke-dashoffset:24;animation:toast-check .5s ease-out .3s forwards}
            @keyframes toast-in{from{opacity:0;transform:translateY(24px) scale(.95)}}
            @keyframes toast-out{to{opacity:0;transform:translateY(24px);visibility:hidden}}
            @keyframes toast-check{to{stroke-dashoffset:0}}
            @media (prefers-reduced-motion:reduce){.toast{animation:toast-out 0s 4s forwards}.toast path{animation:none;stroke-dashoffset:0}}
          `}</style>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            <path d="M5 13l4 4L19 7" />
          </svg>
          Changes saved
        </div>
      )}
      {isSuper && needsApproval && (
        <p className="text-sm text-[var(--muted)]">Approving activates the company. If it has no admin, its first user becomes Admin.</p>
      )}

      {canEdit && (
        <dl className="grid gap-px overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="bg-[var(--card)] px-5 py-4">
              <dt className="text-sm text-[var(--muted)]">{label}</dt>
              <dd className="mt-1 text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {org && (
        <div className="grid items-start gap-6 xl:grid-cols-3">
          <section className="rounded-lg border border-[var(--line)] bg-[var(--card)] xl:col-span-2">
            <h2 className={head}>Company details</h2>
            <form key={org.id} action={save} className="p-5">
              <fieldset disabled={!canEdit} className="grid gap-4 md:grid-cols-2">
                {FIELDS.map(([key, label]) => (
                  <label key={key} className="text-sm font-medium">
                    {label}
                    <input
                      name={key}
                      defaultValue={org[key] ?? ""}
                      required={key === "name"}
                      maxLength={200}
                      className="mt-1 w-full rounded-md border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-normal disabled:opacity-70"
                    />
                  </label>
                ))}
                {isSuper && (
                  <label className="flex items-center gap-2 text-sm md:col-span-2">
                    <input type="checkbox" name="isActive" defaultChecked={org.isActive} />
                    Company is active
                  </label>
                )}
                {canEdit && (
                  <div className="flex justify-end border-t border-[var(--line)] pt-4 md:col-span-2">
                    <button type="submit" className="rounded-md bg-orange-700 px-6 py-2 text-sm font-bold text-white transition hover:bg-orange-800 active:scale-95">Save changes</button>
                  </div>
                )}
              </fieldset>
              {!canEdit && <p className="mt-4 text-sm text-[var(--muted)]">Only an admin can edit these details.</p>}
            </form>
          </section>

          {canEdit && (
            <aside className="space-y-6">
              <section className="rounded-lg border border-[var(--line)] bg-[var(--card)]">
                <h2 className={head}>Profile completion</h2>
                <div className="space-y-3 p-5 text-sm">
                  <p className="text-2xl font-bold">{complete}%</p>
                  <progress value={complete} max={100} aria-label="Profile completion" className="h-2 w-full accent-orange-700" />
                  <p className="text-[var(--muted)]">{missing.length ? `Missing: ${missing.join(", ")}` : "All details are filled in."}</p>
                  {org.id === user.organizationId && !org.vivaAccount?.isConnected && (
                    <Link href={"/dashboard/billing/viva-setup" as any} className="inline-block font-semibold text-[var(--accent)]">Connect Viva</Link>
                  )}
                </div>
              </section>

              <section className="rounded-lg border border-[var(--line)] bg-[var(--card)]">
                <h2 className={head}>Team</h2>
                <ul className="divide-y divide-[var(--line)] text-sm">
                  {org.users.map((u) => (
                    <li key={u.id} className="flex items-center justify-between gap-3 px-5 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{u.name || u.email}</p>
                        <p className="truncate text-[var(--muted)]">{u.email}</p>
                      </div>
                      <span className="shrink-0 rounded-md border border-[var(--line)] px-2 py-1 text-xs font-semibold">{ROLE[u.role]}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          )}
        </div>
      )}

      {isSuper && (
        <section className="rounded-lg border border-[var(--line)] bg-[var(--card)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-3">
            <h2 className="font-semibold">All companies ({count})</h2>
            <form className="flex gap-2">
              <input name="q" defaultValue={q} placeholder="Search by name" aria-label="Search by name" className="min-w-0 rounded-md border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-sm" />
              <button type="submit" className="rounded-md border border-[var(--line)] px-4 text-sm font-semibold">Search</button>
            </form>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="text-[var(--muted)]">
                <tr>{["Company", "VAT number", "City", "Status", ""].map((h, i) => <th key={i} className="px-5 py-2 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {orgs.map((o) => (
                  <tr key={o.id} className={`border-t border-[var(--line)] ${o.id === org?.id ? "bg-[var(--bg)]" : ""}`}>
                    <td className="px-5 py-3 font-semibold">{o.name}</td>
                    <td className="px-5">{o.vatNumber || "-"}</td>
                    <td className="px-5">{o.city || "-"}</td>
                    <td className={`px-5 font-semibold ${o.isActive ? "text-green-600" : "text-[var(--accent)]"}`}>{o.isActive ? "Active" : "Pending"}</td>
                    <td className="px-5 text-right">
                      <Link href={`/dashboard/settings?org=${o.id}` as any} className="font-semibold text-[var(--accent)]">Manage</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav className="flex items-center justify-between border-t border-[var(--line)] px-5 py-3 text-sm">
            {page > 1 ? <Link href={listUrl(page - 1) as any}>Previous</Link> : <span />}
            <span className="text-[var(--muted)]">Page {page} of {pages}</span>
            {page < pages ? <Link href={listUrl(page + 1) as any}>Next</Link> : <span />}
          </nav>
        </section>
      )}
    </div>
  );
}