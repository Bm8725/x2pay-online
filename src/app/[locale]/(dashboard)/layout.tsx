import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const email = (await auth())?.user?.email;
  if (!email) redirect(`/${locale}/login`);

  const user = await prisma.user.findUnique({
    where: { email },
    select: { name: true, role: true },
  });

  return (
    <DashboardShell locale={locale} role={user?.role ?? "USER"} name={user?.name ?? email}>
      {children}
    </DashboardShell>
  );
}