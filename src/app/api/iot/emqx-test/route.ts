/**
 * api/iot/emqx-test
 */

import { NextRequest, NextResponse } from "next/server";
import {
  emqxListConnectedClients,
  emqxGetClientStatus,
  requestDeviceTelemetry,
} from "@/lib/emqx-api";

export async function GET(req: NextRequest) {
  const serial = req.nextUrl.searchParams.get("serial");

  try {
    if (serial) {
      const status = await emqxGetClientStatus(serial);
      return NextResponse.json({ ok: true, device: status });
    }

    const clients = await emqxListConnectedClients();
    return NextResponse.json({
      ok: true,
      connectedCount: clients.meta?.count ?? clients.data?.length ?? 0,
      clients: clients.data,
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Eroare conectare EMQX API" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { serialNumber } = await req.json();
    if (!serialNumber) {
      return NextResponse.json({ error: "Lipsește serialNumber" }, { status: 400 });
    }
    await requestDeviceTelemetry(serialNumber);
    return NextResponse.json({ ok: true, sentTo: `x2q/${serialNumber}/cmd` });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Eroare trimitere comandă" },
      { status: 500 }
    );
  }
}
