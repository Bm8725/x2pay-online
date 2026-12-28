import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const metaByLocale: Record<string, { title: string; description: string }> = {
    ro: {
      title: "x2qsmart — Terminal IoT & Plăți QR (250 – 450 EUR) | x2pay",
      description:
        "Modul hardware MDB / SSP / PULSE cu Dashboard Cloud inclus (0 EUR/lună). Variante: x2qsmart Payments (250 EUR) și x2qsmart Full cu telemetrie și senzori (450 EUR).",
    },
    hu: {
      title: "x2qsmart — IoT Terminál & QR Fizetés (250 – 450 EUR) | x2pay",
      description:
        "MDB / SSP / PULSE hardver modul Cloud Dashboard-dal (0 EUR/hó). Verziók: x2qsmart Payments (250 EUR) és x2qsmart Full telemetriával (450 EUR).",
    },
    en: {
      title: "x2qsmart — IoT Terminal & QR Payments (250 – 450 EUR) | x2pay",
      description:
        "MDB / SSP / PULSE hardware module with Cloud Dashboard included (0 EUR/mo). Models: x2qsmart Payments (250 EUR) & x2qsmart Full with telemetry (450 EUR).",
    },
  };

  const current = metaByLocale[locale] || metaByLocale.en;
  const domain = "https://x2pay.online";
  const pageUrl = `${domain}/${locale}/x2qsmart`;
  const imageUrl = `${domain}/x2qsmart.jpg`;

  return {
    metadataBase: new URL(domain),
    title: current.title,
    description: current.description,
    openGraph: {
      title: current.title,
      description: current.description,
      url: pageUrl,
      siteName: "x2pay.online",
      type: "website",
      images: [
        {
          url: imageUrl,
          secureUrl: imageUrl,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: "x2qsmart IoT Hardware (250 - 450 EUR)",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: current.title,
      description: current.description,
      images: [imageUrl],
    },
  };
}

export default function X2qsmartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
