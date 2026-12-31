// src/app/[locale]/(dashboard)/dashboard/devices/[deviceId]/product/page.tsx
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

const CURRENCIES = ["RON", "EUR", "HUF"];

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; deviceId: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const { locale, deviceId } = await params;
  const { result } = await searchParams;
  const { where, canEdit } = await getAccess(locale);
  const device = await prisma.device.findFirst({
    where: { AND: [where, { id: deviceId }] },
    select: { name: true, pricePerUnit: true, currency: true, unitLabel: true, minQuantity: true, maxQuantity: true },
  });
  if (!device) notFound();

  async function save(form: FormData) {
    "use server";
    const access = await getAccess(locale);
    if (!access.canEdit) return;

    const num = (key: string) => Number(String(form.get(key) ?? "").replace(",", "."));
    const pricePerUnit = num("pricePerUnit");
    const minQuantity = num("minQuantity");
    const maxQuantity = num("maxQuantity");
    const currency = String(form.get("currency"));
    const unitLabel = String(form.get("unitLabel") ?? "").trim().slice(0, 30);
    const url = `/${locale}/dashboard/devices/${deviceId}/product`;

    const valid = pricePerUnit > 0 && minQuantity > 0 && maxQuantity >= minQuantity && maxQuantity < 100000 && pricePerUnit < 1000000;
    if (!valid || !unitLabel || !CURRENCIES.includes(currency)) redirect(`${url}?result=error`);

    await prisma.device.updateMany({
      where: { AND: [access.where, { id: deviceId }] },
      data: { pricePerUnit, minQuantity, maxQuantity, currency, unitLabel },
    });
    revalidatePath(url);
    redirect(`${url}?result=saved`);
  }

  const numbers = [
    ["pricePerUnit", "Price per unit", device.pricePerUnit],
    ["minQuantity", "Minimum quantity", device.minQuantity],
    ["maxQuantity", "Maximum quantity", device.maxQuantity],
  ] as const;

  return (
    <div className="w-full space-y-6">
      <header className="border-b border-[var(--line)] pb-4">
        <Link href={`/dashboard/devices/${deviceId}` as any} className="text-sm text-[var(--accent)]">Back to {device.name}</Link>
        <h1 className="text-2xl font-bold">Product and price</h1>
      </header>

      {result === "saved" && <p role="status" className="font-semibold text-green-600">Changes saved.</p>}
      {result === "error" && <p role="alert" className="font-semibold text-red-600">Check the values: all must be positive and maximum at least minimum.</p>}

      <form action={save} className={`${box} p-5`}>
        <fieldset disabled={!canEdit} className="grid gap-4 text-sm font-medium md:grid-cols-2">
          {numbers.map(([name, label, value]) => (
            <label key={name}>{label}<input name={name} type="number" step="0.01" min="0.01" required defaultValue={String(value)} className={input} /></label>
          ))}
          <label>Unit<input name="unitLabel" required maxLength={30} defaultValue={device.unitLabel} className={input} /></label>
          <label>Currency
            <select name="currency" defaultValue={device.currency} className={input}>
              {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          {canEdit && <div className="md:col-span-2"><button type="submit" className={button}>Save changes</button></div>}
        </fieldset>
      </form>
    </div>
  );
}