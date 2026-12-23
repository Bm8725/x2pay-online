"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { QrCode, Camera, Flashlight, FlashlightOff, ArrowRight } from "lucide-react";

export default function ScanQrPage() {
  const locale = useLocale();
  const router = useRouter();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [scanning, setScanning] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [manualCode, setManualCode] = useState("");

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setScanning(false);
    setTorchOn(false);
    setHasTorch(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const handleDetectedValue = useCallback(
    (raw: string) => {
      stopCamera();
      try {
        const url = new URL(raw);
        const parts = url.pathname.split("/").filter(Boolean);
        const payIdx = parts.indexOf("pay");
        if (payIdx !== -1 && parts[payIdx + 1]) {
          router.push(`/${locale}/pay/${parts[payIdx + 1]}`);
          return;
        }
      } catch {}
      const cleanId = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
      if (cleanId) {
        router.push(`/${locale}/pay/${cleanId}`);
      }
    },
    [locale, router, stopCamera]
  );

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });

      streamRef.current = stream;

      const track = stream.getVideoTracks()[0];
      const capabilities = track?.getCapabilities?.() as { torch?: boolean } | undefined;
      if (capabilities?.torch) setHasTorch(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setScanning(true);

      if ("BarcodeDetector" in window) {
        // @ts-expect-error BarcodeDetector experimental browser API
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        const scanLoop = async () => {
          if (!streamRef.current || !videoRef.current) return;
          try {
            if (videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
              const codes = await detector.detect(videoRef.current);
              if (codes.length > 0 && codes[0].rawValue) {
                handleDetectedValue(codes[0].rawValue);
                return;
              }
            }
          } catch {}
          rafRef.current = requestAnimationFrame(scanLoop);
        };
        rafRef.current = requestAnimationFrame(scanLoop);
      }
    } catch {
      setScanning(false);
    }
  }, [handleDetectedValue]);

  useEffect(() => {
    startCamera();
  }, [startCamera]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      const next = !torchOn;
      await track.applyConstraints({
        // @ts-expect-error torch constraint
        advanced: [{ torch: next }],
      });
      setTorchOn(next);
    } catch {}
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = manualCode.trim();
    if (!id) return;
    stopCamera();
    router.push(`/${locale}/pay/${encodeURIComponent(id)}`);
  };

  return (
    <div className="bg-hero-glow min-h-[calc(100vh-80px)] px-4 py-8 sm:py-14">
      <div className="mx-auto max-w-md rounded-3xl border border-gray-200/90 bg-white p-6 shadow-2xl shadow-gray-900/10 sm:p-8">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold tracking-wider text-brand-500 uppercase">
            <QrCode className="h-3.5 w-3.5" />
            <span>QR SCAN</span>
          </div>

          {scanning && hasTorch && (
            <button
              type="button"
              onClick={toggleTorch}
              aria-label="Flash"
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                torchOn
                  ? "border-brand-500 bg-brand-500 text-white"
                  : "border-gray-200 bg-gray-50 text-gray-700"
              }`}
            >
              {torchOn ? <FlashlightOff className="h-4 w-4" /> : <Flashlight className="h-4 w-4" />}
            </button>
          )}
        </div>

        <div className="relative mt-5 aspect-square w-full overflow-hidden rounded-3xl bg-gray-950">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`h-full w-full object-cover ${scanning ? "block" : "hidden"}`}
          />

          {scanning ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-60 w-60 rounded-2xl shadow-[0_0_0_9999px_rgba(17,24,39,0.55)]">
                <span className="absolute top-0 left-0 h-8 w-8 rounded-tl-2xl border-t-4 border-l-4 border-brand-500" />
                <span className="absolute top-0 right-0 h-8 w-8 rounded-tr-2xl border-t-4 border-r-4 border-brand-500" />
                <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-2xl border-b-4 border-l-4 border-brand-500" />
                <span className="absolute right-0 bottom-0 h-8 w-8 rounded-br-2xl border-r-4 border-b-4 border-brand-500" />
                <div className="animate-qr-laser absolute inset-x-3 h-0.5 bg-gradient-to-r from-transparent via-brand-500 to-transparent shadow-[0_0_12px_rgba(255,85,0,0.95)]" />
              </div>
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <button
                type="button"
                onClick={startCamera}
                aria-label="Camera"
                className="bg-brand-gradient flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg shadow-brand-500/30 transition hover:opacity-95"
              >
                <Camera className="h-7 w-7" />
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleManualSubmit} className="mt-5 flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="ID / DEMO"
            className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-bold text-ink uppercase outline-none transition focus:border-brand-500"
          />
          <button
            type="submit"
            aria-label="Go"
            className="bg-brand-gradient inline-flex shrink-0 items-center justify-center rounded-xl px-4 py-2.5 text-white shadow-sm"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
