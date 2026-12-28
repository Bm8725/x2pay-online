'use client';

import { useState, useRef, useEffect } from "react";
import { useLocale } from "next-intl";
import { X, Send, Square, Mic, Maximize2, Minimize2, Trash2, MessageCircle, Calculator, QrCode, ArrowRight, Check, Copy, RotateCcw, ArrowDown, Plug, Droplets, Wallet, TriangleAlert, Cookie, Volume2, VolumeX } from "lucide-react";

type Lang = "ro" | "en" | "hu";
type Tab = "chat" | "demo" | "calc";
type Msg = { role: "user" | "assistant"; content: string; error?: boolean; at?: number };
type Speech = {
  lang: string; start(): void; stop(): void; onend: () => void; onerror: () => void;
  onresult: (e: { results: { 0: { transcript: string } }[] }) => void;
};

const T = {
  ro: {
    a11y: { sound: "Sunete", clear: "Șterge conversația", resize: "Schimbă dimensiunea", close: "Închide", voice: "Dictare vocală", stop: "Oprește", send: "Trimite", copy: "Copiază", retry: "Încearcă din nou", regen: "Regenerează răspunsul", down: "La ultimul mesaj" },
    you: "Tu", tabs: ["Asistent", "Demo plată", "Profit"], sub: "Plăți QR și telemetrie", hello: "Ce vrei să rezolvi azi?",
    ask: "Scrie sau dictează", err: "Răspunsul s-a întrerupt. Încearcă din nou sau scrie la contact@x2pay.online.",
    topics: ["Am automat de snacks. De ce am nevoie?", "Vreau să-mi conectez automatul", "Am spălătorie self-service, se potrivește?", "Cum ajung banii în Viva.com?", "Am plătit, dar n-am primit produsul"],
    steps: ["Scanează codul QR", "Confirmă plata", "Plată aprobată", "Produsul este livrat"],
    play: "Pornește simularea", sim: "Simulare. Nu se încasează bani.",
    fields: ["Automate", "Vânzări ratate pe zi, per automat (fără numerar)", "Preț mediu (RON)", "Curs RON pentru 1 EUR", "Comision pe tranzacție (%)"],
    tele: "Cu telemetrie (Full)", extra: "Încasări suplimentare estimate pe lună, după comision", pay: "Hardware amortizat în",
    est: "Calcul aproximativ, doar orientativ. Nu este o ofertă și nu garantează încasări. Presupune 30 de zile; nu include TVA, costul produselor, transportul, montajul sau alte taxe.", offer: "Cere ofertă",
    actions: { demo: "Vezi demo", calc: "Calculează profitul", pricing: "Prețuri", register: "Creează cont", contact: "Contact" },
  },
  en: {
    a11y: { sound: "Sounds", clear: "Clear chat", resize: "Resize", close: "Close", voice: "Voice input", stop: "Stop", send: "Send", copy: "Copy", retry: "Try again", regen: "Regenerate answer", down: "Jump to latest" },
    you: "You", tabs: ["Assistant", "Payment demo", "Profit"], sub: "QR payments and telemetry", hello: "What do you want to solve today?",
    ask: "Type or dictate", err: "The answer was interrupted. Try again or write to contact@x2pay.online.",
    topics: ["I have a snack machine. What do I need?", "I want to connect my machine", "Does it suit a self-service car wash?", "How does money reach Viva.com?", "I paid but got no product"],
    steps: ["Scan the QR code", "Confirm payment", "Payment approved", "Product delivered"],
    play: "Run simulation", sim: "Simulation. No money is charged.",
    fields: ["Machines", "Missed cashless sales per day, per machine", "Average price (RON)", "RON per 1 EUR", "Transaction commission (%)"],
    tele: "With telemetry (Full)", extra: "Estimated extra monthly revenue, after commission", pay: "Hardware paid back in",
    est: "Approximate and for guidance only. Not an offer or a revenue guarantee. Assumes 30 days; excludes VAT, product cost, shipping, installation and other fees.", offer: "Request a quote",
    actions: { demo: "See demo", calc: "Calculate profit", pricing: "Pricing", register: "Sign up", contact: "Contact" },
  },
  hu: {
    a11y: { sound: "Hangok", clear: "Beszélgetés törlése", resize: "Átméretezés", close: "Bezárás", voice: "Hangbevitel", stop: "Leállítás", send: "Küldés", copy: "Másolás", retry: "Újra", regen: "Válasz újragenerálása", down: "Ugrás az utolsó üzenetre" },
    you: "Ön", tabs: ["Asszisztens", "Fizetési demó", "Haszon"], sub: "QR-fizetés és telemetria", hello: "Mit szeretne ma megoldani?",
    ask: "Írja be vagy diktálja", err: "A válasz megszakadt. Próbálja újra, vagy írjon: contact@x2pay.online.",
    topics: ["Snackautomatám van. Mire van szükségem?", "Csatlakoztatni szeretném az automatámat", "Jó önkiszolgáló autómosóhoz?", "Hogyan jut a pénz a Viva.com-ra?", "Fizettem, de nem kaptam terméket"],
    steps: ["Olvassa be a QR-kódot", "Erősítse meg a fizetést", "Fizetés jóváhagyva", "A termék kiadva"],
    play: "Szimuláció indítása", sim: "Szimuláció. Nincs terhelés.",
    fields: ["Automaták", "Elmaradt készpénzmentes eladás naponta, automatánként", "Átlagár (RON)", "RON / 1 EUR", "Tranzakciós jutalék (%)"],
    tele: "Telemetriával (Full)", extra: "Becsült havi többletbevétel jutalék után", pay: "A hardver megtérülési ideje",
    est: "Hozzávetőleges, csak tájékoztató jellegű számítás. Nem ajánlat és nem bevételi garancia. 30 nappal számol; nem tartalmazza az áfát, a termékköltséget, a szállítást, a szerelést és egyéb díjakat.", offer: "Ajánlatkérés",
    actions: { demo: "Demó", calc: "Haszon számítása", pricing: "Árak", register: "Regisztráció", contact: "Kapcsolat" },
  },
};

