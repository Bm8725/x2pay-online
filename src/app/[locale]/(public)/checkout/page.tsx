"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { getSession } from "next-auth/react";
import {
  ShieldCheck,
  Building2,
  Banknote,
  ArrowLeft,
  Lock,
  Truck,
  Check,
} from "lucide-react";
import { getCart, clearCart, type CartItem } from "@/lib/cart";

export default function CheckoutPage() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("Checkout");

  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    companyName: "",
    vatNumber: "",
    email: "",
    phone: "",
    county: "",
    city: "",
    shippingAddress: "",
    notes: "",
    paymentMethod: "BANK_TRANSFER",
  });

  useEffect(() => {
    setMounted(true);
    setItems(getCart());

    getSession().then((session) => {
      if (session?.user) {
        setForm((prev) => ({
          ...prev,
          customerName: prev.customerName || session.user?.name || "",
          email: prev.email || session.user?.email || "",
        }));
      }
    });
  }, []);

  if (!mounted) {
    return <div className="min-h-[70vh]" />;
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const currency = items[0]?.currency || "EUR";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !consent) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items, locale }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error");
      }

      clearCart();
      router.push(data.redirectUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error submitting order.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 transition outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15";

  return (
    <div className="bg-gray-50/50 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href={`/${locale}/cart`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 transition hover:text-orange-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t("back")}</span>
        </Link>

        <div className="mt-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Coloana stângă: Formular */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-gray-200/90 bg-white p-6 shadow-xs sm:p-7">
              <h2 className="text-base font-extrabold text-gray-900">{t("billingTitle")}</h2>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700">{t("fullName")}</label>
                  <input
                    required
                    type="text"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">{t("company")}</label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">{t("vatNumber")}</label>
                  <input
                    type="text"
                    value={form.vatNumber}
                    onChange={(e) => setForm({ ...form, vatNumber: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">{t("email")}</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">{t("phone")}</label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">{t("county")}</label>
                  <input
                    required
                    type="text"
                    value={form.county}
                    onChange={(e) => setForm({ ...form, county: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">{t("city")}</label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700">{t("address")}</label>
                  <input
                    required
                    type="text"
                    value={form.shippingAddress}
                    onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700">{t("notes")}</label>
                  <textarea
                    rows={2}
                    placeholder={t("notesPlaceholder")}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
            {/* Metodă de plată (2 opțiuni rafinate) */}
            <div className="rounded-2xl border border-gray-200/90 bg-white p-6 shadow-xs sm:p-7">
              <h2 className="text-base font-extrabold text-gray-900">{t("paymentTitle")}</h2>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* 1. Ordin de plată (B2B) */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: "BANK_TRANSFER" })}
                  className={`group relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200 ${
                    form.paymentMethod === "BANK_TRANSFER"
                      ? "border-orange-500 bg-gradient-to-br from-orange-50/70 via-white to-orange-50/30 shadow-md shadow-orange-500/10 ring-2 ring-orange-500/20"
                      : "border-gray-200 bg-white hover:border-orange-200 hover:bg-gray-50/60"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                        form.paymentMethod === "BANK_TRANSFER"
                          ? "bg-orange-600 text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 group-hover:bg-orange-100 group-hover:text-orange-600"
                      }`}
                    >
                      <Building2 className="h-5 w-5" />
                    </div>

                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                        form.paymentMethod === "BANK_TRANSFER"
                          ? "border-orange-600 bg-orange-600 text-white"
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {form.paymentMethod === "BANK_TRANSFER" && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-bold text-gray-900">{t("bankTitle")}</p>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">{t("bankDesc")}</p>
                  </div>
                </button>

                {/* 2. Plată la livrare (Ramburs) */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: "CASH_ON_DELIVERY" })}
                  className={`group relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200 ${
                    form.paymentMethod === "CASH_ON_DELIVERY"
                      ? "border-orange-500 bg-gradient-to-br from-orange-50/70 via-white to-orange-50/30 shadow-md shadow-orange-500/10 ring-2 ring-orange-500/20"
                      : "border-gray-200 bg-white hover:border-orange-200 hover:bg-gray-50/60"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                        form.paymentMethod === "CASH_ON_DELIVERY"
                          ? "bg-orange-600 text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 group-hover:bg-orange-100 group-hover:text-orange-600"
                      }`}
                    >
                      <Banknote className="h-5 w-5" />
                    </div>

                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                        form.paymentMethod === "CASH_ON_DELIVERY"
                          ? "border-orange-600 bg-orange-600 text-white"
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {form.paymentMethod === "CASH_ON_DELIVERY" && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-bold text-gray-900">{t("codTitle")}</p>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">{t("codDesc")}</p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Coloana dreaptă: Sumar comandă */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-gray-200/90 bg-white p-6 shadow-sm sm:p-7">
              <h2 className="text-base font-extrabold text-gray-900">{t("summaryTitle")}</h2>

              {items.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">{t("emptyCart")}</p>
              ) : (
                <>
                  <ul className="mt-4 divide-y divide-gray-100 border-b border-gray-200 pb-4">
                    {items.map((item) => (
                      <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-11 w-11 shrink-0 rounded-xl border border-gray-100 object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-gray-900 sm:text-sm">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-xs text-gray-500">
                              {item.quantity} × {item.price} {currency}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-bold text-gray-900">
                          {item.price * item.quantity} {currency}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 space-y-2 border-b border-gray-200 pb-4 text-xs">
                    <div className="flex justify-between text-gray-600">
                      <span>{t("subtotal")}</span>
                      <span className="font-semibold text-gray-900">
                        {subtotal} {currency}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5 text-emerald-600" />
                        {t("shipping")}
                      </span>
                      <span className="font-bold text-emerald-600">{t("shippingFree")}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-sm font-bold text-gray-900">{t("totalDue")}</span>
                      <p className="text-[11px] text-gray-400">{t("vatNote")}</p>
                    </div>
                    <span className="text-2xl font-extrabold tracking-tight text-gray-900">
                      {subtotal} {currency}
                    </span>
                  </div>
                </>
              )}

              {error && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              {/* Consimțământ GDPR & Termeni */}
              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200/80 bg-gray-50/70 p-3.5 transition hover:border-orange-200">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                />
                <span className="text-xs leading-relaxed text-gray-600">
                  {t("consentPrefix")}{" "}
                  <Link
                    href={`/${locale}/terms`}
                    target="_blank"
                    className="font-semibold text-orange-600 underline hover:text-orange-700"
                  >
                    {t("termsLink")}
                  </Link>{" "}
                  {t("and")}{" "}
                  <Link
                    href={`/${locale}/privacy`}
                    target="_blank"
                    className="font-semibold text-orange-600 underline hover:text-orange-700"
                  >
                    {t("privacyLink")}
                  </Link>{" "}
                  {t("consentSuffix")}
                </span>
              </label>

              <button
                type="submit"
                disabled={loading || items.length === 0 || !consent}
                className="bg-brand-gradient mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:opacity-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{loading ? t("processing") : t("submit")}</span>
              </button>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-gray-400">
                <Lock className="h-3 w-3" />
                <span>{t("secureNote")}</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
