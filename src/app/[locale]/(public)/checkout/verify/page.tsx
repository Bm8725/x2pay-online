"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useLocale } from "next-intl";
import { MailCheck, ArrowRight } from "lucide-react";

export default function OrderConfirmPage() {
  const locale = useLocale();
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order");
  const email = searchParams.get("email");

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50/30 px-4 py-12">
      <div className="max-w-md text-center animate-in fade-in zoom-in duration-500">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg shadow-orange-500/30">
          <MailCheck className="h-12 w-12 text-white" />
        </div>

        <h1 className="mt-8 text-3xl font-extrabold text-gray-900">
          {locale === "ro"
            ? "Verifică-ți email-ul"
            : locale === "hu"
              ? "Ellenőrizze e-mailjeit"
              : "Check your email"}
        </h1>

        {orderNumber && (
          <div className="mt-4 inline-block rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 font-mono text-xs font-bold text-orange-700">
            {orderNumber}
          </div>
        )}

        <p className="mt-4 text-sm leading-relaxed text-gray-600">
          {locale === "ro"
            ? `Am trimis un email de confirmare la ${email || "adresa ta"}. Dă click pe butonul din email pentru a valida comanda.`
            : locale === "hu"
              ? `Megerősítő e-mailt küldtünk a(z) ${email || "megadott"} címre. Kattintson az e-mailben található gombra a rendelés jóváhagyásához.`
              : `We sent a confirmation email to ${email || "your address"}. Click the button inside to validate your order.`}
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
