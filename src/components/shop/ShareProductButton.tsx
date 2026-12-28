"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

const LABELS: Record<string, { share: string; copied: string }> = {
  ro: { share: "Distribuie", copied: "Link copiat" },
  en: { share: "Share", copied: "Link copied" },
  hu: { share: "Megosztás", copied: "Link másolva" },
};

export function ShareProductButton({ locale }: { locale: string }) {
  const [copied, setCopied] = useState(false);
  const t = LABELS[locale] || LABELS.en;

  const handleShare = async () => {
    const url = window.location.href;
    const title = "x2qsmart — IoT & Contactless Payments";

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Dacă utilizatorul închide dialogul nativ, continuăm cu copierea
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silențios
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition active:scale-95 ${
        copied
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-gray-200 bg-white text-gray-700 shadow-xs hover:border-orange-200 hover:bg-orange-50/50 hover:text-orange-600"
      }`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" />
          <span>{t.copied}</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          <span>{t.share}</span>
        </>
      )}
    </button>
  );
}
