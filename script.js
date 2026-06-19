const products = [
  { id: "volante", category: "auto", label: "Automóvil", title: "Tapizado de volante en piel", description: "Piel lisa o perforada, costura a elegir y acabado personalizado.", price: 120, time: "1-2 días", image: "assets/auto.png" },
  { id: "techo", category: "auto", label: "Automóvil", title: "Renovación de techo interior", description: "Retirada del tejido deteriorado y tapizado completo del panel.", price: 180, time: "1-2 días", image: "assets/hero-interior.jpg" },
  { id: "asientos-auto", category: "auto", label: "Automóvil", title: "Pareja de asientos delanteros", description: "Tapizado en tela, polipiel o combinación de materiales a medida.", price: 590, time: "3-5 días", image: "assets/auto.png" },
  { id: "moto-confort", category: "moto", label: "Moto", title: "Asiento de moto confort", description: "Personalización antideslizante con opción de inserto de gel.", price: 150, time: "2-3 días", image: "assets/moto.png" },
  { id: "cojines-nautica", category: "nautica", label: "Náutica", title: "Juego de cojines náuticos", description: "Espuma y tejido impermeable, transpirable y resistente al moho.", price: 320, time: "A medida", image: "assets/nautica.png" },
  { id: "butaca", category: "hogar", label: "Hogar", title: "Retapizado de butaca", description: "Renovación de asiento, respaldo y acabado con tejido a elegir.", price: 280, time: "4-7 días", image: "assets/hogar.png" },
  { id: "toldo", category: "toldos", label: "Toldos", title: "Toldo punto recto", description: "Protección solar para ventana o fachada, confeccionada a medida.", price: 490, time: "A medida", image: "assets/toldos.png" },
  { id: "clasico", category: "clasicos", label: "Clásicos", title: "Restauración de interior clásico", description: "Estudio de materiales, recuperación de piezas y acabado fiel al original.", price: 950, time: "Proyecto", image: "assets/clasicos.png" }
];

const phone = "34610692969";
const grid = document.querySelector("#product-grid");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartSummary = document.querySelector("#cart-summary");
const cartTotal = document.querySelector("#cart-total");
const cartCount = document.querySelector(".cart-count");
const drawer = document.querySelector("#cart-drawer");
const toast = document.querySelector(".toast");
let cart = JSON.parse(localStorage.getItem("jg-cart") || "[]");

const euro = value => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);

function renderProducts(filter = "all") {
  const visible = products.filter(product => filter === "all" || product.category === filter);
  grid.innerHTML = visible.map(product => `
    <article class="product-card" data-product="${product.id}">
      <div class="product-card__image">
        <img src="${product.image}" alt="${product.title}" loading="lazy">
        <span class="product-card__tag">${product.label}</span>
      </div>
      <div class="product-card__body">
        <div class="product-card__meta"><span>Hecho a medida</span><span>${product.time}</span></div>
        <h3>${product.title}</h3>
        <p class="product-card__desc">${product.description}</p>
        <div class="product-card__footer">
          <div class="product-card__price"><small>Desde</small><strong>${euro(product.price)}</strong></div>
          <button class="add-button ${cart.includes(product.id) ? "is-added" : ""}" type="button" data-add="${product.id}" aria-label="Añadir ${product.title} a la selección">${cart.includes(product.id) ? "✓" : "+"}</button>
        </div>
      </div>
    </article>`).join("");
}

function saveCart() {
  localStorage.setItem("jg-cart", JSON.stringify(cart));
  updateCart();
  const activeFilter = document.querySelector(".filter.is-active")?.dataset.filter || "all";
  renderProducts(activeFilter);
}

function updateCart() {
  const selected = cart.map(id => products.find(product => product.id === id)).filter(Boolean);
  cartCount.textContent = selected.length;
  cartEmpty.hidden = selected.length > 0;
  cartSummary.hidden = selected.length === 0;
  cartItems.innerHTML = selected.map(product => `
    <div class="cart-item">
      <img src="${product.image}" alt="">
      <div><strong>${product.title}</strong><small>Desde ${euro(product.price)}</small></div>
      <button class="remove-item" type="button" data-remove="${product.id}" aria-label="Quitar ${product.title}">×</button>
    </div>`).join("");
  cartTotal.textContent = euro(selected.reduce((sum, product) => sum + product.price, 0));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function openCart() {
  document.body.classList.add("cart-open", "is-locked");
  drawer.setAttribute("aria-hidden", "false");
  drawer.querySelector(".close-button").focus();
}

function closeCart() {
  document.body.classList.remove("cart-open", "is-locked");
  drawer.setAttribute("aria-hidden", "true");
}

function openWhatsApp(message) {
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
}

grid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = button.dataset.add;
  if (!cart.includes(id)) {
    cart.push(id);
    saveCart();
    showToast("Añadido a tu solicitud");
  } else {
    openCart();
  }
});

document.querySelector(".filters").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  document.querySelectorAll(".filter").forEach(filter => filter.classList.toggle("is-active", filter === button));
  renderProducts(button.dataset.filter);
});

document.querySelectorAll("[data-category-link]").forEach(link => link.addEventListener("click", () => {
  const target = document.querySelector(`[data-filter="${link.dataset.categoryLink}"]`);
  document.querySelectorAll(".filter").forEach(filter => filter.classList.toggle("is-active", filter === target));
  renderProducts(link.dataset.categoryLink);
}));

document.addEventListener("click", event => {
  if (event.target.closest("[data-open-cart]")) openCart();
  if (event.target.closest("[data-close-cart]")) closeCart();
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    cart = cart.filter(id => id !== remove.dataset.remove);
    saveCart();
  }
});

document.querySelector("#clear-cart").addEventListener("click", () => {
  cart = [];
  saveCart();
});

document.querySelector("#send-cart").addEventListener("click", () => {
  const selected = cart.map(id => products.find(product => product.id === id)).filter(Boolean);
  const lines = selected.map(product => `• ${product.title} (desde ${euro(product.price)})`).join("\n");
  openWhatsApp(`Hola Javier, me gustaría solicitar una valoración para:\n\n${lines}\n\nTotal orientativo desde ${euro(selected.reduce((sum, product) => sum + product.price, 0))}. ¿Podemos confirmar materiales, medidas y disponibilidad?`);
});

document.querySelector("#quote-form").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  openWhatsApp(`Hola Javier, soy ${data.get("name")} y mi teléfono es ${data.get("phone")}.\n\nNecesito información sobre: ${data.get("service")}.\n${data.get("message") || "Quiero recibir una valoración."}`);
});

document.querySelector("[data-whatsapp]").addEventListener("click", () => openWhatsApp("Hola Javier, me gustaría pedir presupuesto para un trabajo de tapicería."));

const menuButton = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuButton.addEventListener("click", () => {
  const open = mainNav.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(open));
});
mainNav.addEventListener("click", () => { mainNav.classList.remove("is-open"); menuButton.setAttribute("aria-expanded", "false"); });

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});

const header = document.querySelector(".site-header");
window.addEventListener("scroll", () => header.classList.toggle("is-sticky", window.scrollY > 90), { passive: true });

const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add("is-visible");
    revealObserver.unobserve(entry.target);
  }
}), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

document.querySelector("#year").textContent = new Date().getFullYear();
renderProducts();
updateCart();
