# Bikers Zone

- `site/` — static catalogue website (no build step). Order buttons open WhatsApp with a pre-filled message.
- `bot/` — WhatsApp chatbot (browse → pick size → confirm; owner gets the order). Uses the same `site/products.js`.

## 1. Website
Edit **`site/products.js`**: set your WhatsApp number (`STORE.whatsapp`, e.g. `919876543210`), address, hours, and products.
Add photos to `site/images/` and set `image: "images/xyz.jpg"`.

Preview: open `site/index.html`, or `npx serve site`.

Deploy free: drag the `site/` folder to Netlify Drop, or use Cloudflare Pages / GitHub Pages.

## 2. WhatsApp bot
Test locally in dry-run mode (prints messages instead of sending): `node bot/server.js`

Go live:
1. https://developers.facebook.com → create app → add **WhatsApp** product (Business type). You get a test number, a `PHONE_NUMBER_ID` and a token.
2. Create a permanent token (System User) → `WA_TOKEN`.
3. Host `bot/server.js` somewhere with HTTPS (Render, Railway, Fly.io; for local testing `npx ngrok http 3000`).
4. In Meta dashboard → WhatsApp → Configuration: Callback URL `https://YOUR-HOST/webhook`, Verify token = your `VERIFY_TOKEN`, subscribe to **messages**.
5. Env vars: `VERIFY_TOKEN`, `WA_TOKEN`, `PHONE_NUMBER_ID`, `OWNER_NUMBER` (your personal number, gets order alerts).
6. To use your real shop number, register it in WhatsApp Business Platform (it can't be in the regular WhatsApp app at the same time).

Notes: replies within 24h of a customer message are free-form; sessions are in-memory (reset on restart).

## Website ↔ bot
Website buttons use `wa.me` links: they work with the bot number or your normal WhatsApp. Set `STORE.whatsapp` to the bot's number so website orders land in the bot; the message text ("I want to order …") falls through to the bot's keyword search/menu.
