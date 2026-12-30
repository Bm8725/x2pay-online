// PUNE IN: src/app/api/iot/ota/send/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fwToken, packageFor } from "@/lib/fw";
import { triggerDeviceOta } from "@/lib/emqx-api";

export async function POST(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Acces interzis" }, { status: 403 });
  }

  try {
    const { serialNumber, version } = await req.json();
    const { crc32Hex: pkgCrc32Hex } = await packageFor(serialNumber, Number(version));

    const url = `${process.env.APP_URL}/api/fw/${serialNumber}/${version}` +
                `?t=${fwToken(serialNumber, Number(version))}`;

    await triggerDeviceOta(serialNumber, url, pkgCrc32Hex);

    await prisma.device.update({
      where: { serialNumber },
      data: { targetVersion: Number(version) },
    });
    return NextResponse.json({ ok: true, url });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare" },
      { status: 400 }
    );
  }
}
