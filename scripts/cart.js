const cartItems = [
  {
    ...PRODUCTS.find((product) => product.id === "chocolate"),
    meta: "Clásica fudge · porción",
    quantity: 1,
  },
  {
    ...PRODUCTS.find((product) => product.id === "cupcake"),
    meta: "Frambuesa · unidad",
    quantity: 1,
  },
];

const select = (selector) => document.querySelector(selector);

function addToCart(item, quantity = 1) {
  const key = item.cartKey || item.id;
  const existingItem = cartItems.find((entry) => (entry.cartKey || entry.id) === key);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cartItems.push({
      ...item,
      cartKey: key,
      meta: item.meta || item.unit || "Selección artesanal",
      quantity,
    });
  }
  renderCart();
}

function changeQuantity(key, amount) {
  const index = cartItems.findIndex((entry) => (entry.cartKey || entry.id) === key);
  if (index === -1) return;
  cartItems[index].quantity += amount;
  if (cartItems[index].quantity < 1) cartItems.splice(index, 1);
  renderCart();
}

function renderCart() {
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  select("#cart-items").innerHTML =
    cartItems
      .map((item) => {
        const key = item.cartKey || item.id;
        return `
          <div class="cart-item">
            <div class="cart-item__thumb">
              <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item__content">
              <div class="cart-item__top">
                <span class="cart-item__name">${item.name}</span>
                <button class="cart-item__remove" type="button" data-cart-id="${key}" data-amount="${-item.quantity}" aria-label="Quitar ${item.name}">×</button>
              </div>
              <span class="cart-item__meta">${item.meta}</span>
              <div class="cart-item__bottom">
                <div class="stepper stepper--cart">
                  <button type="button" data-cart-id="${key}" data-amount="-1" aria-label="Disminuir">−</button>
                  <span>${item.quantity}</span>
                  <button type="button" data-cart-id="${key}" data-amount="1" aria-label="Aumentar">+</button>
                </div>
                <span class="cart-item__price">${formatPrice(item.price * item.quantity)}</span>
              </div>
            </div>
          </div>`;
      })
      .join("") || '<p class="cart__empty">Tu carrito está vacío. Agrega algo delicioso desde la carta.</p>';

  select("#cart-count").textContent = count;
  select("#cart-total").textContent = formatPrice(total);
  select("#checkout").textContent = `Pago seguro - ${formatPrice(total)}`;
  select("#checkout").disabled = total === 0;

  const progressPct = Math.min(100, Math.round((total / 150) * 100));
  select("#cart-progress-fill").style.width = `${progressPct}%`;

  if (total < 60) {
    select("#cart-shipping").textContent = `Te faltan ${formatPrice(60 - total)} para envío gratis`;
  } else if (total < 100) {
    select("#cart-shipping").textContent = `¡Envío gratis desbloqueado! Te faltan ${formatPrice(100 - total)} para alfajores`;
  } else if (total < 150) {
    select("#cart-shipping").textContent = `¡Alfajores gratis desbloqueados! Te faltan ${formatPrice(150 - total)} para una vela`;
  } else {
    select("#cart-shipping").textContent = "¡Desbloqueaste todos los beneficios de tu pedido!";
  }

  document.querySelectorAll("[data-milestone]").forEach((el) => {
    const threshold = Number(el.dataset.milestone);
    el.classList.toggle("is-unlocked", total >= threshold);
  });
}
