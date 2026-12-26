// PUNE IN: src/app/[locale]/(dashboard)/layout.tsx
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
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect(`/${locale}/login`);

  const user = await prisma.user.findUnique({
    where: { email },
    select: { name: true, role: true, organization: { select: { isActive: true } } },
  });

  // Adminul neaprobat vede meniul de utilizator normal
  const pending = user?.role === "ORG_ADMIN" && !user.organization?.isActive;

  return (
    <DashboardShell locale={locale} role={pending ? "USER" : (user?.role ?? "USER")} name={user?.name ?? email}>
      {children}
    </DashboardShell>
  );
}