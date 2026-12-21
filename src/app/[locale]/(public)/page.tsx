import { use } from "react";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";

function Flag({ code }: { code: string }) {
  const common = {
    width: 22,
    height: 15,
    className: "rounded-[3px] block shrink-0 shadow-xs",
    "aria-hidden": true,
  } as const;

  if (code === "ro")
    return (
      <svg viewBox="0 0 3 2" {...common}>
        <rect width="1" height="2" fill="#002B7F" />
        <rect x="1" width="1" height="2" fill="#FCD116" />
        <rect x="2" width="1" height="2" fill="#CE1126" />
      </svg>
    );

  if (code === "hu")
    return (
      <svg viewBox="0 0 3 2" {...common}>
        <rect width="3" height="0.67" fill="#CD2A3E" />
        <rect y="0.67" width="3" height="0.67" fill="#fff" />
        <rect y="1.33" width="3" height="0.67" fill="#436F4D" />
      </svg>
    );

  return (
    <svg viewBox="0 0 60 30" {...common}>
      <clipPath id="uk">
        <path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z" />
      </clipPath>
      <path d="M0,0v30h60v-30z" fill="#012169" />
      <path d="M0,0L60,30M60,0L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0L60,30M60,0L0,30" clipPath="url(#uk)" stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0v30M0,15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0v30M0,15h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

function DemoQrCard() {
  const size = 21;
  const modules: { r: number; c: number; accent?: boolean }[] = [];

  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  const isCenterLogo = (r: number, c: number) =>
    r >= 8 && r <= 12 && c >= 8 && c <= 12;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c) || isCenterLogo(r, c)) continue;
      const hash = (r * 31 + c * 17 + (r ^ c) * 7) % 11;
      if (hash < 5) {
        modules.push({ r, c, accent: (r + c) % 5 === 0 });
      }
    }
  }

  return (
    <div className="w-full max-w-[300px] bg-white rounded-3xl p-6 border-2 border-orange-300 shadow-xl shadow-orange-500/20 flex flex-col items-center gap-4 transition-transform duration-300 hover:-translate-y-1.5">
      <div className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-wider text-orange-700 bg-orange-100 border border-orange-300 px-3 py-1 rounded-full">
        <span className="w-2 h-2 rounded-full bg-orange-600 animate-ping" />
        DEMO SCAN &amp; PAY
      </div>

      <div className="relative w-full aspect-square p-3.5 rounded-2xl bg-orange-50/70 border-2 border-dashed border-orange-500 overflow-hidden">
        <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 h-1 rounded-full bg-gradient-to-r from-transparent via-orange-600 to-transparent shadow-[0_0_12px_rgba(234,88,12,0.9)] animate-pulse pointer-events-none" />

        <svg
          viewBox={`-1 -1 ${size + 2} ${size + 2}`}
          role="img"
          aria-label="Demo QR Code x2pay.online"
          className="block w-full h-auto"
        >
          <defs>
            <linearGradient id="qrOrange" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff7a00" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>

          {[
            { x: 0, y: 0 },
            { x: size - 7, y: 0 },
            { x: 0, y: size - 7 },
          ].map((pos, idx) => (
            <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
              <rect
                x="0"
                y="0"
                width="7"
                height="7"
                rx="1.8"
                fill="none"
                stroke="#1c1917"
                strokeWidth="1"
              />
              <rect x="2" y="2" width="3" height="3" rx="0.9" fill="url(#qrOrange)" />
            </g>
          ))}

          {modules.map((m) => (
            <rect
              key={`${m.r}-${m.c}`}
              x={m.c + 0.12}
              y={m.r + 0.12}
              width="0.76"
              height="0.76"
              rx="0.25"
              fill={m.accent ? "url(#qrOrange)" : "#292524"}
            />
          ))}

          <rect x="8.2" y="8.2" width="4.6" height="4.6" rx="1.2" fill="#fff7ed" />
          <text
            x="10.5"
            y="11.35"
            textAnchor="middle"
            fontSize="2.6"
            fontWeight="800"
            className="font-sans"
            fill="url(#qrOrange)"
          >
            x2
          </text>
        </svg>
      </div>

      <div className="w-full flex items-center justify-between pt-3 border-t border-orange-100">
        <div className="flex flex-col text-left">
          <span className="text-[11px] text-orange-800 font-semibold">Total demo</span>
          <strong className="text-base font-extrabold text-stone-900">25,00 RON</strong>
        </div>
        <span className="text-xs font-bold text-white bg-gradient-to-br from-orange-500 to-orange-600 px-3 py-1.5 rounded-xl shadow-sm">
          Apple Pay / Card
        </span>
      </div>
    </div>
  );
}

