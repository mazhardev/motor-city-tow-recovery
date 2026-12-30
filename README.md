# Motor City Tow & Recovery - website

One-page website for a 24/7 towing and roadside assistance company in Detroit, Michigan.
Plain HTML, CSS and JavaScript, no build step. Hosted on GitHub Pages.

## Change business details

Everything that changes per business lives in **`assets/js/config.js`**:
business name, slogan, phone, email, address, hours, service area, map location and the contact form address.

**Still placeholders (waiting on the client):** phone number and email. Address: 15305 Schoolcraft St, Detroit, MI 48227.

The page title and description in the `<head>` of `index.html` also mention the name and city
for search engines; update them if the business name changes.

## Contact form

By default the form opens the visitor's email app with the request filled in, addressed to the email in `config.js`.
To receive submissions directly instead, create a free form (for example on Formspree) and paste its URL into
`formEndpoint` in `config.js`.

## Files

- `index.html` - the page
- `assets/css/styles.css` - styles (layout follows the client's reference style; black / white / charcoal palette, logo blue as accent)
- `assets/js/config.js` - business details
- `assets/js/main.js` - menu, form, map and search engine data
- `assets/img/` - logo and photos supplied by the client
- `robots.txt`, `sitemap.xml` - basic SEO
