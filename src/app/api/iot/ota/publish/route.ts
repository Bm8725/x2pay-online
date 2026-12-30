// PUNE IN: src/app/api/iot/ota/publish/route.ts
import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calcCrc32, MAX_APP_SIZE } from "@/lib/ota-crypto";

const fail = (error: string, status = 400) =>
  NextResponse.json({ ok: false, error, message: error }, { status });

export async function POST(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (user?.role !== "SUPER_ADMIN") return fail("Acces interzis: trebuie SUPER_ADMIN", 403);

  try {
    // acceptam orice nume de camp folosit de pagina
    const fields = [...(await req.formData()).entries()];
    const file = fields.map(([, v]) => v).find((v): v is File => typeof v !== "string");
    const text = (re: RegExp) => {
      const hit = fields.find(([k, v]) => re.test(k) && typeof v === "string");
      return hit ? String(hit[1]).trim() : "";
    };

    const version = Number(text(/ver/i));
    if (!file) return fail("Lipseste fisierul .bin");
    if (!Number.isInteger(version) || version < 1) return fail("Versiune invalida (ex: 101)");

    const bin = Buffer.from(await file.arrayBuffer());
    if (!bin.length || bin.length > MAX_APP_SIZE) {
      return fail(`Dimensiune invalida: ${bin.length} B (maxim ${MAX_APP_SIZE})`);
    }

    const filePath = `firmware/x2qsmart_v${version}.bin`;
    await mkdir(path.join(process.cwd(), "firmware"), { recursive: true });
    await writeFile(path.join(process.cwd(), filePath), bin);

    const data = {
      versionName: `v${Math.floor(version / 100)}.${version % 100}`,
      filePath,
      fileSize: bin.length,
      crc32: calcCrc32(bin).toString(16).toUpperCase().padStart(8, "0"),
      notes: text(/note/i) || null,
      isLatest: true,
    };

    await prisma.firmwareRelease.updateMany({ data: { isLatest: false } });
    const release = await prisma.firmwareRelease.upsert({
      where: { version },
      update: data,
      create: { version, ...data },
    });
    return NextResponse.json({ ok: true, release });
  } catch (e) {
    console.error("ota/publish:", e);
    return fail(e instanceof Error ? e.message : "Eroare la incarcare", 500);
  }
}