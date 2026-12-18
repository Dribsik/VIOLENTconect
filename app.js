/* =========================================================
   VIOLENT_SHOP — COMPLETE APP.JS
   Catalog / Cart / Favorites / Account / Checkout
   Formspree / Reviews / AI Stylist
========================================================= */

"use strict";

/* =========================
   CONFIGURATION
========================= */

const CONFIG = {
    formspree: "https://formspree.io/f/mwlbnqkv",
    freeShippingFrom: 2500,
    novaPostPrice: 80,
    courierPrice: 120,
    storagePrefix: "violent_shop_"
};

const STORAGE = {
    cart: CONFIG.storagePrefix + "cart_v1",
    favorites: CONFIG.storagePrefix + "favorites_v1",
    users: CONFIG.storagePrefix + "users_v1",
    session: CONFIG.storagePrefix + "session_v1",
    orders: CONFIG.storagePrefix + "orders_v1",
    reviews: CONFIG.storagePrefix + "reviews_v1"
};

/* =========================
   PRODUCT CATALOG
========================= */

const products = [
    { id: 1, name: "Nike Air Max 270", brand: "Nike", category: "Взуття", price: 4599, oldPrice: 5299, badge: "ХІТ", image: "nike_air_max_270.png", description: "Повсякденні кросівки" },
    { id: 2, name: "Adidas Ultraboost", brand: "adidas", category: "Взуття", price: 4999, oldPrice: 0, badge: "NEW", image: "adidas_ultraboost.png", description: "Комфорт для бігу" },
    { id: 3, name: "Salomon XT-6", brand: "Salomon", category: "Outdoor", price: 6499, oldPrice: 0, badge: "OUTDOOR", image: "salomon_xt_6.png", description: "Для міста та маршрутів" },
    { id: 4, name: "Nike Tech Fleece", brand: "Nike", category: "Одяг", price: 3899, oldPrice: 4299, badge: "SALE", image: "nike_tech_fleece.png", description: "Спортивний комплект" },
    { id: 5, name: "Adidas Originals Hoodie", brand: "adidas", category: "Одяг", price: 2199, oldPrice: 0, badge: "", image: "adidas_originals_hoodie.png", description: "Худі для міста" },
    { id: 6, name: "Puma RS-X", brand: "Puma", category: "Взуття", price: 3299, oldPrice: 3799, badge: "SALE", image: "puma_rs_x.png", description: "Міський стиль" },
    { id: 7, name: "The North Face Jacket", brand: "The North Face", category: "Outdoor", price: 5799, oldPrice: 0, badge: "OUTDOOR", image: "the_north_face_jacket.png", description: "Куртка для активного відпочинку" },
    { id: 8, name: "Nike Sportswear T-Shirt", brand: "Nike", category: "Одяг", price: 1199, oldPrice: 1499, badge: "", image: "nike_sportswear_t_shirt.png", description: "Футболка" },
    { id: 9, name: "New Balance 9060", brand: "New Balance", category: "Взуття", price: 5399, oldPrice: 0, badge: "NEW", image: "new_balance_9060.png", description: "Кросівки для міста" },
    { id: 10, name: "Nike Heritage Backpack", brand: "Nike", category: "Аксесуари", price: 1499, oldPrice: 0, badge: "", image: "nike_heritage_backpack.png", description: "Міський рюкзак" },
    { id: 11, name: "Puma Cap", brand: "Puma", category: "Аксесуари", price: 799, oldPrice: 999, badge: "SALE", image: "puma_cap.png", description: "Кепка" },
    { id: 12, name: "Columbia Outdoor Shoes", brand: "Columbia", category: "Outdoor", price: 4199, oldPrice: 0, badge: "", image: "columbia_outdoor_shoes.png", description: "Взуття для активного відпочинку" }
];

/* =========================
   BASIC HELPERS
========================= */

const $ = id => document.getElementById(id);

const money = value =>
    new Intl.NumberFormat("uk-UA").format(Number(value) || 0) + " ₴";

const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

function loadStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        notify("Не вдалося зберегти дані браузера.");
    }
}

