import { getCurrentUser } from "../js/auth.js";

export const getCart = () => {
  const user = getCurrentUser();
  if (!user) return [];
  return JSON.parse(localStorage.getItem(`cart_${user.id}`)) || [];
};

export const saveCart = (cart) => {
  const user = getCurrentUser();
  if (!user) return;
  localStorage.setItem(`cart_${user.id}`, JSON.stringify(cart));
};

export const updateCartCount = () => {
  const cart = getCart();
  const badge = document.getElementById("cartCount");
  if (!badge) return;

  const pending = cart.filter(i => i.status === "Pending");

  badge.textContent = pending.length;

  if (pending.length === 0) {
    badge.style.display = "none";
  } else {
    badge.style.display = "flex";
  }
};

export const addToCart = (product, qty = 1) => {
  let cart = getCart();

  const existing = cart.find(
    (item) => item.id === product.id && item.status === "Pending"
  );

  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({
      ...product,
      quantity: qty,
      status: "Pending"
    });
  }

  saveCart(cart);
  updateCartCount();
};