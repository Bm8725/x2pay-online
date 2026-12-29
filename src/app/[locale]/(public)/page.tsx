import { use } from "react";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Wallet,
  Activity,
  Percent,
  CheckCircle2,
  QrCode,
  Smartphone,
  PackageCheck,
  PlayCircle,
  Cookie,
  Coffee,
  Milk,
  Car,
} from "lucide-react";

// Textele noi, în cele 3 limbi (restul vin din fișierele de traducere)
const EXTRA = {
  ro: {
    coffeeTitle: "Cafeaua de dimineață, plătită din telefon",
    coffeeText:
      "Fără monede și fără rest: clientul scanează codul de pe automatul de cafea, plătește și își ia cafeaua. Tu primești banii în contul tău Viva.com.",
    coffeePoints: [
      "Plată cu Apple Pay, Google Pay sau cardul, fără aplicație",
      "Fără POS fizic lângă aparat",
      "Cu modulul Full primești alerte în timp real",
    ],
    coffeeButton: "Creează cont",
    coffeeAlt: "Automat de cafea",
    snackTitle: "Automate de snacks, gata de plată cu telefonul",
    snackText:
      "Ciocolată, chipsuri sau băuturi: clientul scanează codul de pe automat și plătește, chiar dacă nu are monede la el. Tu primești banii în contul tău Viva.com.",
    snackPoints: [
      "Se conectează la automate cu MDB, SSP sau Pulse",
      "Fără POS fizic montat pe aparat",
      "Cu modulul Full vezi stocul, temperatura și ușa deschisă",
    ],
    snackButton: "Vezi modulele",
    snackAlt: "Automat de snacks",
    forTitle: "Un singur sistem, pentru automatul tău",
    audience: [
      [
        "Snacks și băuturi",
        "Clientul fără numerar plătește cu telefonul. Cu modulul Full urmărești și stocul.",
      ],
      ["Automate de cafea", "Plată rapidă prin QR, fără POS fizic lângă aparat."],
      [
        "Dozatoare de lapte",
        "Cu modulul Full primești alerte de temperatură și ușă deschisă.",
      ],
      [
        "Spălătorii self-service",
        "Șoferul plătește din telefon, fără fise. Trimite-ne modelul pentru verificarea compatibilității.",
      ],
    ],
    demo: "Vezi demo video (5 secunde)",
    video: "ro",
    close: "Închide",
    steps: [
      ["Scanează", "Clientul scanează codul QR de pe automat."],
      ["Plătește", "Cu Apple Pay, Google Pay sau cardul, fără aplicație."],
      ["Primește", "Automatul primește comanda și livrează."],
    ],
    approved: "Plată aprobată",
    relay: "Comandă trimisă la automat",
    amount: "Sumă demo",
    pay: "Apple Pay / Card",
    photo: "Plată cu QR la un automat x2pay",
  },
  en: {
    coffeeTitle: "Your morning coffee, paid by phone",
    coffeeText:
      "No coins and no change: the customer scans the code on the coffee machine, pays and takes the coffee. The money goes to your Viva.com account.",
    coffeePoints: [
      "Pay with Apple Pay, Google Pay or card, no app needed",
      "No card terminal next to the machine",
      "The Full module sends real-time alerts",
    ],
    coffeeButton: "Create account",
    coffeeAlt: "Coffee vending machine",
    snackTitle: "Snack machines, ready for phone payments",
    snackText:
      "Chocolate, crisps or drinks: the customer scans the code on the machine and pays, even without coins. The money goes to your Viva.com account.",
    snackPoints: [
      "Connects to machines with MDB, SSP or Pulse",
      "No card terminal mounted on the machine",
      "The Full module shows stock, temperature and open door",
    ],
    snackButton: "See the modules",
    snackAlt: "Snack vending machine",
    forTitle: "One system for your machine",
    audience: [
      [
        "Snacks and drinks",
        "Customers without cash pay by phone. The Full module also tracks stock.",
      ],
      ["Coffee machines", "Quick QR payment, with no card terminal next to the machine."],
      ["Milk dispensers", "The Full module sends temperature and open-door alerts."],
      [
        "Self-service car washes",
        "Drivers pay by phone, without tokens. Send us your model so we can check compatibility.",
      ],
    ],
    demo: "Watch the demo video (5 seconds)",
    video: "en",
    close: "Close",
    steps: [
      ["Scan", "The customer scans the QR code on the machine."],
      ["Pay", "With Apple Pay, Google Pay or card, no app needed."],
      ["Collect", "The machine gets the command and delivers."],
    ],
    approved: "Payment approved",
    relay: "Command sent to the machine",
    amount: "Demo amount",
    pay: "Apple Pay / Card",
    photo: "QR payment at an x2pay vending machine",
  },
  hu: {
    coffeeTitle: "A reggeli kávé, telefonnal fizetve",
    coffeeText:
      "Nincs szükség aprópénzre: a vásárló beolvassa a kávéautomatán lévő kódot, fizet és elveszi a kávét. A pénz az Ön Viva.com számlájára érkezik.",
    coffeePoints: [
      "Fizetés Apple Payjel, Google Payjel vagy kártyával, alkalmazás nélkül",
      "Nem kell kártyaterminál a gép mellé",
      "A Full modul valós idejű riasztásokat küld",
    ],
    coffeeButton: "Fiók létrehozása",
    coffeeAlt: "Kávéautomata",
    snackTitle: "Snackautomaták, telefonos fizetésre készen",
    snackText:
      "Csokoládé, chips vagy ital: a vásárló beolvassa az automatán lévő kódot és fizet, akkor is, ha nincs nála aprópénz. A pénz az Ön Viva.com számlájára érkezik.",
    snackPoints: [
      "MDB, SSP vagy Pulse automatákhoz csatlakozik",
      "Nem kell kártyaterminált szerelni az automatára",
      "A Full modullal látja a készletet, a hőmérsékletet és a nyitott ajtót",
    ],
    snackButton: "Modulok megtekintése",
    snackAlt: "Snackautomata",
    forTitle: "Egy rendszer az Ön automatájához",
    audience: [
      [
        "Snack- és italautomaták",
        "A készpénz nélküli vásárló telefonnal fizet. A Full modul a készletet is követi.",
      ],
      ["Kávéautomaták", "Gyors QR-fizetés, kártyaterminál nélkül."],
      ["Tejautomaták", "A Full modul hőmérséklet- és nyitott ajtó riasztást küld."],
      [
        "Önkiszolgáló autómosók",
        "A sofőr telefonnal fizet, zseton nélkül. Küldje el a modellt, hogy ellenőrizzük a kompatibilitást.",
      ],
    ],
    demo: "Demóvideó megtekintése (5 másodperc)",
    video: "hu",
    close: "Bezárás",
    steps: [
      ["Beolvasás", "A vásárló beolvassa az automatán lévő QR-kódot."],
      ["Fizetés", "Apple Pay, Google Pay vagy kártya, alkalmazás nélkül."],
      ["Átvétel", "Az automata megkapja a parancsot és kiadja a terméket."],
    ],
    approved: "Fizetés jóváhagyva",
    relay: "Parancs elküldve az automatának",
    amount: "Demó összeg",
    pay: "Apple Pay / Kártya",
    photo: "QR-fizetés egy x2pay automatánál",
  },
};

