import { getProducts } from "../js/api.js";
import { addToCart, updateCartCount } from "../js/cart.js";
import { getCurrentUser } from "../js/auth.js";

const container = document.getElementById("productDetails");
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

const getViewsKey = () => {
  const user = getCurrentUser();
  return user ? `views_${user.id}_${id}` : `views_${id}`;
};

const loadProduct = async () => {
  const products = await getProducts();
  const product = products.find(p => p.id == id);
  if (!product) {
    container.innerHTML = "<p class='no-results'>Product not found.</p>";
    return;
  }

  const viewsKey = getViewsKey();
  let views = parseInt(localStorage.getItem(viewsKey) || "0", 10) + 1;
  localStorage.setItem(viewsKey, String(views));

  container.innerHTML = `
    <nav class="product-breadcrumb" aria-label="Breadcrumb">
      <a href="../html/home.html">Home</a>
      <span class="breadcrumb-sep">/</span>
      <a href="../html/home.html">${product.category}</a>
      <span class="breadcrumb-sep">/</span>
      <span class="breadcrumb-current">${product.title.length > 40 ? product.title.slice(0, 40) + "…" : product.title}</span>
    </nav>
    <div class="product-detail-card">
      <div class="product-detail-image-wrap">
        <img src="${product.image}" alt="${product.title}" class="product-detail-image" loading="eager" />
      </div>
      <div class="product-detail-info">
        <span class="product-detail-category">${product.category}</span>
        <h1 class="product-detail-title">${product.title}</h1>
        <div class="product-detail-meta">
          <span class="product-detail-rating"><i class="fa-solid fa-star"></i> ${product.rating.rate} (${product.rating.count} reviews)</span>
          <span class="product-detail-views"><i class="fa-solid fa-eye"></i> ${views} views</span>
        </div>
        <p class="product-detail-desc">${product.description}</p>
        <div class="product-detail-price-wrap">
          <span class="product-detail-price">$${product.price.toFixed(2)}</span>
        </div>
        <div class="product-detail-actions">
          <div class="product-detail-qty">
            <label for="productQty">Quantity</label>
            <input type="number" id="productQty" min="1" value="1" aria-label="Quantity" />
          </div>
          <button type="button" id="addBtn" class="product-detail-add-btn">
            <i class="fa-solid fa-cart-plus"></i> Add to Cart
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("addBtn").onclick = () => {
    const qty = Math.max(1, parseInt(document.getElementById("productQty").value, 10) || 1);
    addToCart(product, qty);
    updateCartCount();
  };
};

const user = getCurrentUser();
const usernameEl = document.getElementById("username");
if (usernameEl && user) {
  usernameEl.innerHTML = `Hi, <a href="../html/profile.html">${user.name}</a>`;
}

loadProduct();
updateCartCount();