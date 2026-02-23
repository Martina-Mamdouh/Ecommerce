import { getProducts } from "../js/api.js";
import { addToCart, updateCartCount } from "../js/cart.js";
import { getCurrentUser } from "../js/auth.js";

const user = getCurrentUser();
if (!user) {
  window.location.href = "../html/index.html";
  throw new Error("redirect");
}


const initProfilePage = () => {
  const profileName = document.getElementById("profileName");
  const profileEmail = document.getElementById("profileEmail");
  const avatarInitial = document.getElementById("avatarInitial");
  if (profileName) profileName.textContent = user.name;
  if (profileEmail) profileEmail.textContent = user.email;
  if (avatarInitial) avatarInitial.textContent = user.name.charAt(0).toUpperCase();

  const ordersCountEl = document.getElementById("ordersCount");
  if (ordersCountEl) {
    const ordersCount = localStorage.getItem(`ordersCount_${user.id}`) || 0;
    ordersCountEl.textContent = ordersCount;
  }
};


const showUsername = () => {
  if (!user) return;
  const usernameEl = document.getElementById("username");
  if (usernameEl) {
    usernameEl.innerHTML = `Hi, <a href="../html/profile.html">${user.name}</a>`;
  }
};

const logoutBtn = document.getElementById("logout");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    window.location.href = "../html/index.html";
  });
}

initProfilePage();
showUsername();
updateCartCount();

const container = document.getElementById("favorites");
const noFavoritesEl = document.getElementById("noFavorites");
let favProductsList = [];

const toggleFavorite = (event, productId) => {
  event.stopPropagation();
  let favs = JSON.parse(localStorage.getItem(`favorites_${user.id}`)) || [];
  if (favs.includes(productId)) {
    favs = favs.filter(id => id !== productId);
  }
  localStorage.setItem(`favorites_${user.id}`, JSON.stringify(favs));
  loadFavorites();
};

const loadFavorites = async () => {
  const favs = JSON.parse(localStorage.getItem(`favorites_${user.id}`)) || [];
  document.getElementById("favoritesCount").textContent = favs.length;
  const products = await getProducts();
  favProductsList = products.filter(p => favs.includes(p.id));

  if (favProductsList.length === 0) {
    container.innerHTML = "";
    noFavoritesEl.style.display = "block";
    return;
  }

  noFavoritesEl.style.display = "none";
  container.innerHTML = favProductsList.map(p => {
    const favClass = favs.includes(p.id) ? "active" : "";
    return `
    <div class="card" onclick="window.location.href='../html/product.html?id=${p.id}'">
      <i class="fa-solid fa-heart heart ${favClass}" onclick="toggleFavorite(event, ${p.id})"></i>
      <img src="${p.image}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p class="price">$${p.price}</p>
      <p>⭐ ${p.rating.rate}</p>
      <div class="card-buttons">
        <button onclick="event.stopPropagation(); addToCartFromProfile(${p.id})">Add To Cart</button>
        <a href="../html/product.html?id=${p.id}" onclick="event.stopPropagation()" class="viewBtn">View Details</a>
      </div>
    </div>
    `;
  }).join("");
};

window.toggleFavorite = toggleFavorite;
window.addToCartFromProfile = (productId) => {
  const product = favProductsList.find(p => p.id === Number(productId));
  if (product) {
    addToCart(product);
    const toast = document.getElementById("toast");
    if (toast) {
      toast.textContent = "Product added to cart";
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2000);
    }
  }
  updateCartCount();
};

loadFavorites();