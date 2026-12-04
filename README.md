# Bikers Zone

Catalogue website for Bikers Zone, Kalaburagi. Customers browse gear and order on WhatsApp.

## Structure
```
index.html, styles.css, app.js   the website (static, no build step)
products.js                      store details, brands and products — edit this
images/                          hero.jpg + your own product photos (H001.jpg, J001.jpg ...)
assets/img/                      licensed stand-in photos (credits in the footer; replace with shop photos)
tools/                           make-whatsapp-kit.js -> whatsapp-kit.md (WhatsApp Business setup text)
bot/                             optional WhatsApp Cloud API bot (not used by the website)
.nojekyll                        tells GitHub Pages to serve files as-is
```

## Deploy on GitHub Pages
1. Push to GitHub (`main` branch).
2. Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → Save.
3. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

All paths are relative, so it works under the `/<repo-name>/` sub-path. For a custom domain add it under Settings → Pages.

## Updating the site
- **Store details / brands / products:** edit `products.js`. `showPrices: false` hides prices; set `true` to show them.
- **Design:** black + racing red (tokens at the top of `styles.css`). No cart or checkout; every product has an Enquire on WhatsApp button with a prefilled message.
- **Product photos:** add `images/<product id>.jpg` (e.g. `H001.jpg`). No code change needed; missing photos show a line-art placeholder.
- Commit and push — Pages redeploys automatically.
- After changing `products.js`, optionally regenerate the WhatsApp text: `node tools/make-whatsapp-kit.js`.

## WhatsApp
The site uses `wa.me` links to the number in `products.js` (`STORE.whatsapp`). The simplest "bot" is the free WhatsApp Business app — see `tools/whatsapp-kit.md` for ready-to-paste greeting, away message and quick replies.

The `bot/` folder is an optional Cloud API chatbot (needs hosting + Meta setup); run `node bot/server.js` for a dry-run test.
