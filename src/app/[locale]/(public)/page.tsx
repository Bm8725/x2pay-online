import { use } from "react";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";

function Flag({ code }: { code: string }) {
  const common = {
    width: 24,
    height: 16,
    style: { borderRadius: 3, display: "block" },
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

  // en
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
    <main
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        textAlign: "center",
        background:
          "radial-gradient(60% 50% at 50% 45%, rgba(255,90,40,0.18), transparent 70%), #121316",
        color: "#f3f1ee",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <style>{`
        .lang summary { list-style: none; }
        .lang summary::-webkit-details-marker { display: none; }
        .lang a:hover { background: rgba(255,122,26,0.15); }
        .lang[open] .chev { transform: rotate(180deg); }
      `}</style>

      {/* dropdown limbă */}
      <details
        className="lang"
        style={{ position: "absolute", top: 20, right: 20, textAlign: "left" }}
      >
        <summary
          aria-label="Language"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 14px",
            borderRadius: 999,
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 600,
            color: "#ffb25a",
            border: "1px solid rgba(255,138,61,0.35)",
            background: "rgba(255,122,26,0.07)",
          }}
        >
          <Flag code={current.code} />
          {current.label}
          <svg
            className="chev"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            style={{ transition: "transform .2s" }}
            aria-hidden="true"
          >
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>

        <div
          style={{
            position: "absolute",
            right: 0,
            marginTop: 8,
            minWidth: 160,
            padding: 6,
            borderRadius: 14,
            border: "1px solid rgba(255,138,61,0.35)",
            background: "#1a1b20",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
          }}
        >
          {languages.map((l) => (
            <a
              key={l.code}
              href={`/${l.code}`}
              hrefLang={l.code}
              aria-current={l.code === locale ? "true" : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 10,
                fontSize: 14,
                textDecoration: "none",
                color: l.code === locale ? "#ffb25a" : "#f3f1ee",
                fontWeight: l.code === locale ? 700 : 400,
              }}
            >
              <Flag code={l.code} />
              {l.label}
            </a>
          ))}
        </div>
      </details>

      <div>
        <h1 style={{ fontSize: "6rem", margin: 0, fontWeight: 700 }}>
          <span
            style={{
              background: "linear-gradient(135deg, #ffb25a, #ff7a1a, #ff4a2e)",
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            x2
          </span>
          <span style={{ color: "#3a3c42" }}>pay.online</span>
        </h1>
        <p style={{ fontSize: "1.5rem", marginTop: 16 }}>{t("title")}</p>
        <p style={{ color: "#a7a9b0" }}>{t("text")}</p>
      </div>
    </main>
  );
}