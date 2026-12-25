# T&T Music Academy

A multi-page website for a Lagos-based music academy — course listings, a downloadable resource shop with a working cart, and a dedicated page for the academy's Zgold children's ministry.

Built with plain HTML, CSS, and vanilla JavaScript (no frameworks, no build step).

## Features

- **Home / About / Classes / Zgold** — static content pages sharing one responsive layout system
- **Shop** — product & course catalog rendered from JS data, with live category/instrument/difficulty filtering
- **Cart** — add to cart, adjust quantities, remove items; state persisted in `localStorage`
- **Checkout** — Flutterwave, in test mode. A serverless function prices and signs each order, and a second one confirms the payment with Flutterwave against that signed order, so the browser never decides what something costs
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
├── payment.html             Checkout
├── Zgold.html                Zgold ministry page
├── css/
│   ├── style.css               Shared stylesheet
│   └── zgold.css                Zgold's own look
├── js/
│   ├── cart.js                 Cart state, mobile nav toggle (loaded on every page)
│   ├── catalog.js               Products, prices and order totals (shared with the payment functions)
│   ├── main.js                  Courses + rendering
│   ├── payment.js                Checkout form + order summary
│   └── zgold.js                   Plays Zgold's videos
└── images/                        Site photos
```

## Running locally

No build tools required — serve the folder with any static file server, for example:

```bash
python -m http.server 8000
```

then open `http://localhost:8000/index.html`. (Opening the HTML files directly via `file://` also works for most pages.)

## Notes

- Products and courses with no photo show a branded icon tile. To add one, put it in `images/instruments` and set the item's `image` in `js/catalog.js` or `js/main.js`.
- The violin and drum photos are by [Dan Gold](https://unsplash.com/photos/YW9cBl03LmE) and [Coppa Cover](https://unsplash.com/photos/3_7sKYTknyw) on Unsplash. The others are the academy's own.
- Paid orders are emailed through [Resend](https://resend.com) when `RESEND_API_KEY` and `ORDERS_EMAIL` (where they go) are set in Netlify. Without them, orders still show in Flutterwave.
- Payments need `FLUTTERWAVE_SECRET_KEY` set in Netlify. It is only ever read by the functions in `netlify/functions`, never by the pages.
- Change the shop's prices and the VAT rate in `js/catalog.js` only; the pages and the payment functions both read them from there.
- Payment tests: `node --test` (Node 20 or newer, nothing to install).
