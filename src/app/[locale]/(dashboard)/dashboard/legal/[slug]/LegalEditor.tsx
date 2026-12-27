"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Doc = { title: string; content: string };

export function LegalEditor({ slug, initial }: { slug: string; initial: Record<string, Doc> }) {
  const router = useRouter();
  const [locale, setLocale] = useState("ro");
  const [title, setTitle] = useState(initial.ro?.title || "");
  const [content, setContent] = useState(initial.ro?.content || "");
  const [saving, setSaving] = useState(false);

  const switchLocale = (l: string) => {
    setLocale(l);
    setTitle(initial[l]?.title || "");
    setContent(initial[l]?.content || "");
  };

  const save = async () => {
    setSaving(true);
    await fetch("/api/legal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, locale, title, content }),
    });
    setSaving(false);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {["ro", "en", "hu"].map((l) => (
          <button
            key={l}
            onClick={() => switchLocale(l)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              locale === l ? "bg-orange-600 text-white" : "bg-[var(--bg)]"
            }`}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Titlu"
        className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-3"
      />

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={18}
        placeholder="Conținut..."
        className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 font-mono text-sm"
      />

      <button
        onClick={save}
        disabled={saving}
        className="rounded-xl bg-orange-600 px-6 py-3 font-semibold text-white disabled:opacity-60"
      >
        {saving ? "Se salvează..." : "Salvează"}
      </button>
    </div>
  );
}