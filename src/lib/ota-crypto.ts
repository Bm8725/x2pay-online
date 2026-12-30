/**
 * author: BM27
 *../lib/ota-crypto.ts
 */

import crypto from "crypto";

const GLOBAL_MASTER_KEY = Buffer.from(
  process.env.OTA_MASTER_KEY || "X2QSMART_2027_OK",
  "utf8"
);
const GLOBAL_AES_IV = Buffer.from(
  process.env.OTA_AES_IV || "X2PAY_INIT_VEC16",
  "utf8"
);


export const OTA_MAGIC_PKG = 0x53513258; // "X2QS" in little-endian
export const MAX_APP_SIZE = 26 * 1024 - 17; // identic cu bootloader_main.c

/**
 * CRC32 standard (identic cu Calc_CRC32 din bootloader_main.c)
 */
export function calcCrc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc & 1) !== 0 ? ((crc >>> 1) ^ 0xedb88320) >>> 0 : crc >>> 1;
    }
  }
  return (~crc) >>> 0;
}

/**
 * Deriveaza cheia locala de 16 bytes din UID-ul STM32 (24 caractere hex)
 * Identic cu Derive_Local_Key() din bootloader_main.c
 */
export function deriveLocalKey(uidHex: string): Buffer {
  if (GLOBAL_MASTER_KEY.length !== 16 || GLOBAL_AES_IV.length !== 16) {
    throw new Error("GLOBAL_MASTER_KEY si GLOBAL_AES_IV trebuie sa aiba exact 16 octeti.");
  }

  const cleanUid = uidHex.trim().toUpperCase();
  if (!/^[0-9A-F]{24}$/.test(cleanUid)) {
    throw new Error("UID invalid: trebuie sa contina exact 24 caractere hexazecimale.");
  }

  const inputBlock = Buffer.alloc(16);
  Buffer.from(cleanUid, "hex").copy(inputBlock, 0); // 12 bytes UID
  inputBlock.write("X2PY", 12, "utf8");             // 4 bytes "X2PY"

  // Bootloader-ul face AES_DecryptBlock pe acest bloc cu GLOBAL_MASTER_KEY
  const decipher = crypto.createDecipheriv("aes-128-ecb", GLOBAL_MASTER_KEY, null);
  decipher.setAutoPadding(false);

  return Buffer.concat([decipher.update(inputBlock), decipher.final()]);
}

/**
 * Impacheteaza si cripteaza firmware-ul .bin in format .x2pay
 */
export function buildOtaPackage(
  rawBin: Buffer,
  version: number,
  uidHex: string
): { pkg: Buffer; crc32Hex: string; rawSize: number } {
  if (rawBin.length === 0 || rawBin.length > MAX_APP_SIZE) {
    throw new Error(`Dimensiune invalida (${rawBin.length} B). Maxim admis: ${MAX_APP_SIZE} B.`);
  }

  const rawSize = rawBin.length;
  const rawCrc32 = calcCrc32(rawBin);
  const localKey = deriveLocalKey(uidHex);

  const cipher = crypto.createCipheriv("aes-128-cbc", localKey, GLOBAL_AES_IV);
  const encryptedPayload = Buffer.concat([cipher.update(rawBin), cipher.final()]);

  // Header 16 bytes: X2PayHeader_t
  const header = Buffer.alloc(16);
  header.writeUInt32LE(OTA_MAGIC_PKG, 0);
  header.writeUInt32LE(version, 4);
  header.writeUInt32LE(rawSize, 8);
  header.writeUInt32LE(rawCrc32, 12);

  return {
    pkg: Buffer.concat([header, encryptedPayload]),
    crc32Hex: rawCrc32.toString(16).toUpperCase().padStart(8, "0"),
    rawSize,
  };
}

/**
 * Simuleaza exact ce face bootloader-ul STM32 la decriptare si verificare
 */
export function verifyOtaPackageLikeBootloader(
  pkg: Buffer,
  uidHex: string
): { ok: boolean; version: number; rawSize: number; decryptedBin: Buffer } {
  if (pkg.length < 32) throw new Error("Pachet prea mic.");

  const magic = pkg.readUInt32LE(0);
  const version = pkg.readUInt32LE(4);
  const rawSize = pkg.readUInt32LE(8);
  const expectedCrc = pkg.readUInt32LE(12);

  if (magic !== OTA_MAGIC_PKG) {
    throw new Error(`Magic invalid: 0x${magic.toString(16)}`);
  }

  const localKey = deriveLocalKey(uidHex);
  const encryptedPayload = pkg.subarray(16);

  const decipher = crypto.createDecipheriv("aes-128-cbc", localKey, GLOBAL_AES_IV);
  const decryptedFull = Buffer.concat([
    decipher.update(encryptedPayload),
    decipher.final(),
  ]);

  const decryptedBin = decryptedFull.subarray(0, rawSize);
  const actualCrc = calcCrc32(decryptedBin);

  return {
    ok: actualCrc === expectedCrc,
    version,
    rawSize,
    decryptedBin,
  };
}
