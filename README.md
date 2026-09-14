# T&T Music Academy

A multi-page website for a Lagos-based music academy — course listings, a downloadable resource shop with a working cart, and a dedicated page for the academy's Zgold children's ministry.

Built with plain HTML, CSS, and vanilla JavaScript (no frameworks, no build step).

## Features

- **Home / About / Classes / Zgold** — static content pages sharing one responsive layout system
- **Shop** — product & course catalog rendered from JS data, with live category/instrument/difficulty filtering
- **Cart** — add to cart, adjust quantities, remove items; state persisted in `localStorage`
- **Checkout** — a UI-only demo flow (subtotal/tax/total, form validation) that does not process real payments
- **Responsive** — mobile nav with a hamburger toggle, breakpoints at 992px / 768px / 576px

## Tech stack

- HTML5 / CSS3 (custom properties, Grid & Flexbox, no framework)
- Vanilla JavaScript (`js/main.js`, `js/cart.js`, `js/payment.js`)
- [Font Awesome](https://fontawesome.com/) for icons, [Google Fonts](https://fonts.google.com/) (Poppins + Inter) for type

## Project structure

```
├── index.html          Home
├── about.html           About / instructors
├── shop.html             Resource shop (filterable products + featured courses)
├── classes.html           Live & on-demand classes
├── cart.html               Shopping cart
├── payment.html             Demo checkout
├── Zgold.html                Zgold ministry page
├── css/style.css              Shared stylesheet
├── js/
│   ├── cart.js                 Cart state, mobile nav toggle (loaded on every page)
│   ├── main.js                  Product/course catalog + rendering
│   └── payment.js                Checkout form + order summary
└── images/                        Site photos
```

## Running locally

No build tools required — serve the folder with any static file server, for example:

```bash
python -m http.server 8000
```

then open `http://localhost:8000/index.html`. (Opening the HTML files directly via `file://` also works for most pages.)

## Notes

- Products/courses that don't have a real photo yet render as branded icon tiles instead of a broken image — swap in real photos by adding an `<img>` back into the relevant card templates in `js/main.js` / `classes.html`.
- The checkout page is a front-end prototype only; wiring it to a real payment provider (Paystack, Flutterwave, Stripe, etc.) is a natural next step.
