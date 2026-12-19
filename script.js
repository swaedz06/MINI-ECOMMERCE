// ============================================================================
// NOVA STORE — Mini E-Commerce Application
// ============================================================================

const STORAGE_KEY = 'novaStoreCart';
const FREE_DELIVERY_THRESHOLD = 1000;
const DELIVERY_FEE = 49;

/**
 * Fictional storefront product catalogue (prices stored as numbers in INR).
 */
const PRODUCTS = [
  {
    id: 'nova-headphones',
    name: 'Wireless Headphones',
    price: 2499,
    category: 'Tech Accessories',
    description: 'Closed-back Bluetooth audio with balanced acoustic tuning and 30-hour battery life.',
    image: 'assets/images/headphones.svg',
    alt: 'Minimalist matte navy Wireless Headphones illustration',
  },
  {
    id: 'nova-keyboard',
    name: 'Mechanical Keyboard',
    price: 3299,
    category: 'Tech Accessories',
    description: 'Compact 75% tactile switch layout with sculpted keycaps and dual USB-C / wireless modes.',
    image: 'assets/images/keyboard.svg',
    alt: 'Compact 75 percent Mechanical Keyboard illustration',
  },
  {
    id: 'nova-lamp',
    name: 'Minimal Desk Lamp',
    price: 1499,
    category: 'Desk Essentials',
    description: 'Glare-free LED task bar with adjustable arm and warm-to-daylight dimming control.',
    image: 'assets/images/desk-lamp.svg',
    alt: 'Minimal Desk Lamp with angled arm illustration',
  },
  {
    id: 'nova-mouse',
    name: 'Wireless Mouse',
    price: 999,
    category: 'Tech Accessories',
    description: 'Quiet low-profile optical mouse engineered for smooth daily cursor precision.',
    image: 'assets/images/mouse.svg',
    alt: 'Ergonomic Wireless Mouse illustration',
  },
  {
    id: 'nova-stand',
    name: 'Laptop Stand',
    price: 1299,
    category: 'Desk Essentials',
    description: 'Anodized alloy riser that lifts your screen to eye level and improves airflow.',
    image: 'assets/images/laptop-stand.svg',
    alt: 'Minimalist alloy Laptop Stand illustration',
  },
  {
    id: 'nova-speaker',
    name: 'Portable Speaker',
    price: 1899,
    category: 'Tech Accessories',
    description: 'Compact dual-driver desk and travel speaker with clear vocal projection.',
    image: 'assets/images/speaker.svg',
    alt: 'Compact dual-driver Portable Speaker illustration',
  },
  {
    id: 'nova-organizer',
    name: 'Desk Organizer',
    price: 699,
    category: 'Desk Essentials',
    description: 'Modular tray and pen cup system to keep cables, stationery, and keys tidy.',
    image: 'assets/images/desk-organizer.svg',
    alt: 'Modular Desk Organizer tray and pen holder illustration',
  },
  {
    id: 'nova-notebook',
    name: 'Premium Notebook',
    price: 399,
    category: 'Accessories',
    description: 'Lay-flat 120gsm dotted hardcover journal with ribbon bookmark and elastic closure.',
    image: 'assets/images/notebook.svg',
    alt: 'Hardcover dotted Premium Notebook illustration',
  },
  {
    id: 'nova-bottle',
    name: 'Travel Bottle',
    price: 549,
    category: 'Lifestyle',
    description: 'Double-wall insulated stainless flask that keeps drinks cold or hot on the move.',
    image: 'assets/images/travel-bottle.svg',
    alt: 'Insulated stainless steel Travel Bottle illustration',
  },
  {
    id: 'nova-backpack',
    name: 'Minimal Backpack',
    price: 1799,
    category: 'Lifestyle',
    description: 'Weather-resistant everyday commuter pack with padded 15-inch laptop sleeve.',
    image: 'assets/images/backpack.svg',
    alt: 'Structured Minimal Backpack illustration',
  },
];

// ============================================================================
// Application State
// ============================================================================

/** @type {Record<string, number>} */
let cart = {};
let activeCategory = 'All Products';
let toastTimer = null;

// ============================================================================
// DOM Elements
// ============================================================================

const navToggle = document.getElementById('nav-toggle');
const primaryNav = document.getElementById('primary-nav');

