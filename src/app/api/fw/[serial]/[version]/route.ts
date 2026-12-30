// PUNE IN: src/app/api/fw/[serial]/[version]/route.ts
import { NextRequest } from "next/server";
import { fwToken, packageFor } from "@/lib/fw";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ serial: string; version: string }> }
) {
  const { serial, version } = await params;

  try {
    if (req.nextUrl.searchParams.get("t") !== fwToken(serial, Number(version))) {
      return new Response("Forbidden", { status: 403 });
    }
    const { pkg } = await packageFor(serial, Number(version));
    return new Response(new Uint8Array(pkg), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(pkg.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("fw download:", e);
    return new Response("Not found", { status: 404 });
  }
}