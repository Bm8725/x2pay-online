import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { CheckCircle2, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrderConfirmPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ order?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { order: orderNumber } = await searchParams;

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50/30 px-4 py-12">
      <div className="max-w-md text-center animate-in fade-in zoom-in duration-500">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30">
          <CheckCircle2 className="h-12 w-12 text-white" />
        </div>

        <h1 className="mt-8 text-3xl font-extrabold text-gray-900">
          {locale === "ro"
            ? "Comandă înregistrată!"
            : locale === "hu"
              ? "Rendelés rögzítve!"
              : "Order placed!"}
        </h1>

        {orderNumber && (
          <div className="mt-4 inline-block rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 font-mono text-xs font-bold text-emerald-700">
            {orderNumber}
          </div>
        )}

        <p className="mt-4 text-sm leading-relaxed text-gray-600">
          {locale === "ro"
            ? "Am primit comanda ta și ți-am trimis detaliile pe email. Echipa x2pay te va contacta în cel mai scurt timp."
            : locale === "hu"
              ? "Megkaptuk rendelését, és elküldtük a részleteket e-mailben. Az x2pay csapata hamarosan felveszi Önnel a kapcsolatot."
              : "We received your order and sent the details to your email. The x2pay team will reach out to you shortly."}
        </p>

        <Link
          href={`/${locale}`}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-orange-600 px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-orange-700"
        >
          <span>
            {locale === "ro"
              ? "Înapoi la pagina principală"
              : locale === "hu"
                ? "Vissza a főoldalra"
                : "Back to homepage"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
