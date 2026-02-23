import { getCart, saveCart, updateCartCount } from "../js/cart.js";
import { getCurrentUser } from "../js/auth.js";
import { showModal } from "./modal.js";

const user = getCurrentUser();

const usernameEl = document.getElementById("username");
if (usernameEl && user) {
  usernameEl.innerHTML = `Hi, <a href="../html/profile.html">${user.name}</a>`;
}

const container = document.getElementById("cartItems");
const totalPriceEl = document.getElementById("totalPrice");
const subtotalEl = document.getElementById("subtotalValue");
const shippingEl = document.getElementById("shippingValue");
const emptyCartEl = document.getElementById("emptyCart");
const cartContentEl = document.getElementById("cartContent");
const cartItemCountEl = document.getElementById("cartItemCount");

if (user) localStorage.setItem(`cartViewed_${user.id}`, "true");

const SHIPPING_FREE_THRESHOLD = 50;
const SHIPPING_FEE = 5;

const renderCart = () => {
  let cart = getCart();
  const pendingCart = cart.filter((i) => i.status === "Pending");

  updateCartCount();

  if (pendingCart.length === 0) {
    emptyCartEl.style.display = "block";
    cartContentEl.style.display = "none";
    return;
  }

  emptyCartEl.style.display = "none";
  cartContentEl.style.display = "grid";

  const totalItems = pendingCart.reduce((sum, item) => sum + item.quantity, 0);
  cartItemCountEl.textContent = `${totalItems} ${totalItems === 1 ? "item" : "items"}`;

  container.innerHTML = pendingCart.map((item) => {
    const originalIndex = cart.findIndex((c) => c === item);
    const lineTotal = (item.price * item.quantity).toFixed(2);
    return `
    <div class="cart-item-card">
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.title}">
      </div>
      <div class="cart-item-details">
        <h3>${item.title}</h3>
        <p class="cart-item-price">$${item.price.toFixed(2)}</p>
        <div class="cart-item-actions">
          <div class="qty">
            <button onclick="decreaseQty(${originalIndex})" aria-label="Decrease quantity">
              <i class="fa-solid fa-minus"></i>
            </button>
            <span class="qty-value">${item.quantity}</span>
            <button onclick="increaseQty(${originalIndex})" aria-label="Increase quantity">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
          <button class="remove-item-btn" onclick="removeItem(${originalIndex})">
            <i class="fa-solid fa-trash-can"></i> Remove
          </button>
        </div>
      </div>
      <div class="cart-item-total">
        <span>$${lineTotal}</span>
      </div>
    </div>
    `;
  }).join("");

  const subtotal = pendingCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  shippingEl.textContent = shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`;
  if (shipping === 0 && subtotal > 0) {
    shippingEl.innerHTML = '<span class="free-shipping"><i class="fa-solid fa-check"></i> Free</span>';
  }
  totalPriceEl.textContent = `$${total.toFixed(2)}`;
};

window.increaseQty = (index) => {
  let cart = getCart();
  cart[index].quantity += 1;
  saveCart(cart);
  renderCart();
};

window.decreaseQty = (index) => {
  let cart = getCart();
  if (cart[index].quantity > 1) {
    cart[index].quantity -= 1;
  }
  saveCart(cart);
  renderCart();
};

window.removeItem = (index) => {
  let cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
  updateCartCount();
};

document.getElementById("checkout").addEventListener("click", () => {
  let cart = getCart();
  const pendingCart = cart.filter((i) => i.status === "Pending");
  const subtotal = pendingCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  cart = cart.map((item) =>
    item.status === "Pending"
      ? { ...item, status: "Completed" }
      : item
  );

  saveCart(cart);
  if (user) {
    const orders = Number(localStorage.getItem(`ordersCount_${user.id}`) || 0) + 1;
    localStorage.setItem(`ordersCount_${user.id}`, String(orders));
  }

  showModal(
    "success",
    "Order Placed!",
    `Thank you for your order! Total: $${total.toFixed(2)}. Your items will be shipped soon.`,
    () => {
      renderCart();
      updateCartCount();
    }
  );
});

renderCart();
updateCartCount();
