// PUNE IN: src/app/[locale]/(dashboard)/dashboard/settings/page.tsx  (numele fisierului: page.tsx)
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MerchantWizard } from "@/components/auth/MerchantWizard";

export default async function SettingsPage() {
  const email = (await auth())?.user?.email;
  const user = email
    ? await prisma.user.findUnique({ where: { email }, include: { organization: true } })
    : null;

  if (user?.role === "USER" && !user.organizationId) {
    return (
      <div className="max-w-lg">
        <MerchantWizard loggedIn />
      </div>
    );
  }

  const org = user?.organization;
  return (
    <>
      <h1 className="text-2xl font-bold">{org?.name ?? "Setări"}</h1>
      {org && <p className="mt-2 text-[var(--muted)]">{org.isActive ? "Firmă activă" : "Cererea așteaptă aprobarea"}</p>}
    </>
  );
}