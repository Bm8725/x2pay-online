"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { QrCode, Camera, Flashlight, FlashlightOff, ArrowRight, AlertCircle } from "lucide-react";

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
  const [error, setError] = useState<string | null>(null);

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
      setError(null);

      try {
        const url = new URL(raw);
        const allowedHosts = ["x2pay.online", "www.x2pay.online", "localhost"];
        if (!allowedHosts.includes(url.hostname)) {
          setError("This QR code does not belong to an x2pay product.");
          return;
        }

        const parts = url.pathname.split("/").filter(Boolean);
        const payIdx = parts.indexOf("pay");
        if (payIdx !== -1 && parts[payIdx + 1]) {
          router.push(`/${locale}/pay/${parts[payIdx + 1]}`);
          return;
        }
      } catch {
        // not a URL
      }

      const cleanId = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
      if (cleanId.length >= 3 && cleanId.length <= 32) {
        router.push(`/${locale}/pay/${cleanId}`);
        return;
      }

      setError("Invalid or unsupported QR code.");
    },
    [locale, router, stopCamera]
  );

  const startCamera = useCallback(async () => {
    setError(null);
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
        // @ts-expect-error BarcodeDetector experimental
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
      setError("Could not access the camera. Check permissions or enter the code manually.");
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
        // @ts-expect-error torch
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
    <div className="bg-hero-glow min-h-[calc(100vh-80px)] px-4 py-6 sm:py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-2xl shadow-gray-900/10">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3.5 sm:px-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold tracking-wider text-orange-600 uppercase">
              <QrCode className="h-3.5 w-3.5" />
              Scan QR
            </div>

            {scanning && hasTorch && (
              <button
                type="button"
                onClick={toggleTorch}
                aria-label={torchOn ? "Turn off flash" : "Turn on flash"}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                  torchOn
                    ? "border-orange-500 bg-orange-500 text-white"
                    : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {torchOn ? <FlashlightOff className="h-4 w-4" /> : <Flashlight className="h-4 w-4" />}
              </button>
            )}
          </div>

          {/* Camera */}
          <div className="relative aspect-square w-full bg-gray-950">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-cover ${scanning ? "block" : "hidden"}`}
            />

            {scanning ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="relative h-[72%] w-[72%] max-h-64 max-w-64 rounded-3xl shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]">
                  <span className="absolute top-0 left-0 h-9 w-9 rounded-tl-3xl border-t-4 border-l-4 border-orange-500 sm:h-10 sm:w-10" />
                  <span className="absolute top-0 right-0 h-9 w-9 rounded-tr-3xl border-t-4 border-r-4 border-orange-500 sm:h-10 sm:w-10" />
                  <span className="absolute bottom-0 left-0 h-9 w-9 rounded-bl-3xl border-b-4 border-l-4 border-orange-500 sm:h-10 sm:w-10" />
                  <span className="absolute bottom-0 right-0 h-9 w-9 rounded-br-3xl border-b-4 border-r-4 border-orange-500 sm:h-10 sm:w-10" />
                  <div className="absolute inset-x-4 h-0.5 animate-pulse bg-gradient-to-r from-transparent via-orange-500 to-transparent shadow-[0_0_16px_rgba(249,115,22,0.9)]" />
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
                <button
                  type="button"
                  onClick={startCamera}
                  aria-label="Start camera"
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30 transition hover:scale-105 active:scale-95"
                >
                  <Camera className="h-7 w-7" />
                </button>
                {error && (
                  <div className="flex max-w-xs items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Manual */}
          <div className="border-t border-gray-100 p-4 sm:p-5">
            <p className="mb-3 text-center text-xs text-gray-500">Or enter the code manually</p>
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="ID / DEMO"
                className="min-w-0 flex-1 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold uppercase tracking-wide outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/20"
              />
              <button
                type="submit"
                aria-label="Continue"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md transition hover:opacity-95 active:scale-95"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}