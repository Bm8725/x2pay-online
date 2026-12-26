import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ModulePage } from "@/components/dashboard/ModulePage";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const email = (await auth())?.user?.email;
  const me = email ? await prisma.user.findUnique({ where: { email }, select: { role: true } }) : null;
  if (me?.role !== "SUPER_ADMIN") redirect(`/${locale}/dashboard`);

  return <ModulePage title="Utilizatori" info="Conturi și roluri." />;
}