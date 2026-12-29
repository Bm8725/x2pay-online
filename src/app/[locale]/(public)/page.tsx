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
    legalTitle: "Cadrul legal (România și UE)",
    legalSnack: [
      "Plată electronică: din 1 ianuarie 2026, firmele și PFA-urile înregistrate la Registrul Comerțului trebuie să accepte și mijloace moderne de plată (OUG 193/2002, modificată prin Legea 239/2025). Excepție: cei care încasează și plătesc exclusiv prin conturi bancare.",
      "Casa de marcat: dacă automatul primește și numerar, obligația de aparat fiscal rămâne, chiar dacă adaugi plata QR. Nu este obligatoriu doar la automatele care funcționează exclusiv cu cardul (OUG 28/1999).",
      "Igienă: Regulamentul (CE) 852/2004 se aplică și automatelor cu alimente. Verifică înregistrarea la DSVSA.",
    ],
    legalCoffee: [
      "Plată electronică: din 1 ianuarie 2026, firmele și PFA-urile înregistrate la Registrul Comerțului trebuie să accepte și mijloace moderne de plată (OUG 193/2002, modificată prin Legea 239/2025). Excepție: cei care încasează și plătesc exclusiv prin conturi bancare.",
      "Casa de marcat: dacă automatul primește și numerar, obligația de aparat fiscal rămâne, chiar dacă adaugi plata QR. Nu este obligatoriu doar la automatele care funcționează exclusiv cu cardul (OUG 28/1999).",
      "Igienă: Regulamentul (CE) 852/2004 se aplică și automatelor cu alimente. Verifică înregistrarea la DSVSA.",
      "Alergeni: pentru băuturile preparate (de exemplu cu lapte), clientul trebuie informat (Regulamentul (UE) 1169/2011).",
    ],
    legalNote:
      "Informare generală, verificată în decembrie 2026. Nu este consultanță juridică; confirmă cu contabilul sau avocatul tău.",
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
    legalTitle: "Legal framework (Romania and EU)",
    legalSnack: [
      "Electronic payment: since 1 January 2026, companies and sole traders registered with the Romanian Trade Register must also accept modern payment methods (GEO 193/2002, amended by Law 239/2025). Exception: those who receive and make payments only through bank accounts.",
      "Fiscal device: if the machine also takes cash, the fiscal device obligation remains, even with QR payment added. It is not mandatory only for machines that work exclusively with card payments (GEO 28/1999).",
      "Hygiene: Regulation (EC) 852/2004 also applies to food vending machines. Check your registration with the Romanian food safety authority (DSVSA).",
    ],
    legalCoffee: [
      "Electronic payment: since 1 January 2026, companies and sole traders registered with the Romanian Trade Register must also accept modern payment methods (GEO 193/2002, amended by Law 239/2025). Exception: those who receive and make payments only through bank accounts.",
      "Fiscal device: if the machine also takes cash, the fiscal device obligation remains, even with QR payment added. It is not mandatory only for machines that work exclusively with card payments (GEO 28/1999).",
      "Hygiene: Regulation (EC) 852/2004 also applies to food vending machines. Check your registration with the Romanian food safety authority (DSVSA).",
      "Allergens: for prepared drinks (for example with milk), customers must be informed (Regulation (EU) 1169/2011).",
    ],
    legalNote:
      "General information, checked in December 2026. Not legal advice; confirm with your accountant or lawyer.",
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
    legalTitle: "Jogi keretek (Románia és EU)",
    legalSnack: [
      "Elektronikus fizetés: 2026. január 1-jétől a romániai cégjegyzékbe bejegyzett cégeknek és egyéni vállalkozóknak modern fizetési módot is el kell fogadniuk (193/2002. sz. sürgősségi kormányrendelet, a 239/2025. törvénnyel módosítva). Kivétel: aki kizárólag bankszámlán keresztül fogad és teljesít fizetést.",
      "Pénztárgép: ha az automata készpénzt is elfogad, a pénztárgép-kötelezettség a QR-fizetés mellett is megmarad. Csak a kizárólag kártyás fizetéssel működő automatáknál nem kötelező (28/1999. sz. sürgősségi kormányrendelet).",
      "Higiénia: a 852/2004/EK rendelet az élelmiszer-automatákra is vonatkozik. Ellenőrizze a román élelmiszer-biztonsági hatóságnál (DSVSA) a bejegyzést.",
    ],
    legalCoffee: [
      "Elektronikus fizetés: 2026. január 1-jétől a romániai cégjegyzékbe bejegyzett cégeknek és egyéni vállalkozóknak modern fizetési módot is el kell fogadniuk (193/2002. sz. sürgősségi kormányrendelet, a 239/2025. törvénnyel módosítva). Kivétel: aki kizárólag bankszámlán keresztül fogad és teljesít fizetést.",
      "Pénztárgép: ha az automata készpénzt is elfogad, a pénztárgép-kötelezettség a QR-fizetés mellett is megmarad. Csak a kizárólag kártyás fizetéssel működő automatáknál nem kötelező (28/1999. sz. sürgősségi kormányrendelet).",
      "Higiénia: a 852/2004/EK rendelet az élelmiszer-automatákra is vonatkozik. Ellenőrizze a román élelmiszer-biztonsági hatóságnál (DSVSA) a bejegyzést.",
      "Allergének: a helyben készített italoknál (például tejjel) tájékoztatni kell a vásárlót (1169/2011/EU rendelet).",
    ],
    legalNote:
      "Általános tájékoztatás, 2026 decemberében ellenőrizve. Nem jogi tanácsadás; egyeztessen könyvelőjével vagy ügyvédjével.",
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
          <div className="absolute inset-x-0 top-0 h-[440px] lg:h-full">
            <img
              src="/x2pay.jpg"
              alt=""
              className="h-full w-full object-cover object-center lg:opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-gray-950/20 via-gray-950/60 to-ink lg:bg-gradient-to-r lg:from-gray-950/95 lg:via-gray-950/80 lg:to-gray-950/40" />
          </div>
          <div
            className="absolute inset-0 hidden lg:block"
            style={{
              backgroundImage:
                "radial-gradient(50% 55% at 80% 35%, rgba(255,85,0,0.40) 0%, transparent 100%), radial-gradient(40% 50% at 0% 100%, rgba(230,30,30,0.22) 0%, transparent 100%)",
            }}
          />
        </div>

        <div className="mx-auto max-w-7xl px-4 pt-44 pb-8 sm:pt-52 sm:px-6 lg:px-8 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-8 lg:gap-12 lg:grid-cols-12">
            <div className="text-left lg:col-span-7">
              <h1 className="border-l-4 border-brand-500 pl-4 text-[30px] leading-[1.15] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-5xl xl:text-6xl">
                {t("title")}
              </h1>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-gray-300 sm:text-lg">
                {t("text")}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:flex">
                <Link
                  href={`/${locale}/register`}
                  className="bg-brand-gradient inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-3 py-2 text-center text-[13px] leading-tight font-semibold shadow-lg shadow-brand-500/30 transition active:scale-[0.98] sm:px-7 sm:text-sm"
                >
                  {t("primaryCta")}
                  <ArrowRight className="hidden h-4 w-4 sm:block" />
                </Link>
                <Link
                  href={`/${locale}/pricing`}
                  className="inline-flex min-h-12 items-center justify-center rounded-lg bg-white px-3 py-2 text-center text-[13px] leading-tight font-semibold text-ink transition hover:bg-orange-50 active:scale-[0.98] sm:px-7 sm:text-sm"
                >
                  {t("secondaryCta")}
                </Link>
              </div>

              <div className="mt-6 grid gap-2.5 border-t border-white/15 pt-5 text-[13px] font-medium text-gray-200 sm:flex sm:flex-wrap sm:gap-x-6">
                {[t("trust1"), t("trust2"), t("trust3")].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-brand-500" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              {/* Video demo de 5 secunde, pornește singur */}
              <video
                key={x.video}
                src={`/demo-${x.video}.mp4`}
                aria-label={x.demo}
                className="mx-auto mt-6 aspect-square w-full max-w-[360px] rounded-2xl border border-white/20 bg-white shadow-2xl"
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="auto"
              />
            </div>

            {/* Cardul QR, ascuns. Scoate "hidden" ca să-l afișezi din nou */}
            <div className="hidden">
              <DemoQrCard locale={locale} x={x} />
            </div>
          </div>

          {/* Cum funcționează, în 3 pași */}
          <ol className="mt-8 grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm md:grid-cols-3 md:divide-x md:divide-y-0 lg:mt-16">
            {x.steps.map(([title, desc], i) => {
              const Icon = STEP_ICONS[i];
              return (
                <li key={title} className="flex items-start gap-4 p-4 sm:p-5">
                  <span className="bg-brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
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
<section className="relative overflow-hidden py-28 sm:py-36">
  {/* Fundal animat cu blob-uri */}
  <div className="absolute inset-0 -z-10">
    <div className="absolute -left-32 top-20 h-[420px] w-[420px] animate-pulse rounded-full bg-orange-500/15 blur-3xl" />
    <div className="absolute -right-40 bottom-10 h-[380px] w-[380px] animate-pulse rounded-full bg-red-500/10 blur-3xl [animation-delay:1s]" />
    <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-orange-400/10 blur-3xl [animation-delay:2s]" />
  </div>

  <div className="mx-auto max-w-6xl px-4 sm:px-6">
    <div className="max-w-xl">
      <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {x.forTitle}
      </h2>
    </div>

    <div className="mt-20 grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
      {x.audience.map(([title, desc], i) => {
        const Icon = AUDIENCE_ICONS[i];

        return (
          <div key={title} className="group relative">
            {/* Glow din spate care apare la hover */}
            <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-orange-500/0 to-red-500/0 opacity-0 blur-2xl transition-all duration-700 group-hover:from-orange-500/20 group-hover:to-red-500/10 group-hover:opacity-100" />

            {/* Iconiță flotantă */}
            <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/70 text-orange-600 shadow-xl shadow-orange-500/10 ring-1 ring-white/60 backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:rotate-12 group-hover:bg-gradient-to-br group-hover:from-orange-500 group-hover:to-red-500 group-hover:text-white group-hover:shadow-orange-500/40">
              <Icon className="h-7 w-7 transition-transform duration-500 group-hover:scale-110" />
              {/* Punct de lumină */}
              <div className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-orange-400 opacity-0 shadow-lg shadow-orange-400 transition-opacity duration-500 group-hover:opacity-100" />
            </div>

            <h3 className="text-base font-semibold tracking-tight text-ink">
              {title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-gray-500">
              {desc}
            </p>

            {/* Linie care crește */}
            <div className="mt-5 h-0.5 w-10 origin-left scale-x-0 rounded-full bg-gradient-to-r from-orange-500 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
          </div>
        );
      })}
    </div>
  </div>
</section>

      {/* 2. SECȚIUNEA  */}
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
<section className="relative overflow-hidden py-24 sm:py-32">
  {/* Fundal subtil */}
  <div className="absolute inset-0 -z-10">
    <div className="absolute left-1/3 top-0 h-[400px] w-[400px] rounded-full bg-orange-500/8 blur-3xl" />
    <div className="absolute right-0 bottom-0 h-[320px] w-[320px] rounded-full bg-red-500/6 blur-3xl" />
  </div>

  <div className="mx-auto max-w-6xl px-4 sm:px-6">
    <div className="max-w-xl">
      <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {t("cardsTitle")}
      </h2>
    </div>

    <div className="mt-16 grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div key={card.title} className="group relative">
            {/* Glow la hover */}
            <div className="absolute -inset-6 -z-10 rounded-3xl bg-gradient-to-br from-orange-500/0 to-red-500/0 opacity-0 blur-2xl transition-all duration-700 group-hover:from-orange-500/15 group-hover:to-red-500/8 group-hover:opacity-100" />

            <div className="relative mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/70 text-orange-600 shadow-lg shadow-orange-500/10 ring-1 ring-white/60 backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-gradient-to-br group-hover:from-orange-500 group-hover:to-red-500 group-hover:text-white group-hover:shadow-orange-500/30">
              <Icon className="h-6 w-6 transition-transform duration-500 group-hover:scale-110" />
            </div>

            <h3 className="text-lg font-semibold tracking-tight text-ink">
              {card.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-gray-500">
              {card.desc}
            </p>

            <div className="mt-5 h-0.5 w-10 origin-left scale-x-0 rounded-full bg-gradient-to-r from-orange-500 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
          </div>
        );
      })}
    </div>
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