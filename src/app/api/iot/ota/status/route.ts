// PUNE IN: src/app/api/iot/ota/status/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  const email = session?.user?.email;
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Acces interzis" }, { status: 403 });
  }

  const releases = await prisma.firmwareRelease.findMany({
    select: {
      id: true,
      version: true,
      versionName: true,
      fileSize: true,
      crc32: true,
      notes: true,
      isLatest: true,
    },
    orderBy: { version: "desc" },
    take: 10,
  });

  return NextResponse.json({ ok: true, releases });
}