const TAG = /\[\[(demo|calc|pricing|register|contact)\]\]/g;
const clean = (s: string) => s.replace(TAG, "").replace(NEXT, "").replace(/\[(\[[^\]]*\]?)?$/, "").trim();
const NEXT = /\[\[q:([^\]]{1,80})\]\]/g;
const RICH = /(\*\*[^*\n]+\*\*|https?:\/\/[^\s)]+[^\s).,]|[\w.+-]+@[\w-]+\.[a-z]{2,})/g;
// bold, linkuri și emailuri, fără HTML injectat
const rich = (s: string) => s.split(RICH).map((p, i) => {
  if (i % 2 === 0) return p;
  if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
  return <a key={i} className="break-all underline" target="_blank" rel="noreferrer" href={p.startsWith("http") ? p : `mailto:${p}`}>{p}</a>;
});
const tagsIn = (s: string) => Array.from(new Set(Array.from(s.matchAll(TAG), (m) => m[1] as keyof typeof T.ro.actions)));
const CSS = `@keyframes x2up{from{opacity:0;transform:translateY(10px)}}@keyframes x2scan{50%{transform:translateY(76px)}}
.x2up{animation:x2up .25s ease-out}.x2scan{animation:x2scan 1.2s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.x2up,.x2scan{animation:none}}`;
const ICONS = [Cookie, Plug, Droplets, Wallet, TriangleAlert];
const cta = "rounded-full bg-[#F05A28] font-semibold text-[#1C1A19] hover:bg-[#ff6d3d] disabled:opacity-40";
const round = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#1C1A19]";
const CARDS = ["bg-[#F05A28] text-[#1C1A19]", "bg-[#1C1A19] text-white", "bg-[#DCDCDA] text-[#1C1A19]", "bg-[#F05A28] text-[#1C1A19]", "bg-[#1C1A19] text-white"];

