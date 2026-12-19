# LUMÉA Skincare Website

A clean, professional and fully responsive skincare store website built with plain **HTML, CSS and JavaScript** (no frameworks, no installs needed).

## Features

- Fully responsive (desktop, tablet, phone)
- Working **hamburger menu** on mobile (slide-in panel, dark overlay, Shop dropdown accordion, closes on link tap, overlay tap or Esc key)
- Hero slider with arrows, dots, swipe on phones and auto-play
- Collections, best sellers carousel, reviews carousel
- Working **cart drawer** (add, plus/minus, remove, total) saved in the browser
- Wishlist hearts with counter
- Product **search**
- Draggable **before / after** photo comparison
- Newsletter form with email check
- Light animation only (loader, soft hero fade, small hover effects)

## Folder structure

```
LUMÉA SKINCARE/
├── index.html
├── README.md
├── assets/          <- put ALL your images here
├── css/
│   ├── style.css       (colors, fonts, layout, components)
│   ├── animation.css   (loader + small animations)
│   └── responsive.css  (tablet + mobile + hamburger menu)
└── js/
    └── app.js          (menu, slider, cart, search...)
```

## How to run

1. Open the folder in **VS Code**.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

(You can also just double-click `index.html`.)

## Images to add in `/assets`

Until you add them, the site shows soft cream placeholder boxes.

| File | Where it shows | Suggested size |
|------|----------------|----------------|
| `favicon.png` | Browser tab icon | 128 x 128 |
| `hero-1.jpg` | Hero slide 1 background (model on the right side) | 1920 x 800 |
| `hero-product.png` | Floating jar on slide 1 (transparent PNG) | 700 x 800 |
| `hero-2.jpg` | Hero slide 2 background | 1920 x 800 |
| `hero-3.jpg` | Hero slide 3 background | 1920 x 800 |
| `collection-cleanser.png` | Cleansers card | 300 x 340 |
| `collection-moisturizer.png` | Moisturizers card | 300 x 340 |
| `collection-serum.png` | Serums card | 300 x 340 |
| `collection-sunscreen.png` | Sunscreens card | 300 x 340 |
| `product-1.png` to `product-4.png` | Best seller products | 600 x 630 |
| `ingredients-bg.jpg` | "Powered by nature" big image | 900 x 600 |
| `ingredient-aloe.png`, `ingredient-vitc.png`, `ingredient-hyaluronic.png` | Small ingredient icons | 200 x 200 |
| `before.jpg`, `after.jpg` | Before / after slider (**same size and framing**) | 1200 x 750 |
| `customer-1.jpg` to `customer-3.jpg` | Review photos | 200 x 200 |
| `blog-1.jpg` to `blog-3.jpg` | Blog thumbnails | 800 x 500 |

Tip: use `.jpg` for photos and `.png` (transparent) for product cut-outs. Compress images (for example at squoosh.app) so the site loads fast.

## One screen per section (desktop)

On laptops and desktops each group of sections fills one screen and the page gently snaps to it:
Home, Collections + Best sellers, Why Luméa + Ingredients, Results + Reviews, Blog + Newsletter.
Each group is a `<div class="page">` in `index.html`. The rules are in section 16 at the bottom of `css/style.css`
(delete that block to turn it off). On tablets and phones sections flow normally so nothing gets cut off.

## Easy edits

### Change colors and fonts
Open `css/style.css`. Everything is controlled at the top inside `:root { ... }`.

```css
--green:  #1f4b2f;   /* main brand color */
--gold:   #a97c2f;   /* accent */
--cream:  #faf6ee;   /* page background */
```

Change a value once and it updates the whole site.

### Change or add a product
In `index.html`, find the **BEST SELLERS** section. Each product is one `<article class="product-card">`.

```html
<article class="product-card"
         data-id="cream"
         data-name="Hydrating Face Cream"
         data-price="14500"
         data-image="assets/product-1.png">
```

- `data-id` must be **unique** for each product
- `data-price` is a plain number (no ₦ and no comma)
- Also update the visible name, price text and image inside the card
- To add a product, copy a whole `<article>` block and change its values

### Change the cart currency, slider speed, or connect WhatsApp checkout
Open `js/app.js` and edit the `SETTINGS` block at the top:

```js
const SETTINGS = {
    currency: '₦',
    heroAutoplay: true,
    heroDelay: 6000,
    whatsappNumber: ''      // e.g. '2348012345678'
};
```

If you add a WhatsApp number (country code, no `+`), the **Checkout** button sends the cart as a WhatsApp order message.

### Change contact details
Search for `support@lumea.com` and `+234 701 234 5678` in `index.html` (footer) and replace them.

### Add or remove hero slides
Copy one `<article class="hero-slide">` block in `index.html`. Dots are created automatically.

### Turn animations down or off
- Open `css/animation.css` and delete the block you do not want.
- In `app.js`, set `heroAutoplay: false` to stop the slider changing by itself.
- Visitors who turned on "reduce motion" on their device get no animations automatically.

## About the mobile menu

- The menu switches to the hamburger at **900px** wide. The same number is in `css/responsive.css` (`@media (max-width: 900px)`) and `js/app.js` (`MOBILE_BREAKPOINT`). If you change one, change the other.
- Do not add `backdrop-filter` or `transform` to `.header` in the CSS, because it stops the fixed mobile menu from covering the full screen.

## Before you publish

- Replace the sample reviews, statistics (93%, 89%, 95%) and blog posts with real ones.
- Connect the newsletter form to your email service (see the `TODO` in `app.js`).
- Make sure before/after photos are real customer results used with permission.
- Host for free on **Netlify**, **Vercel** or **GitHub Pages** by uploading the folder.

Built with HTML5, CSS3 and vanilla JavaScript. Icons by Remix Icon, fonts by Google Fonts.