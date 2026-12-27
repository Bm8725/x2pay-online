// src/app/[locale]/(dashboard)/dashboard/settings/page.tsx
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MerchantWizard } from "@/components/auth/MerchantWizard";
import { Building2, MapPin, Phone, FileText } from "lucide-react";

export default async function SettingsPage() {
  const session = await auth();
  const email = session?.user?.email;

  const user = email
    ? await prisma.user.findUnique({
        where: { email },
        include: { organization: true },
      })
    : null;

  if (user?.role === "USER" && !user.organizationId) {
    return (
      <div className="max-w-lg">
        <MerchantWizard loggedIn />
      </div>
    );
  }

  const org = user?.organization;

  if (!org) {
    return <h1 className="text-2xl font-bold">Setări</h1>;
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{org.name}</h1>
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            org.isActive
              ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
              : "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"
          }`}
        >
          {org.isActive ? "Firmă activă" : "Cererea așteaptă aprobarea"}
        </span>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-sm space-y-5">
        <div className="flex items-start gap-3">
          <Building2 className="h-5 w-5 text-[var(--accent)] mt-0.5" />
          <div>
            <p className="text-sm text-[var(--muted)]">Nume firmă</p>
            <p className="font-medium">{org.name}</p>
          </div>
        </div>

        {org.vatNumber && (
          <div className="flex items-start gap-3">
            <FileText className="h-5 w-5 text-[var(--accent)] mt-0.5" />
            <div>
              <p className="text-sm text-[var(--muted)]">CUI / VAT</p>
              <p className="font-medium">{org.vatNumber}</p>
            </div>
          </div>
        )}

        {org.phone && (
          <div className="flex items-start gap-3">
            <Phone className="h-5 w-5 text-[var(--accent)] mt-0.5" />
            <div>
              <p className="text-sm text-[var(--muted)]">Telefon</p>
              <p className="font-medium">{org.phone}</p>
            </div>
          </div>
        )}

        {(org.address || org.city || org.county) && (
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-[var(--accent)] mt-0.5" />
            <div>
              <p className="text-sm text-[var(--muted)]">Adresă</p>
              <p className="font-medium">
                {[org.address, org.city, org.county].filter(Boolean).join(", ")}
              </p>
            </div>
          </div>
        )}

        {org.businessType && (
          <div>
            <p className="text-sm text-[var(--muted)]">Tip activitate</p>
            <p className="font-medium">{org.businessType}</p>
          </div>
        )}

        {org.fleetSize && (
          <div>
            <p className="text-sm text-[var(--muted)]">Mărime flotă</p>
            <p className="font-medium">{org.fleetSize}</p>
          </div>
        )}
      </div>
    </div>
  );
}