const productGrid = document.getElementById('product-grid');
const productsStatus = document.getElementById('products-status');
const filterButtons = document.querySelectorAll('.filter-btn');

const cartOpenBtn = document.getElementById('cart-open-btn');
const cartCloseBtn = document.getElementById('cart-close-btn');
const cartDrawer = document.getElementById('cart-drawer');
const cartBackdrop = document.getElementById('cart-backdrop');
const cartBadge = document.getElementById('cart-badge');
const cartItemSummary = document.getElementById('cart-item-summary');
const cartItemsContainer = document.getElementById('cart-items');
const deliveryHintEl = document.getElementById('delivery-hint');
const cartSubtotalEl = document.getElementById('cart-subtotal');
const cartDeliveryEl = document.getElementById('cart-delivery');
const cartGrandTotalEl = document.getElementById('cart-grand-total');
const checkoutOpenBtn = document.getElementById('checkout-open-btn');

const checkoutDialog = document.getElementById('checkout-dialog');
const checkoutCloseBtn = document.getElementById('checkout-close-btn');
const checkoutCancelBtn = document.getElementById('checkout-cancel-btn');
const checkoutConfirmBtn = document.getElementById('checkout-confirm-btn');
const checkoutDoneBtn = document.getElementById('checkout-done-btn');
const checkoutReviewView = document.getElementById('checkout-review-view');
const checkoutSuccessView = document.getElementById('checkout-success-view');
const checkoutItemsList = document.getElementById('checkout-items');
const checkoutSubtotalEl = document.getElementById('checkout-subtotal');
const checkoutDeliveryEl = document.getElementById('checkout-delivery');
const checkoutGrandTotalEl = document.getElementById('checkout-grand-total');
const checkoutSuccessText = document.getElementById('checkout-success-text');

const toastLive = document.getElementById('toast-live');

// ============================================================================
// Utility Helpers
// ============================================================================

/**
 * Format a numeric amount in Indian Rupees using Intl formatting.
 * @param {number} amount
 * @returns {string}
 */
function formatCurrency(amount) {
  return amount.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
  });
}

/**
 * Show a brief non-intrusive status announcement.
 * @param {string} message
 */
function showToast(message) {
  if (!toastLive) return;
  toastLive.textContent = message;
  toastLive.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastLive.classList.remove('is-visible');
  }, 2200);
}

// ============================================================================
// LocalStorage Persistence
// ============================================================================

/**
 * Load and validate saved cart quantities from LocalStorage.
 */
function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cart = {};
      return;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      cart = {};
      return;
    }

    const sanitized = {};
    for (const [id, qty] of Object.entries(parsed)) {
      const productExists = PRODUCTS.some((product) => product.id === id);
      if (productExists && typeof qty === 'number' && Number.isInteger(qty) && qty > 0) {
        sanitized[id] = qty;
      }
    }
    cart = sanitized;
  } catch {
    cart = {};
  }
}

/**
 * Save the current cart object to LocalStorage.
 */
function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

// ============================================================================
// Core Cart Operations & Totals
// ============================================================================

/**
 * Resolve current cart entries into item objects paired with product details.
 * @returns {Array<{product: typeof PRODUCTS[number], quantity: number, lineTotal: number}>}
 */
function getCartEntries() {
  return Object.entries(cart)
    .map(([id, quantity]) => {
      const product = PRODUCTS.find((item) => item.id === id);
      if (!product || quantity <= 0) return null;
      return {
        product,
        quantity,
        lineTotal: product.price * quantity,
      };
    })
    .filter(Boolean);
}

/**
 * Calculate item count, subtotal, delivery fee, and grand total.
 * Delivery policy: Free for orders >= 1000, 49 below 1000, 0 when empty.
 */
function calculateTotals() {
  const entries = getCartEntries();

  const itemCount = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = entries.reduce((sum, entry) => sum + entry.lineTotal, 0);
  const deliveryFee =
    subtotal === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = subtotal + deliveryFee;

  return {
    entries,
    itemCount,
    subtotal,
    deliveryFee,
    grandTotal,
  };
}

/**
 * Add one unit of a product by ID to the cart.
 * @param {string} id
 */
function addToCart(id) {
  const product = PRODUCTS.find((item) => item.id === id);
  if (!product) return;

  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  showToast(`Added ${product.name} to cart`);
}

