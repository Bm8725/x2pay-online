export interface CartItem {
  id: string;
  name: string;
  price: number;
  currency?: string;
  quantity: number;
  image?: string;
}

const CART_KEY = "x2pay_cart";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
}

export function addToCart(product: Omit<CartItem, "quantity">, qty = 1) {
  const items = getCart();
  const existing = items.find((i) => i.id === product.id);

  if (existing) {
    existing.quantity += qty;
  } else {
    items.push({ ...product, quantity: qty });
  }

  saveCart(items);
}

export function updateQuantity(id: string, quantity: number) {
  if (quantity <= 0) {
    removeFromCart(id);
    return;
  }
  const items = getCart().map((i) => (i.id === id ? { ...i, quantity } : i));
  saveCart(items);
}

export function removeFromCart(id: string) {
  const items = getCart().filter((i) => i.id !== id);
  saveCart(items);
}

export function clearCart() {
  saveCart([]);
}
