"use client";

import { useState, useRef, useEffect } from "react";
import { useLocale } from "next-intl";
import {
  Bot,
  X,
  Send,
  Sparkles,
  Loader2,
  Maximize2,
  Minimize2,
  MoreVertical,
  Trash2,
  Copy,
  Check,
} from "lucide-react";

type ChatMsg = {
  role: "user" | "assistant";
  content: string;
};

const QUICK_PROMPTS: Record<string, string[]> = {
  ro: [
    "Cum respect Legea 406/2023 cu x2pay?",
    "Cum funcționează modulul x2qsmart?",
    "Cum primesc banii prin Viva.com?",
  ],
  en: [
    "How does x2pay comply with EU/RO law?",
    "How does the x2qsmart module work?",
    "How do Viva.com payouts work?",
  ],
  hu: [
    "Hogyan működik az x2qsmart modul?",
    "Hogyan érkezik meg a pénz Viva.com-on?",
    "Mennyibe kerül a rendszer?",
  ],
};

const GREETING: Record<string, string> = {
  ro: "Bună ziua! Sunt asistentul oficial x2pay. Cu ce vă pot ajuta în legătură cu plățile QR, conformitatea legislativă sau modulele x2qsmart?",
  en: "Hello! I am the official x2pay assistant. How can I help you with QR payments, compliance, or x2qsmart modules?",
  hu: "Üdvözlöm! Az x2pay hivatalos asszisztense vagyok. Miben segíthetek a QR-fizetéssel, megfelelőséggel vagy az x2qsmart modulokkal kapcsolatban?",
};

const ERROR_MSG: Record<string, string> = {
  ro: "Ne pare rău, a apărut o eroare de conexiune. Vă rugăm încercați din nou sau contactați-ne la contact@x2pay.online.",
  en: "We apologize, a connection error occurred. Please try again or contact us at contact@x2pay.online.",
  hu: "Elnézést kérünk, kapcsolódási hiba történt. Kérjük, próbálja újra, vagy írjon a contact@x2pay.online címre.",
};

export function AiChatWidget() {
  const locale = useLocale();
  const lang = locale in GREETING ? locale : "ro";

  const [open, setOpen] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: GREETING[lang] },
  ]);
  const [showOptions, setShowOptions] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, fullScreen]);

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [open]);

  const clearChat = () => {
    setMessages([{ role: "assistant", content: GREETING[lang] }]);
    setShowOptions(false);
  };

  const copyMessage = async (content: string, idx: number) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(idx);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMsg[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setShowOptions(false);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error("Error");

      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: ERROR_MSG[lang] || ERROR_MSG.ro },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* Floating Button - Explicit + Animated */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="x2pay Assistant"
          title="x2pay Assistant"
          className="group bg-brand-gradient fixed right-4 bottom-28 z-40 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-2xl shadow-brand-500/40 ring-4 ring-white/90 transition-all duration-300 hover:scale-110 active:scale-95 md:right-6 md:bottom-6 md:h-12 md:w-12 animate-[pulse_2.5s_ease-in-out_infinite] hover:animate-none"
        >
          <Bot className="h-7 w-7 md:h-6 md:w-6 transition-transform group-hover:rotate-12" />
          
          {/* Glow ring */}
          <span className="absolute inset-0 rounded-full bg-brand-gradient opacity-0 blur-md transition-opacity group-hover:opacity-40" />
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div
          className={`fixed z-50 flex flex-col overflow-hidden bg-white shadow-2xl shadow-gray-900/30 transition-all duration-300 ease-out ${
            fullScreen
              ? "inset-0 rounded-none"
              : "left-3 right-3 bottom-[88px] top-16 rounded-3xl border border-orange-200/90 sm:inset-auto sm:right-6 sm:bottom-6 sm:left-auto sm:top-auto sm:h-[560px] sm:w-[420px]"
          }`}
        >
          {/* Header */}
          <div className="bg-brand-gradient relative flex items-center justify-between px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-extrabold leading-tight">x2pay Assistant</p>
                <p className="text-[11px] text-orange-100">x2pay.online</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowOptions((v) => !v)}
                  aria-label="Options"
                  className="rounded-full p-2 text-white/85 transition hover:bg-white/15 hover:text-white"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>

                {showOptions && (
                  <div className="absolute right-0 top-full z-10 mt-1 w-48 rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                    <button
                      type="button"
                      onClick={clearChat}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Clear conversation
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setFullScreen((prev) => !prev)}
                aria-label="Toggle fullscreen"
                className="hidden rounded-full p-2 text-white/85 transition hover:bg-white/15 hover:text-white sm:inline-flex"
              >
                {fullScreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setFullScreen(false);
                  setShowOptions(false);
                }}
                aria-label="Close chat"
                className="rounded-full p-2 text-white/85 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto bg-gray-50/70 p-4 sm:p-5">
            <div className={`mx-auto space-y-4 ${fullScreen ? "max-w-3xl" : "w-full"}`}>
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className="group relative max-w-[85%]">
                    <div
                      className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                        m.role === "user"
                          ? "bg-brand-gradient text-white shadow-xs"
                          : "border border-gray-200/80 bg-white text-ink shadow-2xs"
                      }`}
                    >
                      {m.content}
                    </div>

                    {m.role === "assistant" && (
                      <button
                        type="button"
                        onClick={() => copyMessage(m.content, idx)}
                        className="absolute -right-1 -top-1 hidden rounded-full bg-white p-1.5 text-gray-500 shadow-sm ring-1 ring-gray-200 transition hover:text-brand-600 group-hover:block"
                      >
                        {copiedId === idx ? (
                          <Check className="h-3.5 w-3.5 text-green-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-gray-200/80 bg-white px-4 py-3 text-xs text-gray-500">
                    <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                    <span>Se procesează...</span>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          </div>

          {/* Quick Prompts */}
          {messages.length === 1 && (
            <div className="border-t border-gray-100 bg-white px-4 py-3">
              <div className={`mx-auto flex flex-wrap gap-1.5 ${fullScreen ? "max-w-3xl" : "w-full"}`}>
                {(QUICK_PROMPTS[lang] || QUICK_PROMPTS.ro).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-orange-200 bg-brand-50/70 px-3 py-1.5 text-xs font-semibold text-brand-600 transition hover:bg-brand-50 hover:border-brand-300"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input - raised on mobile */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-gray-100 bg-white p-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))]"
          >
            <div className={`mx-auto flex items-center gap-2 ${fullScreen ? "max-w-3xl" : "w-full"}`}>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  lang === "en"
                    ? "Ask a question about x2pay..."
                    : lang === "hu"
                    ? "Kérdezzen az x2pay-ről..."
                    : "Scrie o întrebare despre x2pay..."
                }
                className="min-w-0 flex-1 rounded-full border border-gray-200 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send"
                className="bg-brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition hover:opacity-95 disabled:opacity-40 active:scale-95"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}