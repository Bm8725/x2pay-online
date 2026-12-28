"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ArrowLeft } from "lucide-react";
import { getCart, updateQuantity, removeFromCart, type CartItem } from "@/lib/cart";

const TEXTS: Record<
  string,
  {
    back: string;
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    browse: string;
    perUnit: string;
    totalLabel: string;
    checkout: string;
  }
> = {
  ro: {
    back: "Continuă cumpărăturile",
    title: "Coș de cumpărături",
    emptyTitle: "Coșul tău este gol",
    emptyDesc: "Adaugă terminale IoT x2qsmart sau servicii pentru a continua comanda.",
    browse: "Vezi x2qsmart",
    perUnit: "/ buc",
    totalLabel: "Total estimat",
    checkout: "Continuă spre plată",
  },
  en: {
    back: "Continue shopping",
    title: "Shopping Cart",
    emptyTitle: "Your cart is empty",
    emptyDesc: "Add x2qsmart IoT terminals or services to proceed with your order.",
    browse: "Explore x2qsmart",
    perUnit: "/ unit",
    totalLabel: "Estimated total",
    checkout: "Proceed to checkout",
  },
  hu: {
    back: "Vásárlás folytatása",
    title: "Kosár",
    emptyTitle: "A kosarad üres",
    emptyDesc: "Adj hozzá x2qsmart IoT terminálokat vagy szolgáltatásokat a folytatáshoz.",
    browse: "x2qsmart megtekintése",
    perUnit: "/ db",
    totalLabel: "Becsült végösszeg",
    checkout: "Tovább a pénztárhoz",
  },
};

export default function CartPage() {
  const locale = useLocale();
  const t = TEXTS[locale] || TEXTS.en;

  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const sync = () => setItems(getCart());
    sync();

    window.addEventListener("cart-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cart-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!mounted) {
    return <div className="min-h-[60vh]" />;
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const currency = items[0]?.currency || "RON";

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-gray-900">{t.emptyTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-500">{t.emptyDesc}</p>
        <Link
          href={`/${locale}/x2qsmart`}
          className="bg-brand-gradient mt-7 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-md transition active:scale-95"
        >
          <span>{t.browse}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href={`/${locale}/x2qsmart`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 transition hover:text-orange-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{t.back}</span>
      </Link>

      <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">{t.title}</h1>

      <div className="mt-6 divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white shadow-xs">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-14 shrink-0 rounded-xl border border-gray-100 object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-bold text-gray-900 sm:text-base">{item.name}</h2>
                <p className="mt-0.5 text-xs font-medium text-gray-500">
                  {item.price} {item.currency || currency} {t.perUnit}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              {/* Selector cantitate */}
              <div className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50/60 p-1">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-600 transition hover:bg-white hover:shadow-xs"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-xs font-bold text-gray-900">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-600 transition hover:bg-white hover:shadow-xs"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Subtotal linie + Ștergere */}
              <div className="flex items-center gap-3">
                <span className="min-w-[85px] text-right text-sm font-bold text-gray-900">
                  {item.price * item.quantity} {item.currency || currency}
                </span>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="rounded-lg p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sumar și buton spre Checkout */}
      <div className="mt-6 flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="text-xs font-medium text-gray-500">{t.totalLabel}</span>
          <p className="text-2xl font-extrabold text-gray-900">
            {subtotal} {currency}
          </p>
        </div>

        <Link
          href={`/${locale}/checkout`}
          className="bg-brand-gradient inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-md transition active:scale-95"
        >
          <span>{t.checkout}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
