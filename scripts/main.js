const state = {
  category: 0,
  featuredId: "red-velvet",
  combo: 0,
  plan: 0,
  frequency: 1,
  comboQuantity: 1,
  boxSize: 6,
  box: {
    chocolate: 2,
    "red-velvet": 1,
    cupcake: 1,
  },
  selectedVariants: {
    chocolate: 0,
    cupcake: 0,
    macarons: 0,
    "three-milks": 0,
    "fruit-tart": 0,
  },
};

const PLUS_ICON = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
  </svg>`;

function renderFavorites() {
  select("#favorites-track").innerHTML = FAVORITE_IDS.map((id) => {
    const product = PRODUCTS.find((item) => item.id === id);
    const activeVariant = state.selectedVariants[id] || 0;
    const variantsHtml = product.variants
      .map(
        (label, idx) =>
          `<button class="variant-pill ${idx === activeVariant ? "variant-pill--active" : ""}" type="button" data-variant-product="${id}" data-variant-index="${idx}">${label}</button>`
      )
      .join("");

    return `
      <article class="fav-card">
        <div class="fav-card__top">
          <div class="fav-card__arch">
            <img src="${product.image}" alt="${product.name}">
          </div>
          <div class="fav-card__variants">${variantsHtml}</div>
        </div>
        <div class="fav-card__bottom">
          <div class="fav-card__info">
            <span class="fav-card__name">${product.name}</span>
            <span class="fav-card__price">${formatShortPrice(product.price)}</span>
            <span class="fav-card__unit">${product.unit}</span>
          </div>
          <button class="circle-plus" type="button" data-add="${product.id}" aria-label="Agregar ${product.name}">${PLUS_ICON}</button>
        </div>
      </article>`;
  }).join("");
}

function renderMenu() {
  const categoryProducts = PRODUCTS.filter((product) => product.category === state.category);
  const featured =
    categoryProducts.find((product) => product.id === state.featuredId) || categoryProducts[0];
  state.featuredId = featured.id;
  const others = categoryProducts.filter((product) => product.id !== featured.id);

  select("#menu-panel").innerHTML = `
    <article class="menu-featured">
      <div class="menu-featured__top">
        <div class="menu-featured__copy">
          <span class="menu-featured__tag">${featured.tag}</span>
          <h3 class="menu-featured__title">${featured.name}</h3>
          <p class="menu-featured__desc">${featured.description}</p>
          <div class="menu-featured__rating">
            <span class="stars" aria-hidden="true">★★★★★</span>
            <span>${featured.rating} (${featured.reviews})</span>
          </div>
          <span class="menu-featured__price">${formatShortPrice(featured.price)}</span>
        </div>
        <div class="menu-featured__media">
          <img src="${featured.image}" alt="${featured.name}">
        </div>
      </div>
      <div class="menu-featured__actions">
        <button class="btn btn--primary" type="button" data-add="${featured.id}">Agregar</button>
        <button class="menu-featured__detail" type="button" data-detail="${featured.id}">Ver detalle</button>
      </div>
    </article>
    <div class="menu-list">
      ${others
        .map(
          (product) => `
          <div class="menu-row" data-select-menu="${product.id}">
            <div class="menu-row__thumb">
              <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="menu-row__info">
              <span class="menu-row__name">${product.name}</span>
              <span class="menu-row__unit">${product.unit}</span>
              <span class="menu-row__price">${formatShortPrice(product.price)}</span>
            </div>
            <button class="circle-plus" type="button" data-add="${product.id}" aria-label="Agregar ${product.name}">${PLUS_ICON}</button>
          </div>`
        )
        .join("")}
    </div>`;
}

function renderCombo() {
  const combo = COMBOS[state.combo];
  const isSub = state.plan === 0;
  const subUnit = combo.price * 0.85;
  const activeUnit = isSub ? subUnit : combo.price;
  const totalPrice = activeUnit * state.comboQuantity;

  select("#plan-sub").classList.toggle("plan-card--selected", isSub);
  select("#plan-sub").setAttribute("aria-checked", String(isSub));
  select("#plan-once").classList.toggle("plan-card--selected", !isSub);
  select("#plan-once").setAttribute("aria-checked", String(!isSub));

  select("#plan-sub-price").textContent = formatPrice(subUnit);
  select("#plan-sub-compare").textContent = formatPrice(combo.price);
  select("#plan-once-price").textContent = formatPrice(combo.price);
  select("#plan-sub-desc").textContent = FREQUENCY_LABELS[state.frequency].desc;

  select("#combo-frequency").hidden = !isSub;
  select("#combo-quantity").textContent = state.comboQuantity;
  select("#combo-add").textContent = `Agregar al carrito - ${formatPrice(totalPrice)} ›`;

  document.querySelectorAll('[data-group="frequency"] .freq-pill').forEach((btn) => {
    btn.classList.toggle("freq-pill--active", Number(btn.dataset.index) === state.frequency);
  });
}

function renderBox() {
  const boxProducts = BOX_IDS.map((id) => PRODUCTS.find((product) => product.id === id));
  const chosen = boxProducts.filter((product) => state.box[product.id]);
  const count = chosen.reduce((sum, product) => sum + state.box[product.id], 0);
  const subtotal = chosen.reduce((sum, product) => sum + product.price * state.box[product.id], 0);
  const discountRate = state.boxSize === 6 ? 0.1 : 0.15;
  const discountPct = state.boxSize === 6 ? "-10%" : "-15%";
  const discount = subtotal * discountRate;
  const total = subtotal - discount;
  const fillPct = Math.min(100, Math.round((count / state.boxSize) * 100));

  select("#box-items").innerHTML = boxProducts
    .map(
      (product) => `
      <div class="box-card">
        <div class="box-card__thumb">
          <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="box-card__info">
          <span class="box-card__name">${product.name}</span>
          <span class="box-card__sku">${formatShortPrice(product.price)} · ${product.sku}</span>
        </div>
        <div class="stepper stepper--box">
          <button type="button" data-box="${product.id}" data-amount="-1" aria-label="Quitar ${product.name}">−</button>
          <span>${state.box[product.id] || 0}</span>
          <button class="stepper__plus" type="button" data-box="${product.id}" data-amount="1" aria-label="Agregar ${product.name}" ${count >= state.boxSize ? "disabled" : ""}>+</button>
        </div>
      </div>`
    )
    .join("");

  select("#box-summary").innerHTML = `
    <div class="box-summary__head">
      <h3>${count} / ${state.boxSize} elegidos</h3>
      <span class="box-summary__badge">${discountPct}</span>
    </div>
    <div class="box-progress">
      <div class="box-progress__fill" style="width: ${fillPct}%;"></div>
    </div>
    <div class="box-summary__items">
      ${
        chosen.length
          ? chosen
              .map(
                (product) => `
              <div class="box-summary__item">
                <span>${state.box[product.id]}× ${product.name}</span>
                <strong>${formatShortPrice(product.price * state.box[product.id])}</strong>
              </div>`
              )
              .join("")
          : '<p class="box-summary__empty">Elige tus sabores favoritos para armar tu caja.</p>'
      }
    </div>
    <div class="box-summary__totals">
      <div class="box-summary__row">
        <span>Subtotal</span>
        <span>${formatPrice(subtotal)}</span>
      </div>
      <div class="box-summary__row box-summary__row--save">
        <span>Ahorro caja</span>
        <span>-${formatPrice(discount)}</span>
      </div>
      <div class="box-summary__row box-summary__row--total">
        <span>Total</span>
        <span>${formatPrice(total)}</span>
      </div>
    </div>
    <button class="box-summary__cta" id="box-add" type="button" data-total="${total}" ${count < state.boxSize ? "disabled" : ""}>
      ${count < state.boxSize ? `Elige ${state.boxSize - count} más para completar` : "Agregar caja al carrito"}
    </button>`;
}

document.addEventListener("click", (event) => {
  const planCard = event.target.closest("[data-plan]");
  if (planCard && !event.target.closest('[data-group="frequency"]')) {
    state.plan = Number(planCard.dataset.plan);
    renderCombo();
    return;
  }

  const button = event.target.closest("button, a");
  if (!button) {
    const menuRow = event.target.closest("[data-select-menu]");
    if (menuRow) {
      state.featuredId = menuRow.dataset.selectMenu;
      renderMenu();
    }
    return;
  }

  const { add, amount, box, cartId, combo, scroll, index, variantProduct, variantIndex, detail } = button.dataset;
  const group = button.parentElement?.dataset.group;

  if (variantProduct) {
    state.selectedVariants[variantProduct] = Number(variantIndex);
    renderFavorites();
    return;
  }

  if (group === "category") {
    document.querySelectorAll('[data-group="category"] .tab-pill').forEach((chip) => {
      chip.classList.toggle("tab-pill--active", chip === button);
    });
    state.category = Number(index);
    const first = PRODUCTS.find((p) => p.category === state.category);
    state.featuredId = first.id;
    renderMenu();
    return;
  }

  if (group === "combo") {
    document.querySelectorAll('[data-group="combo"] .combo-chip').forEach((chip) => {
      chip.classList.toggle("combo-chip--active", chip === button);
    });
    state.combo = Number(index);
    renderCombo();
    return;
  }

  if (group === "frequency") {
    state.frequency = Number(index);
    renderCombo();
    return;
  }

  if (group === "size") {
    document.querySelectorAll('[data-group="size"] .tab-pill').forEach((chip) => {
      chip.classList.toggle("tab-pill--active", chip === button);
    });
    state.boxSize = index === "0" ? 6 : 12;
    state.box = {};
    renderBox();
    return;
  }

  if (add) {
    const product = PRODUCTS.find((item) => item.id === add);
    if (product) {
      const variantIdx = state.selectedVariants[add];
      const variantLabel = product.variants?.length ? product.variants[variantIdx || 0] : null;
      addToCart({
        ...product,
        cartKey: variantLabel ? `${product.id}-${variantIdx || 0}` : product.id,
        meta: variantLabel ? `${variantLabel} · ${product.unit}` : product.unit,
      });
    }
    return;
  }

  if (detail) {
    const product = PRODUCTS.find((item) => item.id === detail);
    if (product) {
      select("#cart-message").textContent = `${product.name} · ${product.sku} (${product.unit})`;
      select("#cart").showModal();
    }
    return;
  }

  if (cartId) {
    changeQuantity(cartId, Number(amount));
    return;
  }

  if (box) {
    const next = Math.max(0, (state.box[box] || 0) + Number(amount));
    state.box[box] = next;
    renderBox();
    return;
  }

  if (combo) {
    state.comboQuantity = Math.max(1, state.comboQuantity + Number(combo));
    renderCombo();
    return;
  }

  if (scroll) {
    select("#favorites-track").scrollBy({ left: Number(scroll) * 268, behavior: "smooth" });
    return;
  }

  if (button.id === "combo-add") {
    const item = COMBOS[state.combo];
    const isSub = state.plan === 0;
    const freqLabel = FREQUENCY_LABELS[state.frequency].label;
    addToCart(
      {
        id: item.id,
        cartKey: `${item.id}-${isSub ? freqLabel.toLowerCase() : "unica"}`,
        name: isSub ? `${item.name} (${freqLabel})` : item.name,
        meta: isSub ? `Suscripción ${freqLabel.toLowerCase()} · -15%` : "Compra única",
        price: item.price * (isSub ? 0.85 : 1),
        image: item.image,
      },
      state.comboQuantity
    );
    select("#cart").showModal();
    return;
  }

  if (button.id === "box-add") {
    const total = Number(button.dataset.total);
    addToCart({
      id: `box-${state.boxSize}`,
      cartKey: `box-${Date.now()}`,
      name: `Caja Sweet (${state.boxSize} piezas)`,
      meta: state.boxSize === 6 ? "Personalizada · 10% dcto." : "Personalizada · 15% dcto.",
      price: total,
      image: `${IMAGE_BASE}443/uploads/65184/jsubglfrpjtopsy8ogsf.png`,
    });
    state.box = {};
    renderBox();
    select("#cart").showModal();
    return;
  }

  if (button.id === "cart-open") {
    select("#cart").showModal();
    return;
  }

  if (button.id === "cart-close") {
    select("#cart").close();
    return;
  }

  if (button.id === "promo-apply") {
    const code = select("#promo-code").value.trim().toUpperCase();
    select("#cart-message").textContent = code
      ? `El código "${code}" no está disponible aún en esta vista previa.`
      : "Ingresa un código promocional para aplicarlo.";
    return;
  }

  if (button.id === "checkout") {
    select("#cart-message").textContent = "El pago en línea aún no está conectado.";
    return;
  }

  if (button.id === "header-toggle") {
    const nav = select("#header-nav");
    const open = nav.classList.toggle("header__nav--open");
    button.setAttribute("aria-expanded", String(open));
  }
});

// Close cart dialog when clicking backdrop
select("#cart").addEventListener("click", (event) => {
  if (event.target === select("#cart")) select("#cart").close();
});

// Countdown timer formatted as MM:SS starting at 09:59
let secondsLeft = 599;
const updateTimer = () => {
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  select("#cart-timer").textContent = `Reservamos tu pedido por ${mins}:${secs}`;
};
updateTimer();
setInterval(() => {
  secondsLeft = Math.max(0, secondsLeft - 1);
  updateTimer();
}, 1000);

renderFavorites();
renderMenu();
renderCombo();
renderBox();
renderCart();
