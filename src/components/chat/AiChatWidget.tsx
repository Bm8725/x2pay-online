'use client';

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
  MessageCircle,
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
  const [accepted, setAccepted] = useState(false);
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
    const isMobile = window.innerWidth < 640;
    if (isMobile) setFullScreen(true);
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, fullScreen]);

  useEffect(() => {
    if (open && accepted && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [open, accepted]);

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
    if (!trimmed || loading || !accepted) return;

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
      {/* Floating Button - ridicat deasupra bottom nav */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="x2pay Assistant"
          className="group fixed right-5 bottom-24 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-2xl shadow-orange-500/30 ring-4 ring-white/80 transition-all duration-300 hover:scale-105 active:scale-95 md:bottom-6 md:right-6 md:h-12 md:w-12"
        >
          <MessageCircle className="h-7 w-7 md:h-6 md:w-6" />
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div
          className={`fixed z-50 flex flex-col bg-white shadow-2xl transition-all duration-300 ease-out ${
            fullScreen
              ? "inset-x-0 top-0 bottom-20 rounded-none" // ridicat deasupra bottom nav pe mobil
              : "bottom-6 right-6 h-[600px] w-[400px] rounded-3xl border border-gray-200/80"
          }`}
        >
          {/* Header */}
          <div className="relative flex items-center justify-between bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold leading-tight">x2pay Assistant</p>
                <p className="text-xs text-orange-100">Online • Răspunde instant</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowOptions((v) => !v)}
                  className="rounded-full p-2 hover:bg-white/15"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
                {showOptions && (
                  <div className="absolute right-0 top-full z-10 mt-1 w-44 rounded-2xl border border-gray-200 bg-white py-1 shadow-xl">
                    <button
                      type="button"
                      onClick={clearChat}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Șterge conversația
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setFullScreen((v) => !v)}
                className="hidden rounded-full p-2 hover:bg-white/15 sm:inline-flex"
              >
                {fullScreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setShowOptions(false);
                }}
                className="rounded-full p-2 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Accept Screen */}
          {!accepted ? (
            <div className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-orange-50/50 to-white px-6 text-center">
              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg">
                <Bot className="h-10 w-10" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">
                {lang === "en" ? "Welcome" : lang === "hu" ? "Üdvözöljük" : "Bine ai venit"}
              </h3>
              <p className="mb-8 max-w-xs text-sm leading-relaxed text-gray-600">
                {lang === "en"
                  ? "Start a conversation with the x2pay assistant."
                  : lang === "hu"
                  ? "Indítson beszélgetést az x2pay asszisztenssel."
                  : "Începe o conversație cu asistentul x2pay."}
              </p>
              <button
                type="button"
                onClick={() => setAccepted(true)}
                className="rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 px-10 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:shadow-orange-500/50 active:scale-95"
              >
                {lang === "en" ? "Start chat" : lang === "hu" ? "Csevegés indítása" : "Începe conversația"}
              </button>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto bg-gray-50/60 p-4">
                <div className={`mx-auto space-y-4 ${fullScreen ? "max-w-2xl" : ""}`}>
                  {messages.map((m, idx) => (
                    <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className="group relative max-w-[80%]">
                        <div
                          className={`rounded-3xl px-4 py-3 text-sm leading-relaxed ${
                            m.role === "user"
                              ? "bg-gradient-to-br from-orange-500 to-orange-600 text-white"
                              : "border border-gray-200 bg-white text-gray-800 shadow-sm"
                          }`}
                        >
                          {m.content}
                        </div>
                        {m.role === "assistant" && (
                          <button
                            type="button"
                            onClick={() => copyMessage(m.content, idx)}
                            className="absolute -right-2 -top-2 hidden rounded-full bg-white p-1.5 text-gray-400 shadow ring-1 ring-gray-200 group-hover:block hover:text-orange-600"
                          >
                            {copiedId === idx ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="flex justify-start">
                      <div className="inline-flex items-center gap-2 rounded-3xl border border-gray-200 bg-white px-4 py-3 text-xs text-gray-500">
                        <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
                        Se gândește...
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
              </div>

              {/* Quick Prompts */}
              {messages.length === 1 && (
                <div className="border-t bg-white px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {(QUICK_PROMPTS[lang] || QUICK_PROMPTS.ro).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700 hover:bg-orange-100"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input - cu padding jos pentru safe area */}
              <form
                onSubmit={handleSubmit}
                className="border-t bg-white p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
              >
                <div className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      lang === "en" ? "Ask about x2pay..." : lang === "hu" ? "Kérdezzen..." : "Scrie o întrebare..."
                    }
                    className="flex-1 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-400/20"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md transition hover:shadow-lg disabled:opacity-40 active:scale-95"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}