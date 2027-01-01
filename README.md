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

## Admin panel version (branch `admin-panel`)

The same site, served by a small Node.js server (no outside packages) with an admin panel at `/admin`.
From the admin panel the owner can change the business name, phone, WhatsApp number, email, address,
map, hours, service area, the text of all 11 services, and replace any of the 9 photos.

Edited content is saved in `data/content.json` and uploaded photos in `assets/img/uploads/`
(both stay on the server and are not in git). The static `assets/js/config.js` is only the starting point.

### Run it
    node server/set-password.js   # set the admin password (10+ characters)
    node server/server.js         # http://127.0.0.1:3000, admin at /admin

### Deploy on a VPS (Ubuntu, e.g. DigitalOcean $6 droplet)
Full step-by-step checklist: `DEPLOY.md`.

1. Install Node.js 18+ and Caddy (Ubuntu 24.04: `apt install nodejs caddy`).
2. `sudo useradd -r -m motorcity`, clone this repo to `/srv/motor-city-tow-recovery`, `git checkout admin-panel`,
   `sudo chown -R motorcity /srv/motor-city-tow-recovery`.
3. As that user: `node server/set-password.js`.
4. Copy `deploy/motorcity.service` to `/etc/systemd/system/`, then `sudo systemctl enable --now motorcity`.
5. Copy `deploy/Caddyfile` (already set to motorcitytow.city) to `/etc/caddy/Caddyfile`, `sudo systemctl reload caddy`.
6. Point the domain's A records (`@` and `www`) to the droplet's IP. Caddy sets up https on its own.
7. The branch already points canonical, `robots.txt`, `sitemap.xml` and `siteUrl` at https://motorcitytow.city/.

The sign-in cookie is marked Secure, so the admin panel only works over https
(for local testing over http, start the server with `SECURE_COOKIE=0`).
