// PUNE IN: src/app/api/iot/ota/test-encrypt/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  buildOtaPackage,
  verifyOtaPackageLikeBootloader,
  calcCrc32,
} from "@/lib/ota-crypto";

export async function POST(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Acces interzis" }, { status: 403 });
  }

  try {
    const { version, serialNumber, uid } = await req.json();

    const release = await prisma.firmwareRelease.findUnique({
      where: { version: Number(version) },
    });
    if (!release) {
      return NextResponse.json({ error: "Versiunea nu există în baza de date." }, { status: 404 });
    }
    if (!release.binaryData) {
      return NextResponse.json(
        { error: "Această versiune nu are binarul salvat în DB. Urcă-l din nou." },
        { status: 400 }
      );
    }

    let targetUid = "";
    let targetLabel = "";

    if (serialNumber) {
      const device = await prisma.device.findUnique({ where: { serialNumber } });
      if (!device) {
        return NextResponse.json({ error: "Aparat inexistent." }, { status: 404 });
      }
      if (!device.uid) {
        return NextResponse.json(
          { error: `Aparatul ${serialNumber} nu are UID setat în baza de date.` },
          { status: 400 }
        );
      }
      targetUid = device.uid;
      targetLabel = `${device.serialNumber} (${device.name})`;
    } else if (uid) {
      targetUid = String(uid).trim().toUpperCase();
      targetLabel = `UID manual (${targetUid.slice(0, 8)}...)`;
    } else {
      return NextResponse.json({ error: "Selectează un aparat sau introdu un UID." }, { status: 400 });
    }

    const rawBin = Buffer.from(release.binaryData);
    const { pkg, crc32Hex: rawCrcHex, rawSize } = buildOtaPackage(
      rawBin,
      Number(version),
      targetUid
    );

    // Simulare verificare bootloader STM32
    const check = verifyOtaPackageLikeBootloader(pkg, targetUid);
    if (!check.ok) {
      return NextResponse.json(
        { error: "Verificarea decriptării bootloader a eșuat (CRC mismatch)!" },
        { status: 500 }
      );
    }

    const pkgCrcHex = calcCrc32(pkg).toString(16).toUpperCase().padStart(8, "0");
    const headerHex = pkg.subarray(0, 16).toString("hex").toUpperCase().match(/.{1,2}/g)?.join(" ") || "";
    const filePrefix = serialNumber || `uid_${targetUid.slice(0, 8)}`;

    return NextResponse.json({
      ok: true,
      targetLabel,
      uidUsed: targetUid,
      headerHex,
      rawSize,
      encryptedSize: pkg.length,
      rawCrcHex,
      pkgCrcHex,
      fileName: `${filePrefix}_v${version}.x2pay`,
      base64Pkg: pkg.toString("base64"),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Eroare la criptare" },
      { status: 400 }
    );
  }
}