/**
 * Adjust a product's cart quantity by delta (+1 or -1).
 * Removes the item cleanly if quantity drops below 1.
 * @param {string} id
 * @param {number} delta
 */
function changeQuantity(id, delta) {
  if (!Object.hasOwn(cart, id)) return;

  const nextQuantity = cart[id] + delta;
  if (nextQuantity <= 0) {
    removeItem(id);
    return;
  }

  cart[id] = nextQuantity;
  saveCart();
  renderCart();
}

/**
 * Remove a product completely from the cart.
 * @param {string} id
 */
function removeItem(id) {
  if (!Object.hasOwn(cart, id)) return;

  delete cart[id];
  saveCart();
  renderCart();
}

// ============================================================================
// Product Catalogue Rendering & Filtering
// ============================================================================

/**
 * Render product cards dynamically for the selected category.
 * @param {string} category
 */
function renderProducts(category = activeCategory) {
  if (!productGrid) return;

  const visibleProducts =
    category === 'All Products'
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === category);

  productGrid.textContent = '';

  visibleProducts.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.productId = product.id;

    const media = document.createElement('div');
    media.className = 'product-media';

    const img = document.createElement('img');
    img.className = 'product-image';
    img.src = product.image;
    img.alt = product.alt;
    img.width = 400;
    img.height = 300;
    img.loading = 'lazy';
    media.appendChild(img);

    const body = document.createElement('div');
    body.className = 'product-body';

    const meta = document.createElement('div');
    meta.className = 'product-meta';

    const catEl = document.createElement('span');
    catEl.className = 'product-category';
    catEl.textContent = product.category;

    const priceEl = document.createElement('span');
    priceEl.className = 'product-price';
    priceEl.textContent = formatCurrency(product.price);

    meta.append(catEl, priceEl);

    const title = document.createElement('h3');
    title.className = 'product-title';
    title.textContent = product.name;

    const desc = document.createElement('p');
    desc.className = 'product-description';
    desc.textContent = product.description;

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn btn-primary add-to-cart-btn';
    addBtn.dataset.id = product.id;
    addBtn.textContent = 'Add to Cart';

    body.append(meta, title, desc, addBtn);
    card.append(media, body);
    productGrid.appendChild(card);
  });

  if (productsStatus) {
    const label = visibleProducts.length === 1 ? 'product' : 'products';
    productsStatus.textContent = `Showing ${visibleProducts.length} ${label}`;
  }
}

// ============================================================================
// Cart Drawer Rendering & Controls
// ============================================================================

/**
 * Render all cart items, empty state, badge counts, and totals.
 */
