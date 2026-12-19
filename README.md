# NOVA STORE — Mini E-Commerce Application

**Tagline:** *Everyday essentials. Elevated.*

A complete, responsive frontend mini e-commerce storefront built with **HTML5**, **CSS3**, and **Vanilla JavaScript** for **InternCircle Project 05 (Full Stack Web Development)**.

**Live Demo:** https://swaedz06.github.io/MINI-ECOMMERCE/

> **Frontend Demonstration Notice:** NOVA STORE is strictly a client-side educational storefront demonstration. No real payments, customer accounts, backend databases, or real order fulfillment take place.

---

## Features

- **Dynamic Product Catalogue**: Renders 10 fictional lifestyle and desk accessory products from a central JavaScript data array (`PRODUCTS`).
- **Category Filtering**: Interactive filter controls for **All Products**, **Tech Accessories**, **Desk Essentials**, **Lifestyle**, and **Accessories** with `aria-pressed` states and live product counts.
- **Interactive Shopping Cart Drawer**:
  - Slide-over panel triggered from the header cart button with live item badge count.
  - Increment (`+`), decrement (`-`), and **Remove** controls per line item.
  - Line totals formatted in INR (`toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`).
  - Friendly empty-cart view with a direct link back to the catalogue.
  - Closes via the Close button, `Escape` key, or backdrop click.
- **Automated Delivery Policy Calculation**:
  - Empty cart: ₹0.00 delivery fee
  - Subtotal below ₹1,000: ₹49.00 flat delivery fee
  - Subtotal of ₹1,000 or more: Free delivery
- **Persistent Cart (`LocalStorage`)**: Automatically saves cart quantities under `novaStoreCart` and restores them across page refreshes, with `try / catch` validation for corrupted data.
- **Native HTML `<dialog>` Demo Checkout Preview**:
  - Displays an itemized order summary, subtotal, delivery fee, and grand total.
  - Clearly displays `DEMO CHECKOUT – NO PAYMENT WILL BE TAKEN`.
  - Requests no card numbers, CVV, bank details, or UPI credentials.
  - Confirming the demo order shows a local confirmation screen, clears the cart, and syncs `LocalStorage`.
- **Responsive & Accessible Design**: Tested across `360px`, `390px`, `768px`, and `1280px` viewports with a mobile breakpoint below `700px`, keyboard focus management, semantic landmarks, and `prefers-reduced-motion` support.

---

## Technologies Used

- **HTML5**: Semantic document structure and native `<dialog>` modal element
- **CSS3**: Design tokens via CSS custom properties, CSS Grid, Flexbox, responsive media queries, and reduced-motion rules
- **Vanilla JavaScript (ES6+)**: Array methods (`map`, `filter`, `find`, `reduce`), DOM rendering with `textContent`, event delegation, and Web `localStorage`

---

## Verified Interface Views (Screenshots)

Visual checks were captured and inspected locally in Chrome across desktop and mobile viewports covering:
- **Desktop Storefront (`1280 × 900`)**: Hero section, category filter bar, 3-column product catalogue grid, and About/Delivery policy section.
- **Mobile Storefront (`360 × 800`)**: Stacked single-column product cards, hamburger menu drawer, and mobile cart header badge.
- **Cart Drawer**: Item thumbnails, `+`/`-` quantity controls, line totals, free delivery threshold message, and live subtotal/delivery/grand total breakdown.
- **Checkout Preview Modal (`<dialog>`)**: `DEMO CHECKOUT – NO PAYMENT WILL BE TAKEN` label, itemized order summary, and local order confirmation state.

---

## Folder Structure

```text
MINI-ECOMMERCE/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    └── images/
        ├── backpack.svg
        ├── desk-lamp.svg
        ├── desk-organizer.svg
        ├── headphones.svg
        ├── hero-essentials.svg
        ├── keyboard.svg
        ├── laptop-stand.svg
        ├── mouse.svg
        ├── notebook.svg
        ├── speaker.svg
        └── travel-bottle.svg
```

---

## How to Run Locally

1. Open or download the `MINI-ECOMMERCE` project directory.
2. Start a lightweight static HTTP server inside `D:\Projects\MINI-ECOMMERCE`:

```bash
python -m http.server 8000
```

3. Open `http://localhost:8000` in your browser (or open `index.html` directly).

---

## How Shopping Cart, LocalStorage & Demo Checkout Work

### 1. Shopping Cart & `reduce()` Calculations
Cart state is stored in memory as an object keyed by product ID (`{ "nova-notebook": 2 }`) rather than array indices, ensuring item references never shift when filtering products. `calculateTotals()` joins `Object.entries(cart)` with `PRODUCTS` using `.map()`, `.find()`, and `.filter()`, then uses `.reduce()` to sum total item counts and the INR subtotal before applying the delivery fee threshold (`>= ₹1,000` for free delivery, `₹49` under `₹1,000`, `₹0` when empty).

### 2. LocalStorage Persistence
Every mutation (`addToCart`, `changeQuantity`, `removeItem`, and order confirmation) calls `saveCart()`, which serializes `cart` via `JSON.stringify(cart)` into `localStorage` under the key `novaStoreCart`. On startup, `loadCart()` reads the string with `JSON.parse()` inside a `try / catch` block and verifies each key against `PRODUCTS` and positive integer quantities so corrupted storage data never crashes the app.

### 3. Native `<dialog>` Checkout Preview
Clicking **Proceed to Checkout** populates the summary list and opens `#checkout-dialog` with `showModal()`, letting the browser handle focus containment, background inertness, `Escape` dismissal, and backdrop styling cleanly without collecting payment details.

---

## Future Improvements

- Product search input and price sorting (`Low to High` / `High to Low`)
- Quantity selector directly on product cards
- Product detail quick-view modal with specs
- Multi-theme (dark/light) toggle