// Sunete generate în browser, fără fișiere audio
let audio: AudioContext | null = null;
const SOUNDS = { type: [[1400, 0, 0.03, 0.012]], send: [[520, 0, 0.09, 0.06], [780, 0.06, 0.1, 0.05]], reply: [[880, 0, 0.18, 0.07], [1320, 0.11, 0.3, 0.05]] };
function play(kind: keyof typeof SOUNDS) {
  try {
    const ac = (audio ||= new AudioContext());
    void ac.resume();
    for (const [freq, delay, length, volume] of SOUNDS[kind]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const at = ac.currentTime + delay;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + length);
      osc.connect(gain).connect(ac.destination);
      osc.start(at);
      osc.stop(at + length);
    }
  } catch {}
}

// Poza din public/operator.jpg; dacă lipsește, apare desenul
function Operator() {
  const [photo, setPhoto] = useState(false);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setPhoto(true);
    img.src = "/operator.png";
  }, []);
  return (
    <span aria-hidden className="relative mr-1 h-14 w-14 shrink-0">
      <span className="block h-full w-full overflow-hidden rounded-full bg-[#FFE1D3] ring-2 ring-[#F05A28] ring-offset-2">
        {photo ? (
          <img src="/operator.jpg" alt="" className="h-full w-full object-cover" />
        ) : (
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <path d="M12 64c2-15 10-21 20-21s18 6 20 21z" fill="#1C1A19" />
            <circle cx="32" cy="28" r="13" fill="#F2B48F" />
            <path d="M18 29c-2-23 30-23 28 0-3-7-6-10-9-11-4 5-11 7-19 11z" fill="#4A2C1F" />
            <path d="M18 29a14 16 0 0 1 28 0M45 33c0 7-5 9-11 9" fill="none" stroke="#F05A28" strokeWidth="2.5" />
            <circle cx="18" cy="30" r="4" fill="#F05A28" /><circle cx="46" cy="30" r="4" fill="#F05A28" /><circle cx="33" cy="42" r="2.5" fill="#F05A28" />
            <path d="M27 33q5 4 10 0" fill="none" stroke="#1C1A19" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500" />
    </span>
  );
}

export function AiChatWidget() {
  const locale = useLocale();
  const lang: Lang = locale in T ? (locale as Lang) : "ro";
  const t = T[lang];

  const [open, setOpen] = useState(false);
  const [big, setBig] = useState(false);
  const [tab, setTab] = useState<Tab>("chat");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [canTalk, setCanTalk] = useState(false);
  const [step, setStep] = useState(-1);
  const [nums, setNums] = useState([3, 4, 6, 5, 8]);
  const [tele, setTele] = useState(false);
  const [copied, setCopied] = useState(-1);
  const [away, setAway] = useState(false);
  const [vv, setVv] = useState<{ height: number; top: number } | null>(null);
  const stick = useRef(true);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const lastTick = useRef(0);
  const sound = (kind: keyof typeof SOUNDS) => { if (!mutedRef.current) play(kind); };
  const toggleSound = () => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    try { localStorage.setItem("x2pay-muted", mutedRef.current ? "1" : "0"); } catch {}
  };
  const area = useRef<HTMLTextAreaElement>(null);
  const abort = useRef<AbortController | null>(null);
  const mic = useRef<Speech | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanTalk("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
    try {
      const saved = JSON.parse(sessionStorage.getItem("x2pay-chat-v2") || "[]");
      if (Array.isArray(saved)) setMsgs(saved);
    } catch {}
    try { mutedRef.current = localStorage.getItem("x2pay-muted") === "1"; setMuted(mutedRef.current); } catch {}
    return () => { abort.current?.abort(); mic.current?.stop(); };
  }, []);

  useEffect(() => {
    if (!busy && msgs.length) try { sessionStorage.setItem("x2pay-chat-v2", JSON.stringify(msgs)); } catch {}
    if (stick.current && msgs.length) bottom.current?.scrollIntoView({ block: "nearest" });
  }, [msgs, busy, open, tab]);

  useEffect(() => {
    if (step < 0 || step >= 3) return;
    const id = setTimeout(() => setStep(step + 1), 1600);
    return () => clearTimeout(id);
  }, [step]);

  // Pe telefon: urmează zona vizibilă (tastatura) și blochează derularea paginii
  useEffect(() => {
    const view = window.visualViewport;
    if (!open || !view) return;
    const overflow = document.body.style.overflow;
    const fit = () => {
      const phone = window.innerWidth < 640;
      setVv(phone ? { height: view.height, top: view.offsetTop } : null);
      document.body.style.overflow = phone ? "hidden" : overflow;
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [input, tab, open]);

  const ask = async (text: string, base: Msg[] = msgs) => {
    const q = text.trim();
    if (!q || busy) return;
    const history: Msg[] = [...base.filter((m) => !m.error && m.content), { role: "user", content: q, at: Date.now() }];
    const at = Date.now();
    const show = (content: string, error?: boolean) => setMsgs([...history, { role: "assistant", content, error, at }]);
    sound("send"); stick.current = true; setAway(false); setInput(""); setTab("chat"); setBusy(true); show("");
    const ctrl = new AbortController();
    abort.current = ctrl;
    let full = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: lang, messages: history.slice(-12) }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error();
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        show(full);
      }
      if (!full.trim()) throw new Error();
      sound("reply");
    } catch {
      if (!ctrl.signal.aborted) show(t.err, true);
    } finally {
      setBusy(false);
    }
  };

  const dictate = () => {
    if (listening) return mic.current?.stop();
    const w = window as unknown as { SpeechRecognition?: new () => Speech; webkitSpeechRecognition?: new () => Speech };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = { ro: "ro-RO", en: "en-US", hu: "hu-HU" }[lang];
    rec.onresult = (e) => setInput(e.results[0][0].transcript);
    rec.onend = rec.onerror = () => setListening(false);
    mic.current = rec;
    rec.start();
    setListening(true);
  };

  const act = (a: keyof typeof t.actions) => {
    if (a === "demo" || a === "calc") return setTab(a);
    window.location.href = `/${lang}/${a}`;
  };

  const [machines, sales, price, rate, fee] = nums;
  const gross = machines * sales * price * 30;
  const commission = (gross * Math.min(fee, 100)) / 100;
  const monthly = gross - commission;
  const cost = machines * (tele ? 450 : 250);
  const payback = monthly > 0 ? Math.ceil((cost * rate * 30) / monthly) : null;

  /**update 28.12.26 */
