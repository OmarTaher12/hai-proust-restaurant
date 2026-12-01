# Hai Proust Restaurant

Hai Proust Restaurant is a fast, responsive Arabic-first (RTL) restaurant website for a broasted chicken and burger restaurant in Shibin El Kom, Menoufia, Egypt. The site presents the full menu, product details, offers, a shopping cart, and a WhatsApp ordering flow, together with a built-in admin dashboard that manages the website content. The brand keeps a warm red-and-gold visual identity.

The website and the dashboard share a single browser-based data layer (LocalStorage + IndexedDB), so any change made in the dashboard is reflected on the main website automatically — even when both pages are already open in separate tabs of the same browser.

## Technologies Used

- HTML5
- CSS3 with custom responsive layouts, CSS Grid, Flexbox, and RTL support
- Vanilla JavaScript (ES5-compatible browser code), no frameworks
- LocalStorage for the shared menu, settings, delivery areas, offers, cart, and theme
- IndexedDB for uploaded product/offer image files
- Browser `storage` events and a custom event for real-time cross-tab synchronization
- Local product photography and brand assets

No framework, package installation, or build step is required.

## Main Website Features

- Arabic RTL menu with category navigation and live search
- Product cards with a universal responsive image system
- Product detail pages with image tilt interaction and quantity selection
- Shopping cart with size selection, quantity controls, delivery area selection, and order validation
- WhatsApp order message generation
- Light and dark themes
- Responsive layouts for phones, tablets, laptops, and large desktop screens
- Horizontal category navigation on small screens
- Accessible buttons, form labels, and safe-area-aware fixed cart bar

## Admin Dashboard Features

The dashboard (`admin.html`) is the content management system for the main website. It requires login and provides:

- Product (item) management: create, edit, delete, show/hide, and reorder items
- Category (section) management: create, edit, delete, and reorder categories
- Bulk price change by percentage, with a preview and undo
- Offers management: create, edit, delete, activate/hide, and reorder offers
- Delivery areas management: create, edit, enable/disable, and reorder areas
- Settings: WhatsApp order number and general delivery fee
- Product and offer image uploads (stored in IndexedDB)
- Logout

Dashboard changes are saved to the shared LocalStorage database and appear on the main website automatically.

## Project Structure

```text
.
├── index.html                        # Main website (default entry point)
├── admin.html                        # Admin dashboard (CMS for the website)
├── storage.js                        # Shared LocalStorage + IndexedDB data layer
├── logo.png                          # Brand logo used by the site
├── Muscular Chicken Badge Logo.png   # Additional brand asset
├── package.json                      # Minimal project metadata; no runtime dependencies
├── .gitignore
├── README.md
└── public/
    └── images/
        └── products/                 # Product photographs
```

## Running Locally

No installation is required, but the pages must be served from the same origin
(same protocol, hostname, and port) so that LocalStorage, IndexedDB, and cross-tab
synchronization work correctly. Use a local development server rather than opening
the files directly with `file://`.

From the project root, run:

```bash
python -m http.server 8000
```

Then open:

```text
Main website:  http://localhost:8000/index.html
Dashboard:     http://localhost:8000/admin.html
```

Open the dashboard in a second tab of the same browser to see changes appear on the
main website in real time.

## Data and Synchronization

- Both pages use the same shared data layer in `storage.js` and the same storage keys.
- Default data is created only when LocalStorage is empty; existing saved data is never
  overwritten on reload.
- Corrupted or missing data is handled gracefully with safe fallbacks.
- Changes made in one tab are detected in other tabs through the browser `storage` event;
  same-tab updates are handled through a shared application state and a custom event.
- Uploaded images are stored in IndexedDB and referenced from the shared product data, so
  they remain available after refreshing either page.

Note: LocalStorage and IndexedDB are isolated by origin and browser. Data does not
synchronize between different devices or different browsers.

## Security

This is a static, LocalStorage-based project without a backend. The dashboard login is
local/demo protection only and is not production-grade security. No credentials, API keys,
access tokens, database credentials, or private keys are stored in this repository, and no
`.env` or secret files are committed.

## Deployment

The project is a static website. Deploy the repository contents to any static host,
including GitHub Pages, Netlify, Vercel, or a standard web server. The entry point is
`index.html`.