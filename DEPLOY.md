# Go-live checklist (about 45 minutes once access is in)

Domain: `motorcitytow.city` (change below if the buyer bought another name).
Hosting: the buyer's DigitalOcean account, you as a team member.

## 0. Access check (5 min)
- [ ] DigitalOcean team invite accepted; you can see the buyer's team in the top-left team switcher.
- [ ] Namecheap: domain shows under **Domain List** via Share Access (needs DNS management rights).

## 1. Create the server (5 min)
In the buyer's team: **Create > Droplets**
- Region: New York or Toronto (closest to Detroit)
- Image: **Ubuntu 24.04 LTS**
- Size: Basic, Regular, **$6/mo** (1 GB RAM)
- Authentication: your SSH key
- Hostname: `motorcitytow`
Copy the droplet's IPv4 address.

## 2. Point the domain (5 min, then wait for DNS)
Namecheap > Domain List > the domain > **Advanced DNS**:
- Keep **Nameservers** on Namecheap BasicDNS (Domain tab).
- Delete the default parking records (URL Redirect for `@`, CNAME `www` to parkingpage).
- Add `A Record`, Host `@`, Value = droplet IP, TTL Automatic
- Add `A Record`, Host `www`, Value = droplet IP, TTL Automatic
Check with `dig +short motorcitytow.city` until it shows the IP.

## 3. Set up the server (15 min)
```bash
ssh root@DROPLET_IP
apt update && apt -y upgrade
apt -y install nodejs git caddy ufw        # Ubuntu 24.04 ships Node 18 and Caddy 2
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
useradd -r -m -d /srv/motorcity motorcity
git clone -b admin-panel https://github.com/mazhardev/motor-city-tow-recovery /srv/motor-city-tow-recovery
cd /srv/motor-city-tow-recovery
```

The branch already uses https://motorcitytow.city/ for the canonical link, sitemap, robots and settings.
If the buyer ends up with another domain, swap it everywhere first:
```bash
# only if the domain is NOT motorcitytow.city
NEW=example.com
sed -i "s#motorcitytow.city#$NEW#g" index.html robots.txt sitemap.xml assets/js/config.js deploy/Caddyfile
```

Set the admin password:
```bash
chown -R motorcity:motorcity /srv/motor-city-tow-recovery
sudo -u motorcity node server/set-password.js     # admin password, 10+ characters
```

Run it as a service and turn on https:
```bash
cp deploy/motorcity.service /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now motorcity
cp deploy/Caddyfile /etc/caddy/Caddyfile
systemctl reload caddy
```

## 4. Test (10 min)
- [ ] `https://motorcitytow.city` opens with the lock icon, and `www.` redirects to it
- [ ] Desktop and phone: menu, Call Now, map, WhatsApp form
- [ ] `/admin`: sign in, change the phone number, Save, refresh the site, see it change, change it back
- [ ] Replace one photo in the admin panel, check it on the site, then press "Use original"
- [ ] Send the buyer the site link, the admin link and the admin password (password in a private way, not in a public place)

## 5. Afterwards
- Put the real phone, email and WhatsApp number in through `/admin` when the buyer sends them.
- Backups: the only files that change are `data/` and `assets/img/uploads/`. Turn on DigitalOcean weekly backups ($1.20/mo) or copy those two folders.
- Update the code later: `cd /srv/motor-city-tow-recovery && sudo -u motorcity git pull && systemctl restart motorcity`