function notify(message) {
    const toast = $("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2600);
}

function randomId() {
    return "VS-" + Date.now().toString(36).toUpperCase() +
        Math.random().toString(36).slice(2, 6).toUpperCase();
}

function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* =========================
   APPLICATION STATE
========================= */

let cart = new Map(
    loadStorage(STORAGE.cart, []).map(item => [
        Number(item.id),
        Number(item.quantity)
    ])
);

let favorites = new Set(
    loadStorage(STORAGE.favorites, []).map(Number)
);

let users = loadStorage(STORAGE.users, []);
let orders = loadStorage(STORAGE.orders, []);
let reviews = loadStorage(STORAGE.reviews, []);

let currentUserEmail = loadStorage(STORAGE.session, null);

let activeCategory = "Все";
let activeBrand = "Усі бренди";
let searchQuery = "";
let activeSort = "featured";
let selectedDelivery = "nova";
let selectedPayment = "cod";

/* =========================
   STORAGE
========================= */

function saveCart() {
    saveStorage(STORAGE.cart, [...cart].map(([id, quantity]) => ({ id, quantity })));
}

function saveFavorites() {
    saveStorage(STORAGE.favorites, [...favorites]);
}

function saveUsers() {
    saveStorage(STORAGE.users, users);
}

function saveOrders() {
    saveStorage(STORAGE.orders, orders);
}

function saveReviews() {
    saveStorage(STORAGE.reviews, reviews);
}

function getCurrentUser() {
    if (!currentUserEmail) return null;
    return users.find(user => user.email === currentUserEmail) || null;
}

/* =========================
   CATALOG
========================= */

function renderBrands() {
    const container = $("brandTabs");
    if (!container) return;

    const brands = [...new Set(products.map(p => p.brand))];

    container.innerHTML = `
        <button class="brand-tab all ${activeBrand === "Усі бренди" ? "active" : ""}"
            data-brand="Усі бренди" type="button">
            <span class="bt-name">Усі бренди</span>
            <span class="bt-count">${products.length} ТОВАРІВ</span>
        </button>
        ${brands.map(brand => {
            const count = products.filter(p => p.brand === brand).length;
            return `
                <button class="brand-tab ${activeBrand === brand ? "active" : ""}"
                    data-brand="${escapeHTML(brand)}" type="button">
                    <span class="bt-name">${escapeHTML(brand)}</span>
                    <span class="bt-count">${count} ТОВАРІВ</span>
                </button>
            `;
        }).join("")}
    `;
}

function getFilteredProducts() {
    let result = [...products];

    if (activeCategory !== "Все") {
        result = result.filter(p => p.category === activeCategory);
    }

    if (activeBrand !== "Усі бренди") {
        result = result.filter(p => p.brand === activeBrand);
    }

    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        result = result.filter(p =>
            `${p.name} ${p.brand} ${p.category} ${p.description}`
                .toLowerCase()
                .includes(query)
        );
    }

    if (activeSort === "price-asc") result.sort((a, b) => a.price - b.price);
    if (activeSort === "price-desc") result.sort((a, b) => b.price - a.price);

    return result;
}

function renderProducts() {
    const grid = $("productGrid");
    if (!grid) return;

    const list = getFilteredProducts();

    grid.innerHTML = list.map(product => {
        const saved = favorites.has(product.id);
        return `
            <article class="product-card">
                <div class="product-visual">
                    <span class="photo-hint">${product.image ? "" : "ДОДАЙ ФОТО ТОВАРУ"}</span>
                    ${product.image ? `
                        <img src="${escapeHTML(product.image)}"
                            alt="${escapeHTML(product.name)}"
                            loading="lazy"
                            onerror="this.style.display='none'">
                    ` : ""}
                    ${product.badge ? `
                        <span class="product-badge ${product.badge === "SALE" ? "sale" : ""}">
                            ${escapeHTML(product.badge)}
                        </span>
                    ` : ""}
                    <button class="favorite-button ${saved ? "saved" : ""}"
                        data-favorite="${product.id}"
                        type="button"
                        aria-label="Додати в обране">
                        ${saved ? "♥" : "♡"}
                    </button>
                </div>

                <div class="product-info">
                    <div class="product-meta">
                        <span>${escapeHTML(product.brand)}</span>
                        <span>${escapeHTML(product.category)}</span>
                    </div>
                    <h3 class="product-name">${escapeHTML(product.name)}</h3>
                    <div class="product-colors">${escapeHTML(product.description)}</div>
                    <div class="product-bottom">
                        <div class="price-group">
                            <span class="price">${money(product.price)}</span>
                            ${product.oldPrice ? `<span class="old-price">${money(product.oldPrice)}</span>` : ""}
                        </div>
                        <button class="add-button" data-add="${product.id}" type="button">+ У кошик</button>
                    </div>
                </div>
            </article>
        `;
    }).join("");

    if ($("resultCount")) $("resultCount").textContent = `Знайдено: ${list.length}`;
    if ($("emptyResults")) $("emptyResults").hidden = list.length !== 0;
    if ($("statProducts")) $("statProducts").textContent = products.length;
    if ($("statBrands")) $("statBrands").textContent = new Set(products.map(p => p.brand)).size;

    renderBrands();
    updateFavoriteCount();
}

