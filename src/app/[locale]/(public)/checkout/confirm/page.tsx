import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CheckCircle2, XCircle, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VerifyOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { locale } = await params;
  const { token } = await searchParams;

  const order = token
    ? await prisma.hardwareOrder.findUnique({ where: { confirmToken: token } })
    : null;

  if (!order) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50/30 px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600">
            <XCircle className="h-10 w-10" />
          </div>
          <h1 className="mt-6 text-2xl font-bold text-gray-900">
            {locale === "ro"
              ? "Link invalid sau expirat"
              : locale === "hu"
                ? "Érvénytelen vagy lejárt hivatkozás"
                : "Invalid or expired link"}
          </h1>
          <Link
            href={`/${locale}`}
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-600 hover:underline"
          >
            {locale === "ro" ? "Înapoi acasă" : "Back home"}
          </Link>
        </div>
      </div>
    );
  }

  if (!order.emailConfirmedAt) {
    await prisma.hardwareOrder.update({
      where: { id: order.id },
      data: {
        emailConfirmedAt: new Date(),
        status:
          order.paymentMethod === "BANK_TRANSFER" || order.paymentMethod === "CASH_ON_DELIVERY"
            ? "PROCESSING"
            : order.status,
      },
    });
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50/30 px-4 py-12">
      <div className="max-w-md text-center animate-in fade-in zoom-in duration-500">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30">
          <CheckCircle2 className="h-12 w-12 text-white" />
        </div>

        <h1 className="mt-8 text-3xl font-extrabold text-gray-900">
          {locale === "ro"
            ? "Comandă confirmată!"
            : locale === "hu"
              ? "Rendelés megerősítve!"
              : "Order confirmed!"}
        </h1>

        <div className="mt-4 inline-block rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 font-mono text-xs font-bold text-emerald-700">
          {order.orderNumber}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-gray-600">
          {locale === "ro"
            ? "Adresa ta de email a fost validată. Echipa x2pay a preluat comanda și te va contacta pentru livrare."
            : locale === "hu"
              ? "E-mail címét sikeresen megerősítette. Az x2pay csapata megkezdte a rendelés feldolgozását."
              : "Your email has been verified. The x2pay team has received your order and will contact you regarding delivery."}
        </p>

        <Link
          href={`/${locale}`}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-orange-600 px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-orange-700"
        >
          <span>
            {locale === "ro"
              ? "Continuă spre site"
              : locale === "hu"
                ? "Tovább a főoldalra"
                : "Continue to site"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
