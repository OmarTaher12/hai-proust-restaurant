# Hai Proust Restaurant

Hai Proust Restaurant is a fast, responsive Arabic-first restaurant website for a broasted chicken and burger restaurant in Shibin El Kom, Menoufia, Egypt. The site presents the full menu, product details, offers, cart, and WhatsApp ordering flow while preserving a warm red-and-gold visual identity.

## Technologies Used

- HTML5
- CSS3 with custom responsive layouts, CSS Grid, Flexbox, and RTL support
- Vanilla JavaScript (ES5-compatible browser code)
- Local product photography and brand assets
- Optional Supabase REST integration for menu, settings, areas, and offers
- LocalStorage for cart persistence and theme preference

No framework, package installation, or build step is required.

## Main Features

- Arabic RTL menu with category navigation and live search
- Product cards with a universal responsive image system
- Product detail pages with image tilt interaction and quantity selection
- Shopping cart with size selection, quantity controls, delivery area selection, and order validation
- WhatsApp order message generation
- Light and dark themes
- Responsive layouts for phones, tablets, laptops, and large desktop screens
- Horizontal category navigation on small screens
- Accessible buttons, form labels, and safe-area-aware fixed cart bar

## Project Structure

```text
.
├── index (2).html                  # Complete website application
├── logo.png                        # Brand logo used by the site
├── Muscular Chicken Badge Logo.png # Additional brand asset
├── package.json                    # Minimal project metadata; no runtime dependencies
├── .gitignore
├── README.md
└── public/
    └── images/
        └── products/               # Product photographs, including the seven replaced images
```

## Running Locally

No installation is required.

### Option 1: Open directly

Open `index (2).html` in a modern browser.

### Option 2: Serve locally

From the project root, run:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/index%20(2).html
```

A local server is recommended so browser storage and relative asset loading behave consistently.

## Environment Variables

No environment variables are required for the static site to run.

The optional Supabase connection is configured in the browser through `window.APP_CONFIG` in `index (2).html`. Do not commit real keys. If Supabase is enabled later, use placeholders such as:

```text
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-public-anon-key
```

The repository intentionally contains an empty `window.APP_CONFIG` object and no private credentials.

## Deployment

The project is a static website. Deploy the repository contents to any static host, including GitHub Pages, Netlify, Vercel, or a standard web server. The entry point is `index (2).html`.