if (!open)
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={t.tabs[0]}
      className="fixed bottom-24 right-4 z-40 flex h-11 items-center gap-1.5 rounded-full bg-slate-950 px-3.5 text-sm font-semibold text-white shadow-2xl ring-2 ring-orange-500 md:bottom-6 md:right-6 md:h-14 md:gap-2 md:px-5 md:text-base"
    >
      <MessageCircle className="h-4 w-4 text-orange-400 md:h-5 md:w-5" />
      x2pay AI
    </button>
  );

  return (
    <div role="dialog" aria-label="x2pay AI" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      style={vv ? { height: vv.height, top: vv.top } : undefined}
      className={`x2up fixed inset-x-0 top-0 z-[9999] flex h-[100dvh] flex-col overflow-hidden bg-white pt-[env(safe-area-inset-top)] text-[#1C1A19] shadow-2xl sm:inset-x-auto sm:right-0 sm:border-[#F05A28] ${big ? "sm:h-[100dvh] sm:w-[min(560px,100vw)] sm:border-l" : "sm:bottom-6 sm:right-6 sm:top-auto sm:h-[min(680px,calc(100dvh-3rem))] sm:w-[420px] sm:rounded-3xl sm:border"}`}>
      <style>{CSS}</style>
      <header className="flex items-center gap-2 px-4 py-3">
        <Operator />
        <div className="mr-auto min-w-0">
          <p className="font-bold leading-tight">x2pay AI</p>
          <p className="truncate text-xs text-gray-500">{t.sub}</p>
        </div>
        {msgs.length > 0 && (
          <button type="button" aria-label={t.a11y.clear} title={t.a11y.clear} onClick={() => { abort.current?.abort(); setMsgs([]); try { sessionStorage.removeItem("x2pay-chat-v2"); } catch {} }} className={round}><Trash2 className="h-4 w-4" /></button>
        )}
        <button type="button" aria-label={t.a11y.sound} title={t.a11y.sound} aria-pressed={!muted} onClick={toggleSound} className={round}>
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button type="button" aria-label={t.a11y.resize} title={t.a11y.resize} onClick={() => setBig(!big)} className={`${round} !hidden sm:!flex`}>
          {big ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
        <button type="button" aria-label={t.a11y.close} title={t.a11y.close} onClick={() => setOpen(false)} className={`${round} bg-[#1C1A19] text-white`}><X className="h-5 w-5" /></button>
      </header>

      <div className="mx-4 grid grid-cols-3 gap-2">
        {([["chat", MessageCircle], ["demo", QrCode], ["calc", Calculator]] as const).map(([id, Icon], i) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
            className={`flex min-w-0 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-semibold ${tab === id ? "border border-[#F05A28] bg-[#F05A28] text-[#1C1A19]" : "border border-[#1C1A19]"}`}>
            <Icon className="h-4 w-4" /> <span className="max-w-full truncate">{t.tabs[i]}</span>
          </button>
        ))}
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto overscroll-contain p-4" onScroll={(e) => {
        const el = e.currentTarget;
        stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        setAway(!stick.current);
      }}>
        {tab === "chat" && (
          <div className="space-y-3">
            {!msgs.length && (
              <>
                <h3 className="py-2 font-serif text-2xl font-semibold leading-tight">{t.hello}</h3>
                <div>
                  {t.topics.map((q, i) => {
                    const Icon = ICONS[i];
                    return (
                      <button key={q} type="button" onClick={() => ask(q)}
                        className={`x2up relative flex w-full items-center gap-3 rounded-[28px] px-4 pb-6 pt-4 text-left font-serif text-base leading-snug shadow-lg transition hover:-translate-y-1 ${CARDS[i]} ${i ? "-mt-3" : ""} ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#1C1A19]"><Icon className="h-5 w-5" /></span>
                        <span className="flex-1">{q}</span><ArrowRight className="h-5 w-5 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`x2up ${m.role === "user" ? "ml-10 flex flex-col items-end" : "relative mr-4 pl-9"}`}>
                {m.role === "assistant" && <span aria-hidden className="absolute left-0 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#F05A28] text-[10px] font-black text-white">x2</span>}
                <div className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "rounded-tr-md bg-[#1C1A19] text-white" : "rounded-tl-md bg-[#DCDCDA]"}`}>
                  <div className="mb-1 flex justify-between gap-6 whitespace-nowrap text-[11px] opacity-70">
                    <span>{m.role === "user" ? t.you : "x2pay"}</span>
                    {m.at && <time>{new Date(m.at).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" })}</time>}
                  </div>
                  {rich(clean(m.content)).some(Boolean) ? rich(clean(m.content)) : (busy ? <span className="animate-pulse text-[#C2410C]">●●●</span> : "…")}
                </div>
                {m.role === "assistant" && m.content && !(busy && i === msgs.length - 1) && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {tagsIn(m.content).map((a) => (
                      <button key={a} type="button" onClick={() => act(a)} className={`${cta} px-3 py-2 text-xs`}>{t.actions[a]}</button>
                    ))}
                    {m.error ? (
                      <button type="button" aria-label={t.a11y.retry} title={t.a11y.retry} onClick={() => ask(msgs[i - 1]?.content || "", msgs.slice(0, i - 1))} className="p-2"><RotateCcw className="h-4 w-4" /></button>
                    ) : (
                      <button type="button" aria-label={t.a11y.copy} title={t.a11y.copy} className="p-2 text-gray-500"
                        onClick={() => navigator.clipboard.writeText(clean(m.content)).then(() => setCopied(i)).catch(() => {})}>
                        {copied === i ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </button>
                    )}
                    {!m.error && i === msgs.length - 1 && (
                      <>
                        <button type="button" aria-label={t.a11y.regen} title={t.a11y.regen} className="p-2 text-gray-500" onClick={() => ask(msgs[i - 1]?.content || "", msgs.slice(0, i - 1))}>
                          <RotateCcw className="h-4 w-4" />
                        </button>
                        {Array.from(m.content.matchAll(NEXT), (x) => x[1].trim()).slice(0, 3).map((q) => (
                          <button key={q} type="button" onClick={() => ask(q)} className="rounded-full border border-[#F05A28] px-3 py-1.5 text-left text-xs hover:border-[#F05A28]">{q}</button>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
            <div ref={bottom} />
          </div>
        )}

        {tab === "demo" && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-52 rounded-3xl border-4 border-[#F05A28] bg-[#ECECEA] p-4">
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 9 }, (_, i) => (
                  <div key={i} className={`h-9 rounded-lg bg-gradient-to-b from-orange-400 to-orange-600 transition-all duration-700 ${step === 3 && i === 4 ? "translate-y-24 rotate-45" : "opacity-60"}`} />
                ))}
              </div>
              <div className="relative mx-auto mt-4 flex h-24 w-24 items-center justify-center rounded-xl bg-white text-slate-950">
                {step >= 2 ? <Check className="h-14 w-14 text-green-600" /> : <QrCode className="h-20 w-20" />}
                {step === 0 && <span className="x2scan absolute inset-x-1 top-2 h-1 rounded bg-[#F05A28]" />}
              </div>
            </div>
            <ol className="w-full space-y-2" aria-live="polite">
              {t.steps.map((s, i) => (
                <li key={s} className={`flex items-center gap-3 rounded-xl p-2 text-sm ${step >= i ? "bg-[#ECECEA]" : "text-gray-500"}`}>
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${step >= i ? "bg-[#F05A28] text-slate-950" : "bg-[#ECECEA]"}`}>{i + 1}</span>{s}
                </li>
              ))}
            </ol>
            <button type="button" disabled={step >= 0 && step < 3} onClick={() => setStep(0)} className={`${cta} w-full py-3`}>{t.play}</button>
            <p className="text-xs text-gray-500">{t.sim}</p>
          </div>
        )}

        {tab === "calc" && (
          <div className="space-y-4 text-sm">
            {t.fields.map((label, i) => (
              <label key={label} className="flex items-center justify-between gap-3">
                <span>{label}</span>
                <input type="number" min={0} value={nums[i]} onChange={(e) => setNums(nums.map((n, j) => (j === i ? Math.max(0, Number(e.target.value)) : n)))}
                  className="w-24 rounded-xl border border-[#F05A28] bg-[#ECECEA] px-3 py-2 text-base" />
              </label>
            ))}
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={tele} onChange={(e) => setTele(e.target.checked)} className="h-4 w-4 accent-[#F05A28]" /> {t.tele}
            </label>
            <div className="rounded-3xl bg-gradient-to-br from-[#F05A28] to-[#F05A28] p-5 text-slate-950">
              <p className="font-semibold">{t.extra}</p>
              <p className="text-4xl font-black">≈ {Math.round(monthly).toLocaleString(lang)} RON</p>
              <p className="text-xs">{Math.round(gross).toLocaleString(lang)} RON − {Math.round(commission).toLocaleString(lang)} RON ({Math.min(fee, 100)}%)</p>
              <p className="mt-3 font-semibold">{t.pay}: ≈ {payback ? new Intl.NumberFormat(lang, { style: "unit", unit: "day", unitDisplay: "long" }).format(payback) : "?"} ({cost.toLocaleString(lang)} EUR)</p>
            </div>
            <p role="note" className="rounded-xl border border-amber-300 bg-amber-100 p-3 text-xs text-amber-900">{t.est}</p>
            <button type="button" className={`${cta} w-full py-3`}
              onClick={() => (window.location.href = `mailto:contact@x2pay.online?subject=${encodeURIComponent(t.offer)}&body=${encodeURIComponent(`${machines} × x2qsmart ${tele ? "Full" : "Payments"} (${cost} EUR)`)}`)}>
              {t.offer}
            </button>
          </div>
        )}
      </div>
        {tab === "chat" && away && msgs.length > 0 && (
          <button type="button" aria-label={t.a11y.down} title={t.a11y.down} onClick={() => bottom.current?.scrollIntoView({ behavior: "smooth" })}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#F05A28] bg-[#ECECEA] p-2 shadow-lg">
            <ArrowDown className="h-4 w-4" />
          </button>
        )}
      </div>

      {tab === "chat" && (
        <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <div className="flex items-end gap-1 rounded-[28px] border border-[#1C1A19] bg-white p-1.5 focus-within:ring-2 focus-within:ring-[#F05A28]">
          {canTalk && (
            <button type="button" aria-label={t.a11y.voice} title={t.a11y.voice} aria-pressed={listening} onClick={dictate}
              className={`h-11 w-11 shrink-0 rounded-full p-3 ${listening ? "animate-pulse bg-[#F05A28]" : "bg-[#1C1A19] text-white"}`}><Mic className="h-5 w-5" /></button>
          )}
          <textarea ref={area} rows={1} value={input} onChange={(e) => {
              setInput(e.target.value);
              if (Date.now() - lastTick.current > 70) { lastTick.current = Date.now(); sound("type"); }
            }} placeholder={t.ask} aria-label={t.ask} maxLength={1000}
            onKeyDown={(e) => {
              // Enter trimite pe desktop; pe ecrane tactile face rând nou
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || window.matchMedia("(pointer: coarse)").matches) return;
              e.preventDefault();
              ask(input);
            }}
            className="min-w-0 flex-1 resize-none overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-transparent px-3 py-2.5 text-base outline-none sm:text-sm" />
          {busy ? (
            <button type="button" aria-label={t.a11y.stop} title={t.a11y.stop} onClick={() => abort.current?.abort()} className={`${cta} flex h-11 w-11 shrink-0 items-center justify-center !rounded-full`}><Square className="h-4 w-4" /></button>
          ) : (
            <button type="submit" aria-label={t.a11y.send} title={t.a11y.send} disabled={!input.trim()} className={`${cta} flex h-11 w-11 shrink-0 items-center justify-center !rounded-full`}><Send className="h-5 w-5" /></button>
          )}
          </div>
        </form>
                )}
<footer className="px-4 py-1.5 text-center text-[10px] leading-tight text-gray-400">
 Messages are not stored on the server.{" "}
  <br className="sm:hidden" />
  Designed by{" "}
  <a
    href="https://x2pay.online"
    target="_blank"
    rel="noreferrer"
    className="font-medium text-[#F05A28] underline-offset-2 transition hover:text-[#ff6d3d] hover:underline"
  >
    x2pay chat
  </a>
</footer>
    </div>
  );
}