function renderCart() {
  const { entries, itemCount, subtotal, deliveryFee, grandTotal } = calculateTotals();

  if (cartBadge) {
    cartBadge.textContent = String(itemCount);
  }

  if (cartItemSummary) {
    cartItemSummary.textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
  }

  if (cartSubtotalEl) cartSubtotalEl.textContent = formatCurrency(subtotal);
  if (cartDeliveryEl) {
    cartDeliveryEl.textContent =
      subtotal > 0 && deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee);
  }
  if (cartGrandTotalEl) cartGrandTotalEl.textContent = formatCurrency(grandTotal);

  if (deliveryHintEl) {
    deliveryHintEl.classList.remove('is-free');
    if (subtotal === 0) {
      deliveryHintEl.textContent = '';
    } else if (subtotal >= FREE_DELIVERY_THRESHOLD) {
      deliveryHintEl.classList.add('is-free');
      deliveryHintEl.textContent = 'You unlocked free delivery on this order.';
    } else {
      const remaining = FREE_DELIVERY_THRESHOLD - subtotal;
      deliveryHintEl.textContent = `Add ${formatCurrency(remaining)} more for free delivery.`;
    }
  }

  if (checkoutOpenBtn) {
    checkoutOpenBtn.disabled = entries.length === 0;
  }

  if (!cartItemsContainer) return;
  cartItemsContainer.textContent = '';

  if (entries.length === 0) {
    const emptyBox = document.createElement('div');
    emptyBox.className = 'cart-empty';

    const emptyTitle = document.createElement('p');
    emptyTitle.className = 'cart-empty-title';
    emptyTitle.textContent = 'Your cart is empty';

    const emptyText = document.createElement('p');
    emptyText.className = 'cart-empty-text';
    emptyText.textContent = 'Explore everyday essentials from the catalogue to start your order.';

    const browseBtn = document.createElement('a');
    browseBtn.href = '#shop';
    browseBtn.className = 'btn btn-secondary';
    browseBtn.textContent = 'Browse Products';
    browseBtn.addEventListener('click', () => closeCartDrawer(false));

    emptyBox.append(emptyTitle, emptyText, browseBtn);
    cartItemsContainer.appendChild(emptyBox);
    return;
  }

  entries.forEach(({ product, quantity, lineTotal }) => {
    const row = document.createElement('article');
    row.className = 'cart-item';
    row.dataset.id = product.id;

    const thumb = document.createElement('img');
    thumb.className = 'cart-item-thumb';
    thumb.src = product.image;
    thumb.alt = product.alt;
    thumb.width = 72;
    thumb.height = 72;

    const info = document.createElement('div');
    info.className = 'cart-item-info';

    const top = document.createElement('div');
    top.className = 'cart-item-top';

    const titleWrap = document.createElement('div');
    const nameEl = document.createElement('h3');
    nameEl.className = 'cart-item-name';
    nameEl.textContent = product.name;

    const unitEl = document.createElement('p');
    unitEl.className = 'cart-item-unit';
    unitEl.textContent = `${formatCurrency(product.price)} each`;
    titleWrap.append(nameEl, unitEl);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-item-btn';
    removeBtn.dataset.action = 'remove';
    removeBtn.dataset.id = product.id;
    removeBtn.setAttribute('aria-label', `Remove ${product.name} from cart`);
    removeBtn.textContent = 'Remove';

    top.append(titleWrap, removeBtn);

    const controls = document.createElement('div');
    controls.className = 'cart-item-controls';

    const qtyGroup = document.createElement('div');
    qtyGroup.className = 'qty-group';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'qty-btn';
    decBtn.dataset.action = 'decrease';
    decBtn.dataset.id = product.id;
    decBtn.setAttribute('aria-label', `Decrease quantity of ${product.name}`);
    decBtn.textContent = '-';

    const qtyVal = document.createElement('span');
    qtyVal.className = 'qty-value';
    qtyVal.textContent = String(quantity);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'qty-btn';
    incBtn.dataset.action = 'increase';
    incBtn.dataset.id = product.id;
    incBtn.setAttribute('aria-label', `Increase quantity of ${product.name}`);
    incBtn.textContent = '+';

    qtyGroup.append(decBtn, qtyVal, incBtn);

    const lineTotalEl = document.createElement('span');
    lineTotalEl.className = 'cart-item-line-total';
    lineTotalEl.textContent = formatCurrency(lineTotal);

    controls.append(qtyGroup, lineTotalEl);
    info.append(top, controls);
    row.append(thumb, info);
    cartItemsContainer.appendChild(row);
  });
}