function resetFilters() {
    activeCategory = "Все";
    activeBrand = "Усі бренди";
    searchQuery = "";

    if ($("searchInput")) $("searchInput").value = "";
    if ($("sortSelect")) $("sortSelect").value = "featured";

    document.querySelectorAll("[data-category]").forEach(button => {
        button.classList.toggle("active", button.dataset.category === "Все");
    });

    renderProducts();
}

/* =========================
   CART
========================= */

function getCartItems() {
    return [...cart.entries()]
        .map(([id, quantity]) => {
            const product = products.find(p => p.id === id);
            if (!product || quantity <= 0) return null;
            return { ...product, quantity };
        })
        .filter(Boolean);
}

function getCartSubtotal() {
    return getCartItems().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getCartCount() {
    return [...cart.values()].reduce((sum, q) => sum + q, 0);
}

function addToCart(id) {
    id = Number(id);
    if (!products.some(p => p.id === id)) return;
    cart.set(id, (cart.get(id) || 0) + 1);
    saveCart();
    renderCart();
    notify("Товар додано до кошика");
}

function changeQuantity(id, amount) {
    id = Number(id);
    const next = (cart.get(id) || 0) + amount;
    if (next <= 0) cart.delete(id);
    else cart.set(id, next);
    saveCart();
    renderCart();
}

function removeFromCart(id) {
    cart.delete(Number(id));
    saveCart();
    renderCart();
}

function renderCart() {
    const container = $("cartItems");
    if (!container) return;

    const items = getCartItems();
    const subtotal = getCartSubtotal();

    container.innerHTML = items.length
        ? items.map(item => `
            <div class="cart-item">
                <div class="cart-thumb">
                    ${item.image ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">` : "VIOLENT SHOP"}
                </div>
                <div>
                    <div class="cart-item-brand">${escapeHTML(item.brand)}</div>
                    <div class="cart-item-name">${escapeHTML(item.name)}</div>
                    <div class="cart-item-price">${money(item.price * item.quantity)}</div>
                    <div class="quantity-controls">
                        <button data-quantity="${item.id}" data-change="-1" type="button">−</button>
                        <span>${item.quantity}</span>
                        <button data-quantity="${item.id}" data-change="1" type="button">+</button>
                    </div>
                </div>
                <button class="remove-item" data-remove="${item.id}" type="button" aria-label="Видалити">×</button>
            </div>
        `).join("")
        : `<div class="cart-empty">Твій кошик поки порожній.<br>Саме час знайти щось цікаве!</div>`;

    if ($("cartTotal")) $("cartTotal").textContent = money(subtotal);
    if ($("cartCount")) $("cartCount").textContent = getCartCount();

    if ($("freeShip")) {
        const remaining = Math.max(0, CONFIG.freeShippingFrom - subtotal);
        const percent = Math.min(100, (subtotal / CONFIG.freeShippingFrom) * 100);
        $("freeShip").innerHTML = remaining > 0
            ? `Додай ще ${money(remaining)} для безкоштовної доставки<div class="bar"><i style="width:${percent}%"></i></div>`
            : `Вітаємо! Ти отримуєш безкоштовну доставку ✳<div class="bar"><i style="width:100%"></i></div>`;
    }

    updateFavoriteCount();
}

function openCart() {
    $("cartDrawer")?.classList.add("open");
    $("drawerBackdrop")?.classList.add("open");
    $("cartDrawer")?.setAttribute("aria-hidden", "false");
}

function closeCart() {
    $("cartDrawer")?.classList.remove("open");
    $("drawerBackdrop")?.classList.remove("open");
    $("cartDrawer")?.setAttribute("aria-hidden", "true");
}

/* =========================
   FAVORITES
========================= */

function toggleFavorite(id) {
    id = Number(id);
    if (favorites.has(id)) {
        favorites.delete(id);
        notify("Видалено з обраного");
    } else {
        favorites.add(id);
        notify("Додано до обраного");
    }
    saveFavorites();
    renderProducts();
    renderCabinetFavorites();
}

function updateFavoriteCount() {
    if ($("favCount")) $("favCount").textContent = favorites.size;
}

function renderCabinetFavorites() {
    const container = $("cab-favs");
    if (!container) return;

    const items = products.filter(p => favorites.has(p.id));
    container.innerHTML = items.length
        ? items.map(item => `
            <div class="cab-fav-item">
                <div>
                    <strong>${escapeHTML(item.name)}</strong>
                    <span>${money(item.price)}</span>
                </div>
                <button type="button" data-fav-remove="${item.id}">Видалити</button>
            </div>
        `).join("")
        : `<div class="cab-empty"><span>♡</span><h3>Тут поки порожньо</h3><p>Додавай товари до обраного.</p></div>`;
}

/* =========================
   DRAWERS AND MODALS
========================= */

function openModal(id) {
    const modal = $(id);
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (!document.querySelector(".modal.open")) document.body.style.overflow = "";
}

function closeAllModals() {
    document.querySelectorAll(".modal.open").forEach(closeModal);
}

/* =========================
   PASSWORD HASHING & ACCOUNT
========================= */

async function hashPassword(password) {
    if (!window.crypto?.subtle) {
        throw new Error("Для реєстрації відкрий сайт через HTTPS.");
    }
    const data = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function openAccount() {
    updateAccountLabel();
    const user = getCurrentUser();
    $("authView").hidden = !!user;
    $("cabinetView").hidden = !user;
    if (user) renderCabinet();
    else setAuthTab("login");
    openModal("accountModal");
}

function updateAccountLabel() {
    const user = getCurrentUser();
    if ($("accountLabel")) $("accountLabel").textContent = user ? user.name.split(" ")[0] : "Кабінет";
}

function setAuthTab(tab) {
    const isLogin = tab === "login";
    $("loginForm").hidden = !isLogin;
    $("registerForm").hidden = isLogin;
    document.querySelectorAll("[data-auth]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.auth === tab);
    });
    $("accountTitle").innerHTML = isLogin ? "Вхід<span>.</span>" : "Реєстрація<span>.</span>";
}

function renderCabinet() {
    const user = getCurrentUser();
    if (!user) return;
    $("cabName").textContent = user.name;
    const form = $("profileForm");
    form.elements.fullName.value = user.name || "";
    form.elements.email.value = user.email || "";
    form.elements.phone.value = user.phone || "";
    form.elements.city.value = user.city || "";
    renderCabinetOrders();
    renderCabinetFavorites();
    setCabTab("profile");
}

function setCabTab(tab) {
    document.querySelectorAll("[data-cab]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.cab === tab);
    });
    ["profile", "orders", "favs"].forEach(name => {
        const panel = $("cab-" + name);
        if (panel) panel.hidden = name !== tab;
    });
    if (tab === "orders") renderCabinetOrders();
    if (tab === "favs") renderCabinetFavorites();
}

function renderCabinetOrders() {
    const container = $("cab-orders");
    if (!container) return;
    const user = getCurrentUser();
    if (!user) {
        container.innerHTML = "";
        return;
    }
    const myOrders = orders
        .filter(order => order.email === user.email)
        .sort((a, b) => b.createdAt - a.createdAt);

    container.innerHTML = myOrders.length
        ? myOrders.map(order => `
            <article class="cab-order">
                <div class="cab-order-head">
                    <strong>${escapeHTML(order.id)}</strong>
                    <span>${escapeHTML(order.status || "Прийнято")}</span>
                </div>
                <p>${new Date(order.createdAt).toLocaleString("uk-UA")} · ${escapeHTML(order.delivery)}</p>
                <div class="cab-order-products">
                    ${order.items.map(item => `
                        <div><span>${escapeHTML(item.name)} × ${item.quantity}</span><b>${money(item.price * item.quantity)}</b></div>
                    `).join("")}
                </div>
                <div class="cab-order-total"><span>Разом</span><strong>${money(order.total)}</strong></div>
            </article>
        `).join("")
        : `<div class="cab-empty"><span>📦</span><h3>Замовлень поки немає</h3><p>Тут з'явиться історія твоїх покупок.</p></div>`;
}

function logout() {
    currentUserEmail = null;
    saveStorage(STORAGE.session, null);
    updateAccountLabel();
    closeAllModals();
    notify("Ти вийшов з кабінету");
}

async function registerAccount(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.fullName.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const password2 = form.elements.password2.value;
    const error = $("registerError");
    error.textContent = "";

    if (name.length < 2) return (error.textContent = "Введи своє ім'я.");
    if (!validEmail(email)) return (error.textContent = "Введи правильний email.");
    if (password.length < 6) return (error.textContent = "Пароль повинен містити мінімум 6 символів.");
    if (password !== password2) return (error.textContent = "Паролі не збігаються.");
    if (users.some(user => user.email === email)) return (error.textContent = "Цей email вже зареєстрований.");

    try {
        const passwordHash = await hashPassword(password);
        users.push({ name, email, passwordHash, phone: "", city: "", createdAt: Date.now() });
        saveUsers();
        currentUserEmail = email;
        saveStorage(STORAGE.session, email);
        form.reset();
        $("authView").hidden = true;
        $("cabinetView").hidden = false;
        updateAccountLabel();
        renderCabinet();
        notify("Кабінет успішно створено!");
    } catch (err) {
        error.textContent = err.message;
    }
}

async function loginAccount(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const error = $("loginError");
    error.textContent = "";

    if (!validEmail(email) || !password) return (error.textContent = "Заповни email і пароль.");

    try {
        const passwordHash = await hashPassword(password);
        const user = users.find(item => item.email === email && item.passwordHash === passwordHash);
        if (!user) return (error.textContent = "Неправильний email або пароль.");

        currentUserEmail = email;
        saveStorage(STORAGE.session, email);
        form.reset();
        $("authView").hidden = true;
        $("cabinetView").hidden = false;
        updateAccountLabel();
        renderCabinet();
        notify("Вітаємо в VIOLENT SHOP!");
    } catch (err) {
        error.textContent = err.message;
    }
}

function saveProfile(event) {
    event.preventDefault();
    const user = getCurrentUser();
    if (!user) return;
    const form = event.currentTarget;
    const name = form.elements.fullName.value.trim();
    if (name.length < 2) return ($("profileMsg").textContent = "Вкажи ім'я.");

    user.name = name;
    user.phone = form.elements.phone.value.trim();
    user.city = form.elements.city.value.trim();
    saveUsers();
    $("cabName").textContent = user.name;
    updateAccountLabel();
    $("profileMsg").textContent = "Дані успішно збережено.";
    notify("Профіль оновлено");
}

function deleteAccount() {
    const user = getCurrentUser();
    if (!user) return;
    if (!confirm("Ти дійсно хочеш видалити кабінет? Це також видалить локальну історію замовлень цього акаунта.")) return;
    users = users.filter(item => item.email !== user.email);
    orders = orders.filter(item => item.email !== user.email);
    saveUsers();
    saveOrders();
    logout();
}

/* =========================
   DELIVERY, PAYMENT & CHECKOUT
========================= */

const deliveryMethods = [
    { id: "nova", title: "Нова пошта — відділення", description: "Доставка до відділення або поштомата", price: CONFIG.novaPostPrice },
    { id: "courier", title: "Кур'єрська доставка", description: "Доставка за адресою", price: CONFIG.courierPrice },
    { id: "pickup", title: "Самовивіз", description: "Місце та час потрібно узгодити з менеджером", price: 0 }
];

const paymentMethods = [
    { id: "cod", title: "Оплата при отриманні", description: "Готівкою або карткою перевізнику" },
    { id: "card", title: "Карткою", description: "Менеджер узгодить спосіб оплати окремо" }
];

function renderCheckoutOptions() {
    $("deliveryOptions").innerHTML = deliveryMethods.map(method => `
        <label class="option-card">
            <input type="radio" name="delivery" value="${method.id}" ${method.id === selectedDelivery ? "checked" : ""}>
            <span class="option-content">
                <strong>${escapeHTML(method.title)}</strong>
                <small>${escapeHTML(method.description)}</small>
            </span>
            <span class="option-price">${method.price === 0 ? "Безкоштовно" : money(method.price)}</span>
        </label>
    `).join("");

    $("paymentOptions").innerHTML = paymentMethods.map(method => `
        <label class="option-card">
            <input type="radio" name="payment" value="${method.id}" ${method.id === selectedPayment ? "checked" : ""}>
            <span class="option-content">
                <strong>${escapeHTML(method.title)}</strong>
                <small>${escapeHTML(method.description)}</small>
            </span>
        </label>
    `).join("");

    updateAddressLabel();
}

function getDeliveryFee() {
    const subtotal = getCartSubtotal();
    if (selectedDelivery === "pickup") return 0;
    if (selectedDelivery === "nova" && subtotal >= CONFIG.freeShippingFrom) return 0;
    return selectedDelivery === "courier" ? CONFIG.courierPrice : CONFIG.novaPostPrice;
}

function updateAddressLabel() {
    const label = $("addressLabel");
    const field = $("addressField");
    if (!label || !field) return;
    const input = field.querySelector("input");

    if (selectedDelivery === "nova") {
        label.textContent = "Відділення / поштомат *";
        input.placeholder = "№ відділення або поштомата";
        input.required = true;
    } else if (selectedDelivery === "courier") {
        label.textContent = "Вулиця, будинок, квартира *";
        input.placeholder = "Введи повну адресу";
        input.required = true;
    } else {
        label.textContent = "Коментар щодо самовивозу";
        input.placeholder = "За бажанням";
        input.required = false;
    }
}

function renderCheckoutSummary() {
    const items = getCartItems();
    const subtotal = getCartSubtotal();
    const fee = getDeliveryFee();

    $("checkoutItems").innerHTML = items.map(item => `
        <div class="checkout-item">
            <span>${escapeHTML(item.name)} × ${item.quantity}</span>
            <strong>${money(item.price * item.quantity)}</strong>
        </div>
    `).join("");

    $("sumSub").textContent = money(subtotal);
    $("sumFee").textContent = fee === 0 ? "Безкоштовно" : money(fee);
    $("sumTotal").textContent = money(subtotal + fee);
}

function fillCheckoutFromProfile() {
    const user = getCurrentUser();
    const form = $("checkoutForm");
    if (!user) return;
    form.elements.fullName.value = user.name || "";
    form.elements.email.value = user.email || "";
    form.elements.phone.value = user.phone || "";
    form.elements.city.value = user.city || "";
}

function openCheckout() {
    if (!getCartItems().length) {
        notify("Спочатку додай товари до кошика.");
        return;
    }
    closeCart();
    $("checkoutFormView").hidden = false;
    $("checkoutDone").hidden = true;
    $("checkoutForm").reset();
    selectedDelivery = "nova";
    selectedPayment = "cod";
    renderCheckoutOptions();
    renderCheckoutSummary();
    fillCheckoutFromProfile();
    $("checkoutError").textContent = "";
    openModal("checkoutModal");
}

async function sendOrderToFormspree(order) {
    const response = await fetch(CONFIG.formspree, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
            _subject: `VIOLENT SHOP — замовлення ${order.id}`,
            order_number: order.id,
            customer_name: order.name,
            customer_phone: order.phone,
            customer_email: order.email,
            city: order.city,
            address: order.address,
            delivery: order.delivery,
            payment: order.payment,
            comment: order.comment || "Без коментаря",
            products: order.items.map(i => `${i.name} × ${i.quantity} — ${money(i.price * i.quantity)}`).join("\n"),
            subtotal: money(order.subtotal),
            delivery_price: money(order.deliveryFee),
            total: money(order.total)
        })
    });

    let result = {};
    try { result = await response.json(); } catch {}
    if (!response.ok) {
        const message = result.errors?.map(e => e.message).join(", ");
        throw new Error(message || "Formspree не прийняв замовлення. Спробуй ще раз.");
    }
    return result;
}

