"use client";

import { useState } from "react";
import { Radio, Upload, ShieldCheck, Download, RefreshCw, Send } from "lucide-react";

type DeviceItem = {
  id: string;
  serialNumber: string;
  name: string;
  uid: string | null;
  firmwareVersion: number | null;
  isOnline: boolean;
};

type ReleaseItem = {
  id: string;
  version: number;
  versionName: string;
  fileSize: number;
  crc32: string;
  notes: string | null;
  isLatest: boolean;
};

export function SuperAdminOtaPanel({
  initialDevices,
  initialReleases,
}: {
  initialDevices: DeviceItem[];
  initialReleases: ReleaseItem[];
}) {
  const [releases, setReleases] = useState<ReleaseItem[]>(initialReleases);

  // 1. Stare EMQX la cerere
  const [emqxLoading, setEmqxLoading] = useState(false);
  const [connectedClients, setConnectedClients] = useState<any[] | null>(null);
  const [pingSerial, setPingSerial] = useState(initialDevices[0]?.serialNumber || "x2q013");
  const [emqxMsg, setEmqxMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // 2. Stare Upload Binar Raw (.bin)
  const [version, setVersion] = useState(String((initialReleases[0]?.version || 13) + 1));
  const [notes, setNotes] = useState("");
  const [binFile, setBinFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // 3. Stare Test Criptare (.x2pay)
  const [selectedVer, setSelectedVer] = useState<number | "">(initialReleases[0]?.version || "");
  const [selectedSerial, setSelectedSerial] = useState<string>(initialDevices[0]?.serialNumber || "");
  const [manualUid, setManualUid] = useState("51FF72067280485117171167");
  const [testing, setTesting] = useState(false);
  const [testErr, setTestErr] = useState<string | null>(null);
  const [testRes, setTestRes] = useState<any>(null);

  async function refreshStatus() {
    const res = await fetch("/api/iot/ota/status");
    if (res.ok) {
      const data = await res.json();
      setReleases(data.releases || []);
      if (data.releases?.length > 0) setSelectedVer(data.releases[0].version);
    }
  }

  async function handleCheckEmqx() {
    setEmqxLoading(true);
    setEmqxMsg(null);
    try {
      const res = await fetch("/api/iot/emqx-test");
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setEmqxMsg({ ok: false, text: data.error || "Eroare EMQX API." });
      } else {
        setConnectedClients(data.clients || []);
        setEmqxMsg({
          ok: true,
          text: `EMQX Online · Aparate conectate acum: ${data.connectedCount ?? 0}`,
        });
      }
    } catch {
      setEmqxMsg({ ok: false, text: "Eroare de rețea." });
    } finally {
      setEmqxLoading(false);
    }
  }

  async function handlePingDevice(target: string) {
    setEmqxLoading(true);
    setEmqxMsg(null);
    try {
      const res = await fetch("/api/iot/emqx-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serialNumber: target }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setEmqxMsg({ ok: false, text: data.error || "Eroare trimitere." });
      } else {
        setEmqxMsg({ ok: true, text: `Comandă GET_STATUS trimisă pe ${data.sentTo}` });
      }
    } catch {
      setEmqxMsg({ ok: false, text: "Eroare de rețea." });
    } finally {
      setEmqxLoading(false);
    }
  }

  async function handleUploadBin(e: React.FormEvent) {
    e.preventDefault();
    setUploadMsg(null);
    if (!binFile) return setUploadMsg({ ok: false, text: "Selectează fișierul .bin." });

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", binFile);
      fd.append("version", version);
      fd.append("versionName", `v0.${version}`);
      fd.append("notes", notes);

      const res = await fetch("/api/iot/ota/publish", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setUploadMsg({ ok: false, text: data.error || "Eroare upload." });
      } else {
        setUploadMsg({
          ok: true,
          text: `Binar raw v0.${data.version} urcat (${data.fileSize} B · CRC32: 0x${data.crc32Hex})`,
        });
        await refreshStatus();
      }
    } catch {
      setUploadMsg({ ok: false, text: "Eroare de rețea." });
    } finally {
      setUploading(false);
    }
  }

  async function handleTestCrypto() {
    setTestErr(null);
    setTestRes(null);
    if (!selectedVer) return setTestErr("Urcă sau alege mai întâi un binar .bin.");

    setTesting(true);
    try {
      const res = await fetch("/api/iot/ota/test-encrypt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: selectedVer,
          serialNumber: selectedSerial || undefined,
          uid: selectedSerial ? undefined : manualUid,
        }),
      });
      const data = await res.json();
      if (!res.ok) setTestErr(data.error || "Eroare criptare.");
      else setTestRes(data);
    } catch {
      setTestErr("Eroare de rețea.");
    } finally {
      setTesting(false);
    }
  }

  function downloadX2Pay() {
    if (!testRes?.base64Pkg) return;
    const bytes = Uint8Array.from(atob(testRes.base64Pkg), (c) => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = testRes.fileName;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="space-y-6">
      {/* CARD 1: INTEROGARE EMQX LA CERERE */}
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Radio className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="text-lg font-bold">1. Interogare EMQX (La cerere)</h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCheckEmqx}
            disabled={emqxLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${emqxLoading ? "animate-spin" : ""}`} />
            Verifică aparate online
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <input
              type="text"
              value={pingSerial}
              onChange={(e) => setPingSerial(e.target.value)}
              placeholder="x2q013"
              className="w-32 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => handlePingDevice(pingSerial)}
              disabled={emqxLoading || !pingSerial.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-medium hover:bg-[var(--bg)] disabled:opacity-50"
            >
              <Send className="h-4 w-4 text-[var(--accent)]" />
              GET_STATUS
            </button>
          </div>
        </div>

        {emqxMsg && (
          <p className={`text-sm font-medium ${emqxMsg.ok ? "text-green-600" : "text-red-600"}`}>
            {emqxMsg.text}
          </p>
        )}

        {connectedClients && (
          <div className="overflow-x-auto pt-2 border-t border-[var(--line)]">
            {connectedClients.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Niciun aparat conectat în EMQX.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                    <th className="py-2">ID Aparat</th>
                    <th className="py-2">IP 4G</th>
                    <th className="py-2">Conectat la</th>
                    <th className="py-2 text-right">Acțiune</th>
                  </tr>
                </thead>
                <tbody>
                  {connectedClients.map((c) => (
                    <tr key={c.clientid} className="border-b border-[var(--line)] last:border-0">
                      <td className="py-2 font-mono font-bold text-[var(--accent)]">{c.clientid}</td>
                      <td className="py-2 font-mono text-xs">{c.ip_address || "-"}</td>
                      <td className="py-2 text-xs">
                        {c.connected_at ? new Date(c.connected_at).toLocaleString("ro-RO") : "-"}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handlePingDevice(c.clientid)}
                          className="rounded bg-orange-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-orange-700"
                        >
                          Cere status
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* CARD 2: URCARE BINAR RAW (.BIN) */}
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="text-lg font-bold">2. Încarcă Binar Raw (.bin)</h2>
        </div>

        <form onSubmit={handleUploadBin} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">Versiune (FW_VERSION)</label>
              <input
                type="number"
                min={1}
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm text-[var(--muted)] mb-1">Note versiune</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Suport 3 intrări optocuplor + ADC"
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">Fișier binar compilat (.bin)</label>
            <input
              type="file"
              accept=".bin"
              onChange={(e) => setBinFile(e.target.files?.[0] || null)}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] p-2 text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
          >
            {uploading ? "Se încarcă..." : "Încarcă binarul raw"}
          </button>
        </form>

        {uploadMsg && (
          <p className={`text-sm font-medium ${uploadMsg.ok ? "text-green-600" : "text-red-600"}`}>
            {uploadMsg.text}
          </p>
        )}
      </div>

      {/* CARD 3: TEST CRIPTARE .X2PAY DUPA ID APARAT */}
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="text-lg font-bold">3. Test Criptare (.x2pay) per Aparat</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">Binar Raw Urcat</label>
            <select
              value={selectedVer}
              onChange={(e) => setSelectedVer(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
            >
              <option value="">-- Alege versiunea --</option>
              {releases.map((r) => (
                <option key={r.id} value={r.version}>
                  {r.versionName} ({r.fileSize} B · CRC: {r.crc32})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">Aparat Țintă (din DB)</label>
            <select
              value={selectedSerial}
              onChange={(e) => setSelectedSerial(e.target.value)}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm"
            >
              <option value="">-- UID manual (test) --</option>
              {initialDevices.map((d) => (
                <option key={d.id} value={d.serialNumber}>
                  {d.serialNumber} · {d.name} {d.uid ? `(${d.uid.slice(0, 8)}...)` : "(Fără UID)"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!selectedSerial && (
          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">UID Cip STM32 (24 hex)</label>
            <input
              type="text"
              maxLength={24}
              value={manualUid}
              onChange={(e) => setManualUid(e.target.value.toUpperCase())}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono text-sm"
            />
          </div>
        )}

        <button
          type="button"
          onClick={handleTestCrypto}
          disabled={testing || !selectedVer}
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
        >
          {testing ? "Se criptează..." : "Criptează & Verifică (.x2pay)"}
        </button>

        {testErr && <p className="text-sm font-medium text-red-600">{testErr}</p>}

        {testRes && (
          <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-sm font-bold text-green-600">
                {testRes.ok ? `Verificat OK pentru ${testRes.targetLabel}` : "Eroare verificare"}
              </span>
              <button
                type="button"
                onClick={downloadX2Pay}
                className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
              >
                <Download className="h-3.5 w-3.5" />
                Descarcă {testRes.fileName}
              </button>
            </div>
            <div className="font-mono text-xs space-y-1 text-[var(--muted)]">
              <div><b className="text-[var(--text)]">UID:</b> {testRes.uidUsed}</div>
              <div><b className="text-[var(--text)]">Header:</b> {testRes.headerHex}</div>
              <div><b className="text-[var(--text)]">Dimensiune:</b> {testRes.rawSize} B → {testRes.encryptedSize} B</div>
              <div><b className="text-[var(--text)]">CRC32 Raw (Bootloader):</b> 0x{testRes.rawCrcHex}</div>
              <div><b className="text-[var(--text)]">CRC32 Pachet (ota.c):</b> 0x{testRes.pkgCrcHex}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

