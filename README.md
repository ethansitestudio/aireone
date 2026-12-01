# Aire One Heating & Cooling: website redesign

A static, 49-page redesign of [aireone.com](https://aireone.com), built by Ethan Site Studio.

- Clean URLs that match the current aireone.com addresses (e.g. `/product-groups/furnaces/`, `/locations/newmarket-aurora-keswick-stouffville-king-city/`)
- `.htaccess` / `_redirects`: 301s for older addresses
- No build step or dependencies: HTML, one CSS file, one JS file, SVG artwork

## Before going live
1. **Forms:** set `FORM_ENDPOINT` at the top of `assets/js/site.js` (WordPress/Gravity Forms endpoint, Formspree, etc.). Until it's set, forms open a pre-filled email to the selected branch.
2. **Logo & photos:** `assets/img/logo.svg` is a text wordmark placeholder; illustrations in `assets/img/*.svg` can be swapped for real job photos using the same filenames.
3. **Blog, shop, terms and privacy** stay on the existing WordPress site and are linked.
4. `404.html` uses root-absolute paths (`/assets/…`), so it's styled only when the site is served from a domain root.