function openCartDrawer() {
  if (!cartDrawer || !cartBackdrop || !cartOpenBtn) return;
  cartBackdrop.hidden = false;
  cartDrawer.classList.add('is-open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  cartOpenBtn.setAttribute('aria-expanded', 'true');
  if (cartCloseBtn) cartCloseBtn.focus();
}

function closeCartDrawer(returnFocus = true) {
  if (!cartDrawer || !cartBackdrop || !cartOpenBtn) return;
  cartDrawer.classList.remove('is-open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  cartBackdrop.hidden = true;
  cartOpenBtn.setAttribute('aria-expanded', 'false');
  if (returnFocus) cartOpenBtn.focus();
}

// ============================================================================
// Checkout Preview Modal (<dialog>)
// ============================================================================

function openCheckoutDialog() {
  if (!checkoutDialog) return;
  const { entries, itemCount, subtotal, deliveryFee, grandTotal } = calculateTotals();
  if (entries.length === 0) return;

  if (checkoutReviewView) checkoutReviewView.hidden = false;
  if (checkoutSuccessView) checkoutSuccessView.hidden = true;

  if (checkoutItemsList) {
    checkoutItemsList.textContent = '';
    entries.forEach(({ product, quantity, lineTotal }) => {
      const li = document.createElement('li');
      li.className = 'checkout-item-row';

      const left = document.createElement('div');
      const nameSpan = document.createElement('div');
      nameSpan.className = 'checkout-item-name';
      nameSpan.textContent = product.name;

      const qtySpan = document.createElement('div');
      qtySpan.className = 'checkout-item-qty';
      qtySpan.textContent = `Qty: ${quantity} x ${formatCurrency(product.price)}`;
      left.append(nameSpan, qtySpan);

      const totalSpan = document.createElement('strong');
      totalSpan.textContent = formatCurrency(lineTotal);

      li.append(left, totalSpan);
      checkoutItemsList.appendChild(li);
    });
  }

  if (checkoutSubtotalEl) checkoutSubtotalEl.textContent = formatCurrency(subtotal);
  if (checkoutDeliveryEl) {
    checkoutDeliveryEl.textContent = deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee);
  }
  if (checkoutGrandTotalEl) checkoutGrandTotalEl.textContent = formatCurrency(grandTotal);
  if (checkoutSuccessText) {
    checkoutSuccessText.textContent = `Your demo order for ${itemCount} ${
      itemCount === 1 ? 'item' : 'items'
    } (${formatCurrency(grandTotal)}) is complete. No payment was taken and your cart is now cleared.`;
  }

  closeCartDrawer(false);
  checkoutDialog.showModal();
}

function confirmDemoOrder() {
  cart = {};
  saveCart();
  renderCart();

  if (checkoutReviewView) checkoutReviewView.hidden = true;
  if (checkoutSuccessView) checkoutSuccessView.hidden = false;
  if (checkoutDoneBtn) checkoutDoneBtn.focus();
}

// ============================================================================
// Mobile Navigation Controls
// ============================================================================

function closeMobileNav() {
  if (!primaryNav || !navToggle) return;
  primaryNav.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
}

function toggleMobileNav() {
  if (!primaryNav || !navToggle) return;
  const isOpen = primaryNav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
}

// ============================================================================
// Event Listeners & Initialization
// ============================================================================

if (navToggle && primaryNav) {
  navToggle.addEventListener('click', toggleMobileNav);
  primaryNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      closeMobileNav();
    }
  });
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeCategory = button.dataset.category || 'All Products';
    filterButtons.forEach((btn) => {
      const isMatch = btn === button;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    renderProducts(activeCategory);
  });
});

if (productGrid) {
  productGrid.addEventListener('click', (event) => {
    const btn = event.target.closest('.add-to-cart-btn');
    if (!btn) return;
    addToCart(btn.dataset.id);
  });
}

if (cartItemsContainer) {
  cartItemsContainer.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;

    const { action, id } = btn.dataset;
    if (!id) return;

    if (action === 'increase') changeQuantity(id, 1);
    else if (action === 'decrease') changeQuantity(id, -1);
    else if (action === 'remove') removeItem(id);
  });
}

if (cartOpenBtn) cartOpenBtn.addEventListener('click', openCartDrawer);
if (cartCloseBtn) cartCloseBtn.addEventListener('click', () => closeCartDrawer(true));
if (cartBackdrop) cartBackdrop.addEventListener('click', () => closeCartDrawer(true));
if (checkoutOpenBtn) checkoutOpenBtn.addEventListener('click', openCheckoutDialog);

if (checkoutDialog) {
  checkoutCloseBtn?.addEventListener('click', () => checkoutDialog.close());
  checkoutCancelBtn?.addEventListener('click', () => checkoutDialog.close());
  checkoutConfirmBtn?.addEventListener('click', confirmDemoOrder);
  checkoutDoneBtn?.addEventListener('click', () => checkoutDialog.close());

  checkoutDialog.addEventListener('close', () => {
    checkoutDialog.returnValue = '';
  });

  // Progressive enhancement fallback for browsers without closedby="any"
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outsideDialog = (event) => {
      const rect = checkoutDialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    checkoutDialog.addEventListener('pointerdown', (event) => {
      pressedOutside = outsideDialog(event);
    });
    checkoutDialog.addEventListener('pointerup', (event) => {
      if (pressedOutside && outsideDialog(event)) {
        checkoutDialog.close();
      }
    });
  }
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  if (checkoutDialog?.open) {
    return;
  }

  if (cartDrawer?.classList.contains('is-open')) {
    closeCartDrawer(true);
    return;
  }

  if (primaryNav?.classList.contains('is-open')) {
    closeMobileNav();
    navToggle?.focus();
  }
});

// Initialize storefront on load
loadCart();
renderProducts(activeCategory);
renderCart();
