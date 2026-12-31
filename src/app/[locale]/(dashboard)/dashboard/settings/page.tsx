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
const card = "rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5";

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
    redirect(`/${locale}/dashboard/settings?saved=1&org=${orgId}`);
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
    redirect(`/${locale}/dashboard/settings?saved=1&org=${orgId}`);
  }

  return (
    <div className="max-w-4xl space-y-4">
      {saved && <p role="status" className="font-semibold text-green-600">Changes saved.</p>}

      {!org && <h1 className="text-2xl font-bold">Settings</h1>}
      {org && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold">{org.name}</h1>
            <span className={`rounded-full px-3 py-1 text-sm font-medium text-white ${org.isActive ? "bg-green-700" : "bg-orange-700"}`}>
              {org.isActive ? "Active company" : "Pending approval"}
            </span>
          </div>

          {isSuper && needsApproval && (
            <form action={approve} className={card}>
              <p className="mb-3 text-sm">Approving activates the company. If it has no admin, its first user becomes Admin.</p>
              <button type="submit" className="rounded-lg bg-green-700 px-5 py-2 font-bold text-white">Approve company</button>
            </form>
          )}

          {canEdit && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className={card}>
                <p className="text-sm text-[var(--muted)]">Sales, last 30 days</p>
                <p className="text-xl font-extrabold">
                  {sales.map((r) => `${Number(r._sum.amount).toFixed(2)} ${r.currency}`).join(" + ") || "0"}
                </p>
              </div>
              <div className={card}>
                <p className="text-sm text-[var(--muted)]">Devices online</p>
                <p className="text-xl font-extrabold">{org.devices.filter((d) => d.isOnline).length} / {org.devices.length}</p>
              </div>
              <div className={card}>
                <p className="text-sm text-[var(--muted)]">Viva payments</p>
                <p className="text-xl font-extrabold">{org.vivaAccount?.isConnected ? "Connected" : "Not connected"}</p>
                {org.id === user.organizationId && !org.vivaAccount?.isConnected && (
                  <Link href={"/dashboard/billing/viva-setup" as any} className="text-sm font-semibold text-[var(--accent)]">Connect Viva</Link>
                )}
              </div>
            </div>
          )}

          {canEdit && missing.length > 0 && (
            <p className="rounded-xl border-2 border-[var(--accent)] p-4 text-sm">
              Profile {Math.round(((FIELDS.length - missing.length) / FIELDS.length) * 100)}% complete. Missing: {missing.join(", ")}.
            </p>
          )}

      <form key={org.id} action={save} className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-sm">
        <fieldset disabled={!canEdit} className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map(([key, label]) => (
            <label key={key} className="text-sm">
              <span className="text-[var(--muted)]">{label}</span>
              <input
                name={key}
                defaultValue={org[key] ?? ""}
                required={key === "name"}
                maxLength={200}
                className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 disabled:opacity-70"
              />
            </label>
          ))}

          {isSuper && (
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" name="isActive" defaultChecked={org.isActive} />
              Company is active
            </label>
          )}

          {canEdit && (
            <button type="submit" className="rounded-lg bg-orange-700 px-5 py-2 font-bold text-white sm:col-span-2 sm:justify-self-start">
              Save changes
            </button>
          )}
        </fieldset>

        {!canEdit && <p className="mt-4 text-sm text-[var(--muted)]">Only an admin can edit these details.</p>}
      </form>

          {canEdit && (
            <section className={card}>
              <h2 className="mb-2 font-bold">Team ({org.users.length})</h2>
              <ul className="space-y-2 text-sm">
                {org.users.map((u) => (
                  <li key={u.id} className="flex flex-wrap justify-between gap-2">
                    <span className="font-semibold">{u.name || u.email}</span>
                    <span className="text-[var(--muted)]">{u.email}</span>
                    <span>{ROLE[u.role]}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {isSuper && (
        <section className={card}>
          <h2 className="mb-3 font-bold">All companies ({count})</h2>
          <form className="mb-3 flex gap-2">
            <input name="q" defaultValue={q} placeholder="Search by name" aria-label="Search by name" className="min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg border border-[var(--line)] px-4 font-semibold">Search</button>
          </form>
          <ul className="divide-y divide-[var(--line)] text-sm">
            {orgs.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="font-semibold">{o.name}</span>
                <span className={o.isActive ? "text-green-600" : "font-bold text-[var(--accent)]"}>{o.isActive ? "Active" : "Pending"}</span>
                <Link href={`/dashboard/settings?org=${o.id}` as any} className="font-semibold text-[var(--accent)]">Manage</Link>
              </li>
            ))}
          </ul>
          <nav className="mt-3 flex justify-between text-sm">
            {page > 1 ? <Link href={listUrl(page - 1) as any}>Previous</Link> : <span />}
            <span>Page {page} of {pages}</span>
            {page < pages ? <Link href={listUrl(page + 1) as any}>Next</Link> : <span />}
          </nav>
        </section>
      )}
    </div>
  );
}