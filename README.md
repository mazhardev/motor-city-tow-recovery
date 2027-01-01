# Motor City Tow & Recovery - website

One-page website for a 24/7 towing and roadside assistance company in Detroit, Michigan.
Plain HTML, CSS and JavaScript, no build step. Hosted on GitHub Pages.

## Change business details

Everything that changes per business lives in **`assets/js/config.js`**:
business name, slogan, phone, email, address, hours, service area, map location and the contact form address.

**Phone:** (313) 683-9994 (from the client). **Email:** none yet (hidden until the professional email is set up). WhatsApp uses the phone number until the client confirms it. Address: 15305 Schoolcraft St, Detroit, MI 48227.

The page title and description in the `<head>` of `index.html` also mention the name and city
for search engines; update them if the business name changes.

## Contact form

Pressing **Send Request** (with the WhatsApp icon) opens WhatsApp (the app on phones, WhatsApp Web on computers) with the visitor's
request already typed, addressed to `whatsappNumber` in `config.js`. The visitor then presses send in WhatsApp.
It uses the phone number, (313) 683-9994, until the client confirms their WhatsApp number.

## Files

- `index.html` - the page
- `assets/css/styles.css` - styles (layout follows the client's reference style; black / white / charcoal palette, logo blue as accent)
- `assets/js/config.js` - business details
- `assets/js/main.js` - menu, form, map and search engine data
- `assets/img/` - logo and photos supplied by the client
- `robots.txt`, `sitemap.xml` - basic SEO
