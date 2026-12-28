"use client";

import { useState } from "react";
import { ShoppingBag, Check, Plus, Minus } from "lucide-react";
import { addToCart } from "@/lib/cart";

interface AddToCartButtonProps {
  locale: string;
  product: {
    id: string;
    name: string;
    price: number;
    currency: string;
    image?: string;
  };
  showQuantity?: boolean;
}

const LABELS: Record<string, { add: string; added: string }> = {
  ro: { add: "Adaugă în coș", added: "Adăugat în coș" },
  en: { add: "Add to cart", added: "Added to cart" },
  hu: { add: "Kosárba teszem", added: "Kosárba téve" },
};

export function AddToCartButton({
  locale,
  product,
  showQuantity = true,
}: AddToCartButtonProps) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const t = LABELS[locale] || LABELS.en;

  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-3">
      {showQuantity && (
        <div className="inline-flex items-center rounded-full border border-orange-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 transition hover:bg-orange-50 hover:text-orange-600"
            aria-label="Decrease quantity"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-8 text-center text-sm font-bold text-gray-900">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => q + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 transition hover:bg-orange-50 hover:text-orange-600"
            aria-label="Increase quantity"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleAdd}
        className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white shadow-md transition active:scale-95 ${
          added
            ? "bg-emerald-600 hover:bg-emerald-700"
            : "bg-orange-600 hover:bg-orange-700"
        }`}
      >
        {added ? (
          <>
            <Check className="h-4 w-4" />
            <span>{t.added}</span>
          </>
        ) : (
          <>
            <ShoppingBag className="h-4 w-4" />
            <span>{t.add}</span>
          </>
        )}
      </button>
    </div>
  );
}