async function submitCheckout(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const error = $("checkoutError");
    const submitButton = $("checkoutSubmit");
    error.textContent = "";

    const items = getCartItems();
    if (!items.length) {
        error.textContent = "Кошик порожній.";
        return;
    }

    const name = form.elements.fullName.value.trim();
    const phone = form.elements.phone.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const city = form.elements.city.value.trim();
    const address = form.elements.address.value.trim();
    const comment = form.elements.comment.value.trim();
    const agreed = form.elements.agree.checked;

    if (name.length < 2) return (error.textContent = "Вкажи ім'я та прізвище.");
    if (phone.replace(/\D/g, "").length < 9) return (error.textContent = "Вкажи коректний номер телефону.");
    if (!validEmail(email)) return (error.textContent = "Вкажи коректний email.");
    if (!city) return (error.textContent = "Вкажи місто.");
    if (selectedDelivery !== "pickup" && !address) {
        return (error.textContent = "Вкажи відділення або адресу доставки.");
    }
    if (!agreed) {
        return (error.textContent = "Підтвердь згоду з умовами доставки та повернення.");
    }

    const subtotal = getCartSubtotal();
    const deliveryFee = getDeliveryFee();
    const deliveryTitle = deliveryMethods.find(m => m.id === selectedDelivery)?.title || selectedDelivery;
    const paymentTitle = paymentMethods.find(m => m.id === selectedPayment)?.title || selectedPayment;

    const order = {
        id: randomId(),
        createdAt: Date.now(),
        status: "Прийнято",
        name,
        phone,
        email,
        city,
        address: address || "Самовивіз",
        delivery: deliveryTitle,
        payment: paymentTitle,
        comment,
        items: items.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee
    };

    submitButton.disabled = true;
    try {
        await sendOrderToFormspree(order);
        orders.push(order);
        saveOrders();
        cart.clear();
        saveCart();
        renderCart();

        $("checkoutFormView").hidden = true;
        $("checkoutDone").hidden = false;
        $("doneText").textContent = `Номер замовлення: ${order.id}. Менеджер зв'яжеться з тобою для підтвердження.`;
        notify("Замовлення оформлено!");
    } catch (err) {
        error.textContent = err.message;
    } finally {
        submitButton.disabled = false;
    }
}

