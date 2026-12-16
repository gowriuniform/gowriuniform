export type CartItem = {
  productId: string;
  name: string;
  price: number; // INR
  size?: string;
  qty: number;
  childId?: string;
};

const KEY = "gowri-cart";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
}

export function addToCart(item: Omit<CartItem, "qty"> & { qty?: number }) {
  const cart = getCart();
  const existing = cart.find(
    (i) => i.productId === item.productId && i.size === item.size && i.childId === item.childId
  );
  if (existing) {
    existing.qty += item.qty || 1;
  } else {
    cart.push({ ...item, qty: item.qty || 1 });
  }
  saveCart(cart);
}

export function updateQty(index: number, qty: number) {
  const cart = getCart();
  if (qty <= 0) cart.splice(index, 1);
  else cart[index].qty = qty;
  saveCart(cart);
}

export function clearCart() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("cart-updated"));
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}
