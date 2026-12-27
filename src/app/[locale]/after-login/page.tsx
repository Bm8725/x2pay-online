// PUNE IN: src/app/[locale]/after-login/page.tsx  (numele fisierului: page.tsx)
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AfterLogin({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const email = (await auth())?.user?.email;
  if (!email) redirect(`/${locale}/login`);

  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  redirect(!user || user.role === "USER" ? `/${locale}` : `/${locale}/dashboard`);
}