/* =========================
   DELIVERY TABLE & REVIEWS
========================= */

function renderDeliveryInfo() {
    const table = $("deliveryTable");
    if (table) {
        table.innerHTML = deliveryMethods.map(m => `
            <div class="delivery-row">
                <strong>${escapeHTML(m.title)}</strong>
                <span>${escapeHTML(m.description)}</span>
                <b>${m.price === 0 ? "Безкоштовно" : money(m.price)}</b>
            </div>
        `).join("");
    }
    if ($("freeShipNote")) {
        $("freeShipNote").textContent = `Безкоштовна доставка Новою поштою діє для замовлень від ${money(CONFIG.freeShippingFrom)}.`;
    }
}

function renderReviewProductSelect() {
    const select = $("reviewProduct");
    if (!select) return;
    select.innerHTML = `<option value="">Загальний відгук</option>` +
        products.map(p => `<option value="${escapeHTML(p.name)}">${escapeHTML(p.name)}</option>`).join("");
}

function renderReviews() {
    const list = $("reviewList");
    const summary = $("ratingSummary");
    if (!list) return;

    if (summary) {
        if (!reviews.length) {
            summary.innerHTML = `<span>Ще немає відгуків</span>`;
        } else {
            const avg = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
            summary.innerHTML = `<strong>★ ${avg}</strong><span>(${reviews.length})</span>`;
        }
    }

    list.innerHTML = reviews.length
        ? reviews.slice().reverse().map(r => `
            <article class="review-card">
                <div class="review-head">
                    <strong>${escapeHTML(r.name)}</strong>
                    <span>${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
                </div>
                ${r.product ? `<small class="review-product">${escapeHTML(r.product)}</small>` : ""}
                <p>${escapeHTML(r.text)}</p>
            </article>
        `).join("")
        : `<div class="empty-reviews">Поки немає відгуків. Будь першим!</div>`;
}

