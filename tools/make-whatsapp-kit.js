// Run: node tools/make-whatsapp-kit.js  -> writes whatsapp-kit.md (paste into WhatsApp Business app)
const fs = require("fs");
const { STORE, CATEGORIES, PRODUCTS } = require("../site/products.js");
const money = (n) => STORE.currency + n.toLocaleString("en-IN");

const priceList = (cat) => {
  const items = PRODUCTS.filter((p) => p.category === cat.id && p.inStock);
  return `${cat.icon} *${cat.name.toUpperCase()}*\n` + items.map((p) =>
    `• ${p.name} (${p.brand})${STORE.showPrices ? " — " + money(p.price) : ""}${p.sizes.length ? " | Sizes: " + p.sizes.join(", ") : ""}`).join("\n");
};

const menu = CATEGORIES.map((c, i) => `${i + 1}️⃣ ${c.name}`).join("\n");

const out = `# WhatsApp Business setup kit for ${STORE.name}
(Generated from site/products.js — re-run \`node tools/make-whatsapp-kit.js\` after changing products.)

## Step 1 — Install "WhatsApp Business" (free) and use your shop number
Settings → Business tools

## Step 2 — Greeting message  (Business tools → Greeting message → Send to everyone)
Hi! 👋 Welcome to *${STORE.name}* 🏍️
Helmets, jackets, gloves, boots, riding pants & accessories.

Reply with a number to see what we have:
${menu}

To order, send: *item name + size*. We'll confirm availability and pickup/delivery.
📍 ${STORE.address}
🕒 ${STORE.hours}

## Step 3 — Away message  (Business tools → Away message)
Thanks for messaging ${STORE.name}! We're closed right now (${STORE.hours}). We'll reply as soon as we open 🙏

## Step 4 — Quick replies  (Business tools → Quick replies)
Create one per category. Shortcut → message. Customer chats "/" and picks it, or you type it.

${CATEGORIES.map((c, i) => `### Shortcut: /${c.id}\n${priceList(c)}\n\n_To order reply with item + size._`).join("\n\n")}

### Shortcut: /order
Great choice! 🙌 Please confirm:
1. Item & size
2. Pickup from store or delivery? (If delivery: full address + pincode)
3. Payment: UPI / Cash on pickup
We'll confirm total and availability right away.

### Shortcut: /address
📍 ${STORE.address}
🕒 ${STORE.hours}
🗺️ ${STORE.mapUrl}

## Step 5 — Catalogue (shows photos + prices inside WhatsApp)
Business tools → Catalogue → Add product. Add photo, name, price, description. Up to 500 items, free.
Customers can browse it from your profile and add items to a cart that arrives as a message.

## Step 6 — Labels (optional)
Create labels: New order · Awaiting payment · Paid · Delivered, to track orders by hand.

## Step 7 — Link website to it
In site/products.js set \`whatsapp\` to this shop number. Website "Order" buttons then land in this chat.
`;
fs.writeFileSync(__dirname + "/../whatsapp-kit.md", out);
console.log("Wrote whatsapp-kit.md");
