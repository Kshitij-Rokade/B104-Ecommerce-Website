const $ = (selector) => document.querySelector(selector);
const productGrid = $("#product-grid");
const cart = JSON.parse(localStorage.getItem("jinmart-cart") || "[]");
let activeCategory = "All";
let searchTerm = "";

const money = (amount) => new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);

function renderProducts() {
  const filtered = PRODUCTS.filter(product =>
    (activeCategory === "All" || product.category === activeCategory) &&
    `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(searchTerm)
  );
  $("#product-total").textContent = `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
  productGrid.innerHTML = filtered.length ? filtered.map(product => `
    <article class="product-card">
      <div class="product-visual" style="background:${product.color}">
        <span class="product-tag">${product.tag}</span><span class="product-emoji" aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <div class="product-bottom"><span class="product-price">${money(product.price)}</span>
          <button class="add-button" data-add="${product.id}" aria-label="Add ${product.name} to cart">+</button>
        </div>
      </div>
    </article>`).join("") : `<div class="empty-state">No products found. Try another search or category.</div>`;
}

function saveCart() {
  localStorage.setItem("jinmart-cart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  const item = cart.find(entry => entry.id === id);
  if (item) item.quantity += 1;
  else cart.push({id, quantity:1});
  saveCart();
  showToast("Added to your cart");
}

function changeQuantity(id, change) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart.splice(cart.indexOf(item), 1);
  saveCart();
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => {
    const product = PRODUCTS.find(product => product.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  $("#cart-count").textContent = count;
  $("#drawer-count").textContent = `(${count})`;
  $("#cart-subtotal").textContent = money(total);
  $("#cart-items").innerHTML = cart.length ? cart.map(item => {
    const product = PRODUCTS.find(product => product.id === item.id);
    if (!product) return "";
    return `<div class="cart-row">
      <div class="cart-thumb" style="background:${product.color}">${product.emoji}</div>
      <div><h4>${product.name}</h4><small>${money(product.price)} each</small>
        <div class="quantity-controls">
          <button data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">+</button>
        </div>
      </div><strong>${money(product.price * item.quantity)}</strong>
    </div>`;
  }).join("") : `<div class="cart-empty">Your cart is waiting for something meaningful.<br><br>Explore the collection to get started.</div>`;
}

function toggleCart(open) {
  $("#cart-drawer").classList.toggle("open", open);
  $("#overlay").classList.toggle("open", open);
  $("#cart-drawer").setAttribute("aria-hidden", String(!open));
  document.body.style.overflow = open ? "hidden" : "";
}

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

$("#filter-pills").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-pill").forEach(pill => pill.classList.toggle("active", pill === button));
  renderProducts();
});
$(".category-grid").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-pill").forEach(pill => pill.classList.toggle("active", pill.dataset.category === activeCategory));
  renderProducts();
  $("#shop").scrollIntoView({behavior:"smooth"});
});
$("#search-input").addEventListener("input", event => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderProducts();
});
productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});
$("#cart-items").addEventListener("click", event => {
  const button = event.target.closest("[data-quantity]");
  if (button) changeQuantity(Number(button.dataset.quantity), Number(button.dataset.change));
});
$("#cart-toggle").addEventListener("click", () => toggleCart(true));
$("#cart-close").addEventListener("click", () => toggleCart(false));
$("#overlay").addEventListener("click", () => toggleCart(false));
$("#checkout-button").addEventListener("click", () => {
  if (!cart.length) return showToast("Your cart is empty");
  alert("This is a frontend demo. Connect a backend and payment gateway to accept real orders.");
});
$("#menu-toggle").addEventListener("click", () => $(".desktop-nav").classList.toggle("open"));
document.querySelectorAll(".desktop-nav a").forEach(link => link.addEventListener("click", () => $(".desktop-nav").classList.remove("open")));

renderProducts();
renderCart();