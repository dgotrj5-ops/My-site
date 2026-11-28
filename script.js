// ====== НАСТРОЙКИ ======
const WHATSAPP_NUMBER = "996502233279"; // без + и пробелов
const CURRENCY = "сом";

// Список товаров — измените названия, цены и значки под себя
const PRODUCTS = [
  { id: 1, name: "Пицца",       price: 450, emoji: "🍕" },
  { id: 2, name: "Бургер",      price: 280, emoji: "🍔" },
  { id: 3, name: "Лагман",      price: 250, emoji: "🍜" },
  { id: 4, name: "Шаурма",      price: 220, emoji: "🌯" },
  { id: 5, name: "Картофель фри", price: 120, emoji: "🍟" },
  { id: 6, name: "Салат",       price: 180, emoji: "🥗" },
  { id: 7, name: "Кола",        price: 80,  emoji: "🥤" },
  { id: 8, name: "Чай",         price: 50,  emoji: "🍵" },
];

// ====== СОСТОЯНИЕ ======
const cart = {}; // { id: количество }

// ====== ЭЛЕМЕНТЫ ======
const productsEl = document.getElementById("products");
const cartItemsEl = document.getElementById("cart-items");
const cartEmptyEl = document.getElementById("cart-empty");
const totalEl = document.getElementById("total");
const orderBtn = document.getElementById("order-btn");

// ====== ВЫВОД ТОВАРОВ ======
function renderProducts() {
  productsEl.innerHTML = "";
  PRODUCTS.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="emoji">${p.emoji}</div>
      <div class="title">${p.name}</div>
      <div class="price">${p.price} ${CURRENCY}</div>
      <button data-id="${p.id}">Добавить</button>
    `;
    card.querySelector("button").addEventListener("click", () => addToCart(p.id));
    productsEl.appendChild(card);
  });
}

// ====== КОРЗИНА ======
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
}

function changeQty(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function getTotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = PRODUCTS.find(x => x.id == id);
    return sum + p.price * qty;
  }, 0);
}

function renderCart() {
  cartItemsEl.innerHTML = "";
  const ids = Object.keys(cart);

  ids.forEach(id => {
    const p = PRODUCTS.find(x => x.id == id);
    const qty = cart[id];
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${p.emoji} ${p.name}</span>
      <span class="qty">
        <button class="minus">−</button>
        <b>${qty}</b>
        <button class="plus">+</button>
      </span>
      <span>${p.price * qty} ${CURRENCY}</span>
    `;
    li.querySelector(".minus").addEventListener("click", () => changeQty(p.id, -1));
    li.querySelector(".plus").addEventListener("click", () => changeQty(p.id, 1));
    cartItemsEl.appendChild(li);
  });

  cartEmptyEl.style.display = ids.length ? "none" : "block";
  totalEl.textContent = getTotal();
  orderBtn.disabled = ids.length === 0;
}

// ====== ОТПРАВКА В WHATSAPP ======
function sendOrder() {
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();
  const comment = document.getElementById("comment").value.trim();

  let text = "🛒 *Новый заказ*\n\n";

  Object.entries(cart).forEach(([id, qty]) => {
    const p = PRODUCTS.find(x => x.id == id);
    text += `• ${p.name} × ${qty} = ${p.price * qty} ${CURRENCY}\n`;
  });

  text += `\n💰 *Итого: ${getTotal()} ${CURRENCY}*\n`;
  if (name)    text += `\n👤 Имя: ${name}`;
  if (phone)   text += `\n📞 Телефон: ${phone}`;
  if (address) text += `\n📍 Адрес: ${address}`;
  if (comment) text += `\n💬 Комментарий: ${comment}`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  window.location.href = url; // автоматически открывает WhatsApp
}

orderBtn.addEventListener("click", sendOrder);

// ====== СТАРТ ======
renderProducts();
renderCart();
