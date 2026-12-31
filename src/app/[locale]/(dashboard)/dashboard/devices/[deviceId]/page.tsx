// src/app/[locale]/(dashboard)/dashboard/devices/[deviceId]/page.tsx
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/routing";
import { revalidatePath } from "next/cache";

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

const input = "mt-1 w-full rounded-md border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-normal disabled:opacity-70";
const button = "rounded-md bg-orange-700 px-6 py-2 text-sm font-bold text-white transition hover:bg-orange-800 active:scale-95";

export default async function DevicePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; deviceId: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { locale, deviceId } = await params;
  const { saved } = await searchParams;
  const { where, canEdit } = await getAccess(locale);

  const device = await prisma.device.findFirst({
    where: { AND: [where, { id: deviceId }] },
    omit: { mqttSecret: true },
    include: {
      payments: { orderBy: { createdAt: "desc" }, take: 10 },
      alerts: { where: { isResolved: false }, orderBy: { createdAt: "desc" }, take: 10 },
      telemetry: { orderBy: { recordedAt: "desc" }, take: 10 },
    },
  });
  if (!device) notFound();

  async function save(form: FormData) {
    "use server";
    const access = await getAccess(locale);
    const name = String(form.get("name") ?? "").trim().slice(0, 100);
    if (!access.canEdit || !name) return;
    await prisma.device.updateMany({
      where: { AND: [access.where, { id: deviceId }] },
      data: {
        name,
        location: String(form.get("location") ?? "").trim().slice(0, 200) || null,
        isActive: form.get("isActive") === "on",
      },
    });
    revalidatePath(`/${locale}/dashboard/devices`, "layout");
    redirect(`/${locale}/dashboard/devices/${deviceId}?saved=1`);
  }

  const stats = [
    ["Status", device.isOnline ? "Online" : "Offline"],
    ["Temperature", device.currentTemp != null ? `${device.currentTemp} °C` : "-"],
    ["Stock", device.stockLevel ?? "-"],
    ["Door", device.isDoorOpen ? "Open" : "Closed"],
  ];
  const lists = [
    ["Recent sales", device.payments.map((x) => [x.id, date(x.createdAt), x.status, `${x.amount} ${x.currency}`])],
    ["Open alerts", device.alerts.map((x) => [x.id, date(x.createdAt), x.severity, x.message])],
    ["Telemetry", device.telemetry.map((x) => [x.id, date(x.recordedAt), x.temperature != null ? `${x.temperature} °C` : "-", `Stock: ${x.stockLevel ?? "-"}`])],
  ] as const;

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <Link href={"/dashboard/devices" as any} className="text-sm text-[var(--accent)]">All devices</Link>
          <h1 className="text-2xl font-bold">{device.name}</h1>
          <p className="text-sm text-[var(--muted)]">
            {device.serialNumber}, firmware {device.firmwareVersion ?? "-"}, last seen {date(device.lastSeenAt)}
          </p>
        </div>
        <Link href={`/dashboard/devices/${device.id}/product` as any} className={button}>Product and price</Link>
      </header>

      {saved && <p role="status" className="font-semibold text-green-600">Changes saved.</p>}

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className={`${box} px-5 py-4`}>
            <dt className="text-sm text-[var(--muted)]">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <section className={box}>
          <h2 className={head}>Device settings</h2>
          <form action={save} className="p-5">
            <fieldset disabled={!canEdit} className="space-y-4 text-sm font-medium">
              <label className="block">Name<input name="name" required maxLength={100} defaultValue={device.name} className={input} /></label>
              <label className="block">Location<input name="location" maxLength={200} defaultValue={device.location ?? ""} className={input} /></label>
              <label className="flex items-center gap-2"><input type="checkbox" name="isActive" defaultChecked={device.isActive} />Device is active</label>
              {canEdit && <button type="submit" className={button}>Save changes</button>}
            </fieldset>
          </form>
        </section>

        <section className={box}>
          <h2 className={head}>Payment page</h2>
          <div className="space-y-2 p-5 text-sm">
            <p className="text-[var(--muted)]">The address for the QR code on the machine.</p>
            <Link href={`/pay/${device.id}` as any} className="block font-semibold break-all text-[var(--accent)]">/{locale}/pay/{device.id}</Link>
          </div>
        </section>

        {lists.map(([title, rows]) => (
          <section key={title} className={box}>
            <h2 className={head}>{title}</h2>
            {rows.length === 0 && <p className="p-5 text-sm text-[var(--muted)]">Nothing yet.</p>}
            <ul className="divide-y divide-[var(--line)] text-sm">
              {rows.map(([id, when, a, b]) => (
                <li key={id} className="flex flex-wrap justify-between gap-2 px-5 py-2">
                  <span className="text-[var(--muted)]">{when}</span><span>{a}</span><span className="font-semibold">{b}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}