// PUNE IN: src/lib/fw.ts
import crypto from "crypto";
import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { buildOtaPackage } from "@/lib/ota-crypto";

/** semnatura scurta, ca linkul sa nu poata fi ghicit */
export function fwToken(serial: string, version: number): string {
  const key = process.env.FW_URL_SECRET;
  if (!key) throw new Error("FW_URL_SECRET lipseste din .env");
  return crypto.createHmac("sha256", key).update(`${serial}:${version}`).digest("hex").slice(0, 24);
}

/** pachetul .x2pay se construieste la cerere, pentru UID-ul modulului */
export async function packageFor(serial: string, version: number) {
  const device = await prisma.device.findUnique({ where: { serialNumber: serial } });
  if (!device?.uid) throw new Error("Modul inexistent sau fara UID");

  const release = await prisma.firmwareRelease.findUnique({ where: { version } });
  if (!release) throw new Error("Versiune inexistenta");

  let bin: Buffer;
  if (release.filePath.startsWith("https://")) {
    const res = await fetch(release.filePath, { cache: "no-store" });
    if (!res.ok) throw new Error(`Nu pot citi binarul (${res.status})`);
    bin = Buffer.from(await res.arrayBuffer());
  } else {
    bin = await readFile(path.join(process.cwd(), release.filePath));
  }
  return buildOtaPackage(bin, version, device.uid);
}