const languages = [
  { code: "ro", label: "Română" },
  { code: "en", label: "English" },
  { code: "hu", label: "Magyar" },
];

export default function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("HomePage");
  const current = languages.find((l) => l.code === locale) ?? languages[0];

  return (
    <main className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-orange-100 via-orange-50 to-orange-100 text-stone-900 font-sans overflow-x-hidden">
      {/* Topbar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between z-20">
        <a
          href={`/${locale}`}
          className="font-extrabold text-xl tracking-tight text-stone-900"
        >
          <span className="bg-gradient-to-br from-orange-500 to-orange-700 bg-clip-text text-transparent">
            x2
          </span>
          pay
        </a>

        <details className="relative group">
          <summary
            aria-label="Language"
            className="list-none [&::-webkit-details-marker]:hidden flex items-center gap-2 px-3.5 py-2 rounded-full cursor-pointer text-sm font-bold text-orange-700 border border-orange-500/35 bg-white/90 backdrop-blur-md shadow-sm hover:border-orange-600 hover:bg-white transition"
          >
            <Flag code={current.code} />
            {current.label}
            <svg
              className="w-3 h-3 transition-transform duration-200 group-open:rotate-180"
              viewBox="0 0 12 12"
              aria-hidden="true"
            >
              <path
                d="M2 4l4 4 4-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </summary>

          <div className="absolute right-0 mt-2 min-w-[156px] p-1.5 rounded-2xl border border-orange-500/25 bg-white shadow-xl shadow-orange-950/15">
            {languages.map((l) => (
              <a
                key={l.code}
                href={`/${l.code}`}
                hrefLang={l.code}
                aria-current={l.code === locale ? "true" : undefined}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition hover:bg-orange-100 ${
                  l.code === locale
                    ? "text-orange-600 font-bold bg-orange-50"
                    : "text-stone-800 font-medium"
                }`}
              >
                <Flag code={l.code} />
                {l.label}
              </a>
            ))}
          </div>
        </details>
      </header>

      {/* Hero Section */}
      <section className="w-full max-w-6xl mx-auto my-auto px-6 pt-4 pb-16 grid grid-cols-1 md:grid-cols-12 items-center gap-12">
        <div className="md:col-span-7 text-center md:text-left flex flex-col items-center md:items-start">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none">
            <span className="bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 bg-clip-text text-transparent">
              x2
            </span>
            <span className="text-stone-800">pay.online</span>
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-orange-950 mt-5 mb-3 leading-snug">
            {t("title")}
          </p>

          <p className="text-base sm:text-lg text-orange-900/80 leading-relaxed max-w-xl mb-7">
            {t("text")}
          </p>

          <div className="flex flex-wrap justify-center md:justify-start gap-2.5">
            <span className="px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-orange-500 to-orange-600 shadow-md shadow-orange-500/25">
              ⚡ Plată instant
            </span>
            <span className="px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-orange-500 to-orange-600 shadow-md shadow-orange-500/25">
              📱 Fără aplicație
            </span>
            <span className="px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-orange-500 to-orange-600 shadow-md shadow-orange-500/25">
              🔒 Securizat
            </span>
          </div>
        </div>

        <div className="md:col-span-5 flex justify-center">
          <DemoQrCard />
        </div>
      </section>
    </main>
  );
}
