import { NextRequest, NextResponse } from "next/server";
import { canAccessDevice } from "@/lib/access";
import { emqxGetClientStatus, requestDeviceTelemetry } from "@/lib/emqx-api";
import { prisma } from "@/lib/prisma";

// GET: Verifica daca aparatul este conectat acum in EMQX
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ serialNumber: string }> }
) {
  const { serialNumber } = await params;
  const { allowed, device } = await canAccessDevice(serialNumber);

  if (!allowed || !device) {
    return NextResponse.json({ error: "Acces interzis." }, { status: 403 });
  }

  try {
    const live = await emqxGetClientStatus(serialNumber);

    // Sincronizam starea in baza de date
    await prisma.device.update({
      where: { id: device.id },
      data: {
        isOnline: live.connected,
        ...(live.connected ? { lastSeenAt: new Date() } : {}),
      },
    });

    return NextResponse.json({ ok: true, live });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Eroare EMQX" },
      { status: 500 }
    );
  }
}

// POST: Trimite comanda GET_STATUS catre aparat pentru telemetrie instantanee
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ serialNumber: string }> }
) {
  const { serialNumber } = await params;
  const { allowed, device } = await canAccessDevice(serialNumber);

  if (!allowed || !device) {
    return NextResponse.json({ error: "Acces interzis." }, { status: 403 });
  }

  try {
    const live = await emqxGetClientStatus(serialNumber);
    if (!live.connected) {
      return NextResponse.json(
        { ok: false, error: "Aparatul este offline în EMQX." },
        { status: 409 }
      );
    }

    await requestDeviceTelemetry(serialNumber);
    return NextResponse.json({ ok: true, message: "Comandă GET_STATUS trimisă." });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Eroare trimitere comandă" },
      { status: 500 }
    );
  }
}
