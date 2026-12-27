// PUNE IN: src/components/auth/MerchantWizard.tsx
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { Building2, MapPin, UserRound, Store, Milk, Coffee, Car, Package, Check, Loader2 } from "lucide-react";

const STEPS = [
  { id: "account", title: "Your account", icon: UserRound },
  { id: "company", title: "Your company", icon: Building2 },
  { id: "address", title: "Where you are", icon: MapPin },
  { id: "business", title: "Your business", icon: Store },
] as const;

const FIELDS: Record<string, [string, string, string][]> = {
  account: [["name", "Your name", "text"], ["email", "Email", "email"], ["password", "Password (min. 6)", "password"]],
  company: [["companyName", "Company name", "text"], ["vatNumber", "VAT / CUI", "text"], ["phone", "Phone", "tel"]],
  address: [["county", "County", "text"], ["city", "City", "text"], ["address", "Street and number", "text"]],
};

const TYPES = [
  { value: "milk", label: "Milk", icon: Milk },
  { value: "coffee", label: "Coffee", icon: Coffee },
  { value: "vending", label: "Vending", icon: Package },
  { value: "carwash", label: "Car wash", icon: Car },
  { value: "other", label: "Other", icon: Store },
];

export function MerchantWizard({ loggedIn = false, accepted = false }: { loggedIn?: boolean; accepted?: boolean }) {
  const locale = useLocale();
  const tr = useTranslations("Signup");
  const steps = loggedIn ? STEPS.slice(1) : STEPS;
  const [index, setIndex] = useState(0);
  const [data, setData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agree, setAgree] = useState(false);
  // pe pagina de inregistrare bifa e sus; in dashboard e in formular
  const ok = loggedIn ? agree : accepted;

  const step = steps[index];
  const last = index === steps.length - 1;
  const set = (key: string, value: string) => setData((d) => ({ ...d, [key]: value }));

  const next = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!last) return setIndex(index + 1);
    if (!data.businessType || !data.fleetSize) return setError(tr("choose"));

    if (!ok) return setError(tr("mustAccept"));

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type: "merchant", acceptTerms: ok }),
      });
      const result = await res.json();
      if (!res.ok) {
        setError(tr(res.status === 409 ? "exists" : "failed"));
        setLoading(false);
        return;
      }
      if (!loggedIn) {
        await signIn("credentials", { email: data.email?.trim(), password: data.password, redirect: false });
      }
      window.location.assign(`/${locale}/dashboard`);
    } catch {
      setError(tr("failed"));
      setLoading(false);
    }
  };

  return (
    <form onSubmit={next} className="w-full">
      <style>{`@keyframes stepIn{from{opacity:0;transform:translateX(24px)}}`}</style>

      <ol className="flex gap-2">
        {steps.map((s, i) => (
          <li key={s.id} className="flex-1">
            <div className={`h-1.5 rounded-full transition-colors duration-500 ${i <= index ? "bg-orange-600" : "bg-slate-300/50"}`} />
            <span className={`mx-auto mt-2 flex h-9 w-9 items-center justify-center rounded-full ${i <= index ? "bg-orange-600 text-white" : "bg-slate-300/30"}`}>
              {i < index ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
            </span>
          </li>
        ))}
      </ol>

      <div key={step.id} className="mt-6 space-y-4 animate-[stepIn_.35s_ease-out] motion-reduce:animate-none">
        <h2 className="text-2xl font-bold">{tr(step.id)}</h2>

        {FIELDS[step.id]?.map(([key, , type]) => (
          <label key={key} className="block text-sm font-medium">
            {tr(key)}
            <input
              type={type}
              required
              minLength={key === "password" ? 6 : undefined}
              value={data[key] ?? ""}
              onChange={(e) => set(key, e.targeitem.value)}
              className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 bg-transparent px-4 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30"
            />
          </label>
        ))}

        {step.id === "business" && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {TYPES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={data.businessType === item.value}
                  onClick={() => set("businessType", item.value)}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-sm font-semibold transition active:scale-95 ${
                    data.businessType === item.value ? "border-orange-600 bg-orange-600/10" : "border-slate-300/60"
                  }`}
                >
                  <item.icon className="h-7 w-7 text-orange-600" />
                  {tr(item.value)}
                </button>
              ))}
            </div>
            <p className="text-sm font-medium">{tr("howMany")}</p>
            <div className="grid grid-cols-3 gap-2">
              {["1-5", "6-20", "20+"].map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={data.fleetSize === size}
                  onClick={() => set("fleetSize", size)}
                  className={`h-11 rounded-lg border-2 font-semibold ${data.fleetSize === size ? "border-orange-600 bg-orange-600 text-white" : "border-slate-300/60"}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {loggedIn && last && (
        <label className="mt-4 flex items-start gap-3 text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-orange-600" />
            <span>
              {tr("agree")}{" "}
              <a href={`/${locale}/terms`} target="_blank" className="underline">{tr("terms")}</a>{", "}
              <a href={`/${locale}/privacy`} target="_blank" className="underline">{tr("privacy")}</a>
            </span>
          </label>
      )}

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}

      <div className="mt-6 flex gap-3">
        {index > 0 && (
          <button type="button" onClick={() => setIndex(index - 1)} className="h-12 rounded-lg border border-slate-300 px-5 font-semibold">
            {tr("back")}
          </button>
        )}
        <button type="submit" disabled={loading} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-orange-600 font-semibold text-white disabled:opacity-60">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {last ? tr("send") : tr("next")}
        </button>
      </div>
    </form>
  );
}