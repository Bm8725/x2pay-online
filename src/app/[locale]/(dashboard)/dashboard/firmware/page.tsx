import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { SuperAdminOtaPanel } from "@/components/iot/SuperAdminOtaPanel";

export default async function FirmwareAdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const admin = await requireSuperAdmin();

  if (!admin) {
    redirect(`/${locale}/dashboard`);
  }

  const [devices, releases] = await Promise.all([
    prisma.device.findMany({
      select: {
        id: true,
        serialNumber: true,
        name: true,
        uid: true,
        firmwareVersion: true,
        isOnline: true,
      },
      orderBy: { serialNumber: "asc" },
    }),
    prisma.firmwareRelease.findMany({
      select: {
        id: true,
        version: true,
        versionName: true,
        filePath: true,
        fileSize: true,
        crc32: true,
        notes: true,
        isLatest: true,
        createdAt: true,
      },
      orderBy: { version: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Administrare Firmware OTA & EMQX</h1>
        <p className="text-sm text-[var(--muted)]">
          Încarcă binar raw (.bin), testează criptarea .x2pay pe UID și verifică conexiunile live EMQX.
        </p>
      </div>

      <SuperAdminOtaPanel initialDevices={devices} initialReleases={releases} />
    </div>
  );
}
