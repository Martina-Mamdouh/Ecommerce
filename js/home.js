import { getProducts } from "../js/api.js";
import { getCart, saveCart, updateCartCount } from "../js/cart.js";
import { paginate, renderPagination } from "../js/pagination.js";
import { getCurrentUser} from "../js/auth.js";



const user = getCurrentUser();

if (!user) {
  window.location.href = "../html/index.html";
}

const container = document.getElementById("products");

container.innerHTML = `
<div class="skeleton"></div>
<div class="skeleton"></div>
<div class="skeleton"></div>
<div class="skeleton"></div>
`;

let products = [];
let favorites =
    JSON.parse(localStorage.getItem(`favorites_${user.id}`)) || [];


const showToast = (message) => {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
};

const renderProducts = (list) => {
    const noResults = document.getElementById("noResults");

    if (list.length === 0) {
        container.innerHTML = "";
        noResults.style.display = "block";
        return;
    }

    noResults.style.display = "none";

    const paginated = paginate(list);

    container.innerHTML = paginated
        .map((product) => {
            const fav = favorites.includes(product.id) ? "active" : "";

            return `
      <div class="card" onclick="openDetails(${product.id})">

        <i class="fa-solid fa-heart heart ${fav}"
        onclick="toggleFavorite(event, ${product.id})"></i>

        <img src="${product.image}" alt="${product.title}">
        <h3>${product.title}</h3>
        <p class="price">$${product.price}</p>
        <p>⭐ ${product.rating.rate}</p>

        <div class="card-buttons">
          <button class="btn-add-cart" onclick="event.stopPropagation(); addProductToCart(${product.id})">
            <i class="fa-solid fa-cart-plus"></i> Add To Cart
          </button>

          <a href="../html/product.html?id=${product.id}"
          onclick="event.stopPropagation()"
          class="viewBtn">
          View Details
          </a>

        </div>

      </div>
      `;
        })
        .join("");

    renderPagination(list, applyFilters);
};


window.openDetails = (id) => {
    window.location.href = `../html/product.html?id=${id}`;
};


window.toggleFavorite = (e, id) => {
    e.stopPropagation();

    if (favorites.includes(id)) {
        favorites = favorites.filter((f) => f !== id);
    } else {
        favorites.push(id);
    }

    localStorage.setItem(
        `favorites_${user.id}`,
        JSON.stringify(favorites)
    );

    applyFilters();
};


window.addProductToCart = (id) => {
    const product = products.find((p) => p.id === id);
    const qty = 1;

    let cart = getCart();

    const existing = cart.find(
        (item) => item.id === id && item.status === "Pending"
    );

    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({
            ...product,
            quantity: qty,
            status: "Pending",
        });
    }

    saveCart(cart);
    updateCartCount();
    const totalQty = existing ? existing.quantity : qty;
    showToast(totalQty > 1 ? `Added to cart (${totalQty} in cart)` : "Product added to cart");
};


const loadProducts = async () => {
    products = await getProducts();
    renderProducts(products);
    loadCategories();
};


const loadCategories = () => {
    const catContainer = document.getElementById("categories");
    const categories = [...new Set(products.map((p) => p.category))];

    catContainer.innerHTML =
        `<label><input type="radio" name="category" value="all" checked> All</label>` +
        categories
            .map(
                (cat) => `
      <label>
      <input type="radio" name="category" value="${cat}"> ${cat}
      </label>
    `
            )
            .join("");

    document
        .querySelectorAll("input[name='category']")
        .forEach((el) =>
            el.addEventListener("change", applyFilters)
        );
};


const applyFilters = () => {
    let filtered = [...products];

    const category =
        document.querySelector(
            "input[name='category']:checked"
        )?.value || "all";

    const rating =
        document.querySelector(
            "input[name='rating']:checked"
        )?.value || "all";

    const price = Number(
        document.getElementById("priceFilter").value
    );

    const search = document
        .getElementById("searchHeader")
        .value.toLowerCase();

    const sort = document.getElementById("sortBy").value;

    document.getElementById("priceValue").textContent = price;

    if (category !== "all") {
        filtered = filtered.filter(
            (p) => p.category === category
        );
    }

    if (rating !== "all") {
        filtered = filtered.filter(
            (p) => p.rating.rate >= Number(rating)
        );
    }

    filtered = filtered.filter((p) => p.price <= price);

    if (search) {
        filtered = filtered.filter((p) =>
            p.title.toLowerCase().includes(search)
        );
    }

    if (sort === "priceLow") {
        filtered.sort((a, b) => a.price - b.price);
    }

    if (sort === "priceHigh") {
        filtered.sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
        filtered.sort((a, b) => b.rating.rate - a.rating.rate);
    }

    renderProducts(filtered);
};


const showUsername = () => {
    document.getElementById(
        "username"
    ).innerHTML = `Hi, <a href="../html/profile.html">${user.name}</a>`;
};


document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    window.location.href = "../html/index.html";
});


document
    .getElementById("contactForm")
    .addEventListener("submit", (e) => {
        e.preventDefault();
        showToast("Message sent successfully");
        e.target.reset();
    });


const scrollBtn = document.getElementById("scrollTop");
const scrollThreshold = () => (window.innerWidth <= 640 ? 150 : 300);

window.addEventListener("scroll", () => {
    if (!scrollBtn) return;
    const show = window.scrollY > scrollThreshold();
    scrollBtn.style.display = show ? "flex" : "none";
});

if (scrollBtn) {
    scrollBtn.onclick = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };
}


document
    .getElementById("priceFilter")
    .addEventListener("input", applyFilters);

document
    .getElementById("searchHeader")
    .addEventListener("input", applyFilters);

document
    .getElementById("sortBy")
    .addEventListener("change", applyFilters);

document
    .querySelectorAll("input[name='rating']")
    .forEach((el) =>
        el.addEventListener("change", applyFilters)
    );


loadProducts();
updateCartCount();
showUsername();