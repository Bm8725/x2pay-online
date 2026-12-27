"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Loader2, CheckCircle2, ArrowRight, ArrowLeft, Shield } from "lucide-react";

export default function ContactPage() {
  const t = useTranslations("Contact");
  const locale = useLocale();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [gdpr, setGdpr] = useState(false);

  const [form, setForm] = useState({
    topic: "",
    name: "",
    email: "",
    phone: "",
    company: "",
    message: "",
  });

  const topics = [
    { id: "hardware", label: t("topicHardware"), desc: t("topicHardwareDesc") },
    { id: "integration", label: t("topicIntegration"), desc: t("topicIntegrationDesc") },
    { id: "support", label: t("topicSupport"), desc: t("topicSupportDesc") },
    { id: "partnership", label: t("topicPartnership"), desc: t("topicPartnershipDesc") },
  ];

  const update = (key: string, value: string) => setForm({ ...form, [key]: value });

  const submit = async () => {
    if (!gdpr) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, locale }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setError(t("error"));
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50/30 px-4">
        <div className="max-w-md text-center animate-in fade-in zoom-in duration-500">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30">
            <CheckCircle2 className="h-12 w-12 text-white" />
          </div>
          <h1 className="mt-8 text-3xl font-bold text-gray-900">{t("successTitle")}</h1>
          <p className="mt-3 text-gray-600">{t("successText")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50/40">
      <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-12 sm:py-16">
        <div className="text-center">
          <span className="inline-block rounded-full bg-orange-100 px-4 py-1.5 text-xs font-bold tracking-widest text-orange-600 uppercase">
            x2pay
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-3 text-gray-500">{t("subtitle")}</p>
        </div>

        {/* Progress */}
        <div className="mt-10 flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                s <= step ? "bg-orange-600" : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        <div className="mt-8 rounded-3xl border border-orange-100/80 bg-white/80 p-6 shadow-xl shadow-orange-500/5 backdrop-blur-sm sm:p-8">
          {step === 1 && (
            <div className="space-y-3 animate-in fade-in slide-in-from-right-4 duration-300">
              <p className="font-semibold text-gray-900">{t("step1Title")}</p>
              {topics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => { update("topic", topic.id); setStep(2); }}
                  className={`w-full rounded-2xl border p-4 text-left transition-all duration-200 ${
                    form.topic === topic.id
                      ? "border-orange-500 bg-orange-50 shadow-sm"
                      : "border-gray-100 hover:border-orange-200 hover:bg-orange-50/50 hover:shadow-sm"
                  }`}
                >
                  <p className="font-medium text-gray-900">{topic.label}</p>
                  <p className="mt-0.5 text-sm text-gray-500">{topic.desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <p className="font-semibold text-gray-900">{t("step2Title")}</p>
              {["name", "email", "phone", "company"].map((field) => (
                <input
                  key={field}
                  type={field === "email" ? "email" : "text"}
                  placeholder={t(field)}
                  value={form[field as keyof typeof form]}
                  onChange={(e) => update(field, e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3.5 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-400/20"
                />
              ))}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium transition hover:bg-gray-50">
                  <ArrowLeft className="h-4 w-4" /> {t("back")}
                </button>
                <button
                  type="button"
                  onClick={() => form.name && form.email && setStep(3)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
                >
                  {t("continue")} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <p className="font-semibold text-gray-900">{t("step3Title")}</p>
              <textarea
                placeholder={t("message")}
                rows={5}
                value={form.message}
                onChange={(e) => update("message", e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3.5 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-400/20"
              />

              {/* GDPR */}
              <label className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/50 p-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={gdpr}
                  onChange={(e) => setGdpr(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                />
                <div className="text-sm text-gray-600">
                  <span className="flex items-center gap-1.5 font-medium text-gray-700">
                    <Shield className="h-4 w-4 text-orange-500" />
                    {t("gdprTitle")}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed">{t("gdprText")}</span>
                </div>
              </label>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium transition hover:bg-gray-50">
                  <ArrowLeft className="h-4 w-4" /> {t("back")}
                </button>
                <button
                  type="button"
                  onClick={submit}
                  disabled={loading || !form.message || !gdpr}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-50"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t("send")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}