type Extra = (typeof EXTRA)["ro"];

const STEP_ICONS = [QrCode, Smartphone, PackageCheck];

const AUDIENCE_ICONS = [Cookie, Coffee, Milk, Car];

function DemoQrCard({ locale, x }: { locale: string; x: Extra }) {
  const size = 21;
  const modules: { r: number; c: number; accent?: boolean }[] = [];

  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  const isCenterLogo = (r: number, c: number) => r >= 8 && r <= 12 && c >= 8 && c <= 12;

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
    <Link
      href={`/${locale}/pay/demo`}
      className="group block w-full max-w-[320px] rounded-3xl border border-orange-200/80 bg-white p-5 shadow-2xl shadow-orange-500/20 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/50 sm:p-6"
    >
      <div className="flex justify-end">
        <ArrowUpRight className="h-4 w-4 shrink-0 text-gray-400 group-hover:text-brand-500" />
      </div>

      <div className="relative my-5 aspect-square w-full overflow-hidden rounded-2xl border border-orange-100 bg-orange-50/30 p-4">
        <div className="animate-cycle-qr absolute inset-4">
          <div className="animate-qr-laser pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-brand-500 to-transparent opacity-85" />
          <svg
            viewBox={`-1 -1 ${size + 2} ${size + 2}`}
            role="img"
            aria-label="Demo QR Code x2pay.online"
            className="block h-auto w-full"
          >
            <defs>
              <linearGradient id="qrBrand" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff5500" />
                <stop offset="100%" stopColor="#e61e1e" />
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
                  stroke="#111827"
                  strokeWidth="1"
                />
                <rect x="2" y="2" width="3" height="3" rx="0.9" fill="url(#qrBrand)" />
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
                fill={m.accent ? "url(#qrBrand)" : "#111827"}
              />
            ))}
            <rect x="8.2" y="8.2" width="4.6" height="4.6" rx="1.2" fill="#fff5ed" />
            <text
              x="10.5"
              y="11.35"
              textAnchor="middle"
              fontSize="2.6"
              fontWeight="800"
              className="font-sans"
              fill="url(#qrBrand)"
            >
              x2
            </text>
          </svg>
        </div>

        <div className="animate-cycle-paid pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/98 p-5 text-center">
          <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <p className="mt-3 text-[11px] font-bold tracking-wider text-emerald-600 uppercase">
            {x.approved}
          </p>
          <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
            25.00 RON
          </p>
          <p className="mt-1 text-xs font-medium text-gray-400">Apple Pay, Viva.com</p>
          <div className="mt-3.5 inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-[11px] font-semibold text-gray-700">
            {x.relay}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3.5">
        <div>
          <span className="block text-[11px] font-medium text-gray-400">{x.amount}</span>
          <strong className="text-base font-extrabold text-ink">25.00 RON</strong>
        </div>
        <span className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-white group-hover:bg-brand-500">
          {x.pay}
        </span>
      </div>
    </Link>
  );
}

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("HomePage");
  const x = EXTRA[locale as keyof typeof EXTRA] ?? EXTRA.ro;

  const cards = [
    { icon: Wallet, title: t("card1Title"), desc: t("card1Desc") },
    { icon: Activity, title: t("card2Title"), desc: t("card2Desc") },
    { icon: Percent, title: t("card3Title"), desc: t("card3Desc") },
  ];

  return (
    <div className="bg-white text-ink">
      {/* 1. HERO */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <img
            src="/x2pay.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-950/95 via-gray-950/80 to-gray-950/95 lg:bg-gradient-to-r lg:to-gray-950/40" />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(50% 55% at 80% 35%, rgba(255,85,0,0.40) 0%, transparent 100%), radial-gradient(40% 50% at 0% 100%, rgba(230,30,30,0.22) 0%, transparent 100%)",
            }}
          />
        </div>

        <div className="mx-auto max-w-7xl px-4 pt-10 pb-10 sm:px-6 lg:px-8 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="text-center lg:col-span-7 lg:text-left">
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl lg:leading-[1.05]">
                {t("title")}
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-gray-300 sm:text-lg lg:mx-0">
                {t("text")}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
                <Link
                  href={`/${locale}/register`}
                  className="bg-brand-gradient inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-semibold shadow-lg shadow-brand-500/40 transition hover:-translate-y-0.5"
                >
                  {t("primaryCta")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/${locale}/pricing`}
                  className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 py-4 text-sm font-semibold transition hover:bg-white/20"
                >
                  {t("secondaryCta")}
                </Link>
              </div>

              <button
                type="button"
                popoverTarget="demo-video"
                className="mt-4 inline-flex cursor-pointer items-center gap-2 py-2 text-sm font-semibold text-orange-300 hover:text-orange-200"
              >
                <PlayCircle className="h-5 w-5" />
                {x.demo}
              </button>
              {/* Video demo de 5 secunde, fără JavaScript */}
              <div
                id="demo-video"
                popover="auto"
                className="m-auto w-[min(92vw,520px,80dvh)] rounded-3xl bg-white p-3 shadow-2xl backdrop:bg-black/75"
              >
                <video
                  src={`/demo-${x.video}.mp4`}
                  className="aspect-square w-full rounded-2xl"
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  preload="metadata"
                />
                <button
                  type="button"
                  popoverTarget="demo-video"
                  popoverTargetAction="hide"
                  className="mt-3 w-full cursor-pointer rounded-full bg-ink py-3 text-sm font-semibold text-white"
                >
                  {x.close}
                </button>
              </div>

              <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium text-gray-300 lg:justify-start">
                {[t("trust1"), t("trust2"), t("trust3")].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-brand-500" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <DemoQrCard locale={locale} x={x} />
            </div>
          </div>

          {/* Cum funcționează, în 3 pași */}
          <ol className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-3 lg:mt-16">
            {x.steps.map(([title, desc], i) => {
              const Icon = STEP_ICONS[i];
              return (
                <li
                  key={title}
                  className="flex items-start gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:p-5"
                >
                  <span className="bg-brand-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-bold">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-gray-300">{desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* PENTRU CINE ESTE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {x.forTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {x.audience.map(([title, desc], i) => {
            const Icon = AUDIENCE_ICONS[i];
            return (
              <div
                key={title}
                className="rounded-3xl border border-orange-200/70 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-500/10"
              >
                <div className="bg-brand-gradient flex h-12 w-12 items-center justify-center rounded-2xl text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. SECȚIUNEA CU POZA TA REALĂ */}
      <section className="bg-section-warm border-y border-orange-100/80 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-orange-200/70 bg-white shadow-md shadow-orange-500/5">
                <img
                  src="/automat.jpg"
                  alt={x.photo}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {t("showcaseTitle")}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-500 sm:text-lg">
                {t("showcaseText")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CARDURI */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {t("cardsTitle")}
          </h2>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-3xl border border-gray-200/90 bg-white p-7 transition hover:border-brand-500/40 hover:bg-orange-50/30 hover:shadow-lg hover:shadow-orange-500/5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-ink">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* OFERTE HARDWARE */}
      <section className="bg-section-warm border-y border-orange-100/80 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {t("hwTitle")}
            </h2>
            <p className="mt-4 text-base text-gray-500 sm:text-lg">{t("hwText")}</p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Card 1 */}
            <div className="group relative overflow-hidden rounded-3xl border border-orange-200/70 bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-orange-500/15">
              <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-orange-100 to-orange-50">
                <img
                  src="/x2qsmart.jpg"
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </div>

              <div className="p-7">
                <div className="inline-flex rounded-full bg-orange-100 text-orange-600 px-3 py-1 text-xs font-bold">
                  {t("hw1Price")}
                </div>
                <h3 className="mt-4 text-xl font-bold text-ink">{t("hw1Title")}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {t("hw1Desc")}
                </p>
                <ul className="mt-5 space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    {t("hw1f1")}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    {t("hw1f2")}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    {t("hw1f3")}
                  </li>
                </ul>

                <Link
                  href={`/${locale}/x2qsmart`}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-orange-600 transition-all duration-300 hover:bg-orange-600 hover:text-white hover:border-orange-600"
                >
                  {t("hwDetails")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Card 2 */}
            <div className="group relative overflow-hidden rounded-3xl border border-orange-200/70 bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-orange-500/15">
              <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-orange-100 to-orange-50">
                <img
                  src="/x2qsmart1.jpg"
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </div>

              <div className="p-7">
                <div className="inline-flex rounded-full bg-orange-600 text-white px-3 py-1 text-xs font-bold">
                  {t("hw2Price")}
                </div>
                <h3 className="mt-4 text-xl font-bold text-ink">{t("hw2Title")}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {t("hw2Desc")}
                </p>
                <ul className="mt-5 space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    {t("hw2f1")}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    {t("hw2f2")}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" />
                    {t("hw2f3")}
                  </li>
                </ul>

                <Link
                  href={`/${locale}/x2qsmart`}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-orange-600 transition-all duration-300 hover:bg-orange-600 hover:text-white hover:border-orange-600"
                >
                  {t("hwDetails")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. AUTOMATE DE SNACKS */}
      <section className="bg-section-warm border-t border-orange-100/80 py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-orange-200/70 bg-white shadow-md">
            <img
              src="/snaks.jpg"
              alt={x.snackAlt}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {x.snackTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gray-600 sm:text-lg">
              {x.snackText}
            </p>
            <ul className="mt-6 space-y-3 text-sm text-gray-700 sm:text-base">
              {x.snackPoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                  {point}
                </li>
              ))}
            </ul>
            <Link
              href={`/${locale}/pricing`}
              className="bg-brand-gradient mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95"
            >
              {x.snackButton}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. AUTOMATE DE CAFEA */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-orange-200/70 bg-white shadow-md lg:order-last">
            <img
              src="/cafea.jpg"
              alt={x.coffeeAlt}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {x.coffeeTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gray-600 sm:text-lg">
              {x.coffeeText}
            </p>
            <ul className="mt-6 space-y-3 text-sm text-gray-700 sm:text-base">
              {x.coffeePoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                  {point}
                </li>
              ))}
            </ul>
            <Link
              href={`/${locale}/register`}
              className="bg-brand-gradient mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95"
            >
              {x.coffeeButton}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. CTA FINAL */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="bg-cta-warm flex flex-col items-start justify-between gap-6 rounded-3xl border border-orange-200/70 p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {t("ctaTitle")}
            </h2>
            <p className="mt-2 text-sm text-gray-600 sm:text-base">{t("ctaSubtitle")}</p>
          </div>
          <Link
            href={`/${locale}/register`}
            className="bg-brand-gradient inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-brand-500/25 transition hover:opacity-95"
          >
            <span>{t("ctaButton")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}