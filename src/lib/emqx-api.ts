// PUNE IN: src/lib/emqx-api.ts
import mqtt from "mqtt";

// Modulul intelege doar TEXT simplu pe x2q/<serie>/cmd

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Lipseste ${name} din .env`);
  return v;
}

async function emqxFetch<T>(endpoint: string, options: RequestInit = {}) {
  const basic = Buffer.from(`${env("EMQX_API_KEY")}:${env("EMQX_API_SECRET")}`).toString("base64");
  const res = await fetch(`${env("EMQX_API_URL").replace(/\/+$/, "")}${endpoint}`, {
    ...options,
    cache: "no-store",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/json" },
  });
  const data = (await res.json().catch(() => null)) as T | null;
  return { ok: res.ok, status: res.status, data };
}

/** publica direct prin MQTT/TLS (nu foloseste API-ul REST) */
export async function emqxPublish(topic: string, payload: string) {
  const client = await mqtt.connectAsync(`mqtts://${env("MQTT_HOST")}:8883`, {
    username: env("MQTT_USER"),
    password: env("MQTT_PASS"),
    connectTimeout: 8000,
    reconnectPeriod: 0,
  });
  try {
    await client.publishAsync(topic, payload, { qos: 1, retain: false });
  } finally {
    await client.endAsync();
  }
}

const cmd = (serial: string, text: string) => emqxPublish(`x2q/${serial}/cmd`, text);

export const requestDeviceTelemetry = (serial: string) => cmd(serial, "STATUS");

/** commandId = numarul din Payment.commandId; amountBani: 650 = 6,50 RON */
export function sendPaymentCredit(serial: string, commandId: number, amountBani: number) {
  if (![commandId, amountBani].every((n) => Number.isInteger(n) && n > 0 && n <= 0xffffffff)) {
    throw new Error("commandId si amountBani trebuie sa fie intregi pozitivi");
  }
  return cmd(serial, `CREDIT,${commandId},${amountBani}`);
}

/** pkgCrcHex = pkgCrc32Hex de la buildOtaPackage */
export function triggerDeviceOta(serial: string, url: string, pkgCrcHex: string) {
  if (!url.startsWith("https://") || url.length > 159) {
    throw new Error("URL-ul trebuie sa fie https si sub 160 de caractere");
  }
  return cmd(serial, `UPDATE,${pkgCrcHex},${url}`);
}

export async function emqxGetClientStatus(serial: string) {
  const res = await emqxFetch<{ connected: boolean; ip_address?: string; connected_at?: string }>(
    `/clients/${encodeURIComponent(serial)}`
  );
  if (!res.ok && res.status !== 404) throw new Error(`EMQX client status ${res.status}`);
  return {
    serialNumber: serial,
    connected: Boolean(res.data?.connected),
    ipAddress: res.data?.ip_address ?? null,
    connectedAt: res.data?.connected_at ?? null,
  };
}

export async function emqxListConnectedClients(limit = 100, page = 1) {
  const res = await emqxFetch<{ data: { clientid: string }[]; meta: { count: number } }>(
    `/clients?conn_state=connected&limit=${limit}&page=${page}`
  );
  if (!res.ok || !res.data) throw new Error(`EMQX List Clients failed (${res.status})`);
  return res.data;
}