function submitReview(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const error = $("reviewError");
    error.textContent = "";

    const name = form.elements.reviewName.value.trim();
    const product = form.elements.reviewProduct.value;
    const rating = Number(form.elements.rating.value || 0);
    const text = form.elements.reviewText.value.trim();

    if (name.length < 2) return (error.textContent = "Вкажи своє ім'я.");
    if (rating < 1 || rating > 5) return (error.textContent = "Обери оцінку від 1 до 5 зірок.");
    if (text.length < 10) return (error.textContent = "Відгук має містити мінімум 10 символів.");

    reviews.push({ id: randomId(), name, product, rating, text, createdAt: Date.now() });
    saveReviews();
    form.reset();
    renderReviews();
    notify("Відгук опубліковано!");
}

/* =========================
   AI STYLIST
========================= */

const aiPresets = [
    "Кросівки для бігу до 5000 грн",
    "Образ для міста",
    "Що взяти для outdoor?"
];

function renderAiChips() {
    const chips = $("aiChips");
    if (!chips) return;
    chips.innerHTML = aiPresets.map(text => `<button type="button">${escapeHTML(text)}</button>`).join("");
}

function appendAiMessage(role, html) {
    const box = $("aiMessages");
    if (!box) return;
    const el = document.createElement("div");
    el.className = `ai-msg ${role}`;
    el.innerHTML = html;
    box.appendChild(el);
    box.scrollTop = box.scrollHeight;
}

function answerAi(query) {
    const q = query.toLowerCase();
    const budgetMatch = q.match(/(\d[\d\s]{2,})\s*(грн|uah|₴)?/);
    const maxPrice = budgetMatch ? Number(budgetMatch[1].replace(/\s+/g, "")) : null;

    let matches = [...products];
    if (q.includes("біг") || q.includes("кросів") || q.includes("взут")) {
        matches = matches.filter(p => p.category === "Взуття");
    } else if (q.includes("outdoor") || q.includes("гори") || q.includes("курт")) {
        matches = matches.filter(p => p.category === "Outdoor");
    } else if (q.includes("одяг") || q.includes("худі") || q.includes("образ")) {
        matches = matches.filter(p => p.category === "Одяг" || p.category === "Взуття");
    }
    if (maxPrice) matches = matches.filter(p => p.price <= maxPrice);
    if (!matches.length) matches = products.slice(0, 3);

    const cards = matches.slice(0, 3).map(p => `
        <div class="ai-pick">
            <strong>${escapeHTML(p.name)}</strong>
            <span>${money(p.price)}</span>
            <button type="button" data-add="${p.id}">+ У кошик</button>
        </div>
    `).join("");

    appendAiMessage("bot", `Ось що підійде під твій запит:<div class="ai-picks">${cards}</div>`);
}

function toggleAssistant(forceOpen) {
    const panel = $("assistantPanel");
    const fab = $("assistantFab");
    if (!panel || !fab) return;
    const next = typeof forceOpen === "boolean" ? forceOpen : !panel.classList.contains("open");
    panel.classList.toggle("open", next);
    panel.setAttribute("aria-hidden", String(!next));
    fab.setAttribute("aria-expanded", String(next));
    if (next && !$("aiMessages").children.length) {
        appendAiMessage("bot", "Привіт! Підкажу взуття, одяг або комплект під твій бюджет.");
    }
}

/* =========================
   EVENTS & INIT
========================= */

function bindEvents() {
    $("openCart")?.addEventListener("click", openCart);
    $("closeCart")?.addEventListener("click", closeCart);
    $("drawerBackdrop")?.addEventListener("click", closeCart);
    $("checkoutButton")?.addEventListener("click", openCheckout);

    $("accountBtn")?.addEventListener("click", openAccount);
    $("logoutBtn")?.addEventListener("click", logout);
    $("deleteAccount")?.addEventListener("click", deleteAccount);
    $("loginForm")?.addEventListener("submit", loginAccount);
    $("registerForm")?.addEventListener("submit", registerAccount);
    $("profileForm")?.addEventListener("submit", saveProfile);

    $("checkoutForm")?.addEventListener("submit", submitCheckout);
    $("deliveryOptions")?.addEventListener("change", e => {
        if (e.target.name === "delivery") {
            selectedDelivery = e.target.value;
            updateAddressLabel();
            renderCheckoutSummary();
        }
    });
    $("paymentOptions")?.addEventListener("change", e => {
        if (e.target.name === "payment") selectedPayment = e.target.value;
    });

    $("doneClose")?.addEventListener("click", closeAllModals);
    $("doneOrders")?.addEventListener("click", () => {
        closeAllModals();
        openAccount();
        setCabTab("orders");
    });

    $("reviewForm")?.addEventListener("submit", submitReview);
    $("resetFilters")?.addEventListener("click", resetFilters);

    $("searchInput")?.addEventListener("input", e => {
        searchQuery = e.target.value.trim();
        renderProducts();
    });

    $("sortSelect")?.addEventListener("change", e => {
        activeSort = e.target.value;
        renderProducts();
    });

    $("categoryFilters")?.addEventListener("click", e => {
        const btn = e.target.closest("[data-category]");
        if (!btn) return;
        activeCategory = btn.dataset.category;
        document.querySelectorAll("[data-category]").forEach(b => b.classList.toggle("active", b === btn));
        renderProducts();
    });

    $("brandTabs")?.addEventListener("click", e => {
        const btn = e.target.closest("[data-brand]");
        if (!btn) return;
        activeBrand = btn.dataset.brand;
        renderProducts();
    });

    $("authTabs")?.addEventListener("click", e => {
        const btn = e.target.closest("[data-auth]");
        if (btn) setAuthTab(btn.dataset.auth);
    });

    $("cabTabs")?.addEventListener("click", e => {
        const btn = e.target.closest("[data-cab]");
        if (btn) setCabTab(btn.dataset.cab);
    });

    $("infoTabs")?.addEventListener("click", e => {
        const btn = e.target.closest("[data-info]");
        if (!btn) return;
        const tab = btn.dataset.info;
        document.querySelectorAll("#infoTabs button").forEach(b => b.classList.toggle("active", b === btn));
        ["pay", "ship", "return"].forEach(id => {
            const panel = $("info-" + id);
            if (panel) panel.hidden = id !== tab;
        });
    });

    $("favToggle")?.addEventListener("click", () => {
        openAccount();
        if (getCurrentUser()) setCabTab("favs");
    });

    $("assistantFab")?.addEventListener("click", () => toggleAssistant());
    $("heroAssistant")?.addEventListener("click", () => toggleAssistant(true));
    $("aiClose")?.addEventListener("click", () => toggleAssistant(false));
    $("aiReset")?.addEventListener("click", () => {
        $("aiMessages").innerHTML = "";
        appendAiMessage("bot", "Почнемо спочатку. Який стиль або бюджет шукаєш?");
    });
    $("aiChips")?.addEventListener("click", e => {
        const btn = e.target.closest("button");
        if (!btn) return;
        appendAiMessage("user", escapeHTML(btn.textContent));
        answerAi(btn.textContent);
    });
    $("aiForm")?.addEventListener("submit", e => {
        e.preventDefault();
        const input = $("aiInput");
        const val = input.value.trim();
        if (!val) return;
        appendAiMessage("user", escapeHTML(val));
        input.value = "";
        answerAi(val);
    });

    document.addEventListener("click", e => {
        const addBtn = e.target.closest("[data-add]");
        if (addBtn) return addToCart(addBtn.dataset.add);

        const favBtn = e.target.closest("[data-favorite]");
        if (favBtn) return toggleFavorite(favBtn.dataset.favorite);

        const favRm = e.target.closest("[data-fav-remove]");
        if (favRm) return toggleFavorite(favRm.dataset.fav-remove);

        const qtyBtn = e.target.closest("[data-quantity]");
        if (qtyBtn) return changeQuantity(qtyBtn.dataset.quantity, Number(qtyBtn.dataset.change));

        const rmBtn = e.target.closest("[data-remove]");
        if (rmBtn) return removeFromCart(rmBtn.dataset.remove);

        if (e.target.matches("[data-close]")) closeModal(e.target.closest(".modal"));
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            closeCart();
            closeAllModals();
            toggleAssistant(false);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
    renderCart();
    renderDeliveryInfo();
    renderReviewProductSelect();
    renderReviews();
    renderAiChips();
    updateAccountLabel();
    bindEvents();
});