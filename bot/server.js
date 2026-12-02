// Bikers Zone WhatsApp bot — WhatsApp Cloud API webhook (Node 18+, zero dependencies)
// Flow: hi -> menu -> category -> product -> size -> added to order -> confirm -> owner notified
const http = require("http");
const { STORE, CATEGORIES, PRODUCTS } = require("../site/products.js");

const {
  PORT = 3000,
  VERIFY_TOKEN = "change-me",       // any string; you type the same in Meta dashboard
  WA_TOKEN,                         // permanent access token from Meta
  PHONE_NUMBER_ID,                  // WhatsApp phone number ID from Meta
  OWNER_NUMBER = STORE.whatsapp,    // gets a copy of every confirmed order
} = process.env;

const money = (n) => STORE.currency + n.toLocaleString("en-IN");
const SP = STORE.showPrices;
const pr = (n, sep) => (SP ? sep + money(n) : "");
const sessions = new Map(); // phone -> { cart:[], pending:{productId} }
const sess = (id) => sessions.get(id) || sessions.set(id, { cart: [], pending: null }).get(id);

// ---------- WhatsApp send helpers ----------
async function send(to, payload) {
  if (!WA_TOKEN || !PHONE_NUMBER_ID) return console.log("[dry-run] ->", to, JSON.stringify(payload));
  const r = await fetch(`https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${WA_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, ...payload }),
  });
  if (!r.ok) console.error("Send failed:", r.status, await r.text());
}
const text = (to, body) => send(to, { type: "text", text: { body } });
const buttons = (to, body, btns) => send(to, { type: "interactive", interactive: {
  type: "button", body: { text: body },
  action: { buttons: btns.slice(0, 3).map(([id, title]) => ({ type: "reply", reply: { id, title: title.slice(0, 20) } })) } } });
const list = (to, body, button, rows) => send(to, { type: "interactive", interactive: {
  type: "list", body: { text: body },
  action: { button, sections: [{ title: "Options", rows: rows.slice(0, 10).map(([id, title, description]) =>
    ({ id, title: title.slice(0, 24), ...(description ? { description: description.slice(0, 72) } : {}) })) }] } } });

// ---------- conversation steps ----------
const mainMenu = (to) => list(to,
  `Welcome to *${STORE.name}* 🏍️\nRiding gear & accessories. What would you like to do?`, "Open menu", [
    ["menu_shop", "Browse gear", "Helmets, jackets, gloves & more"],
    ["menu_cart", "My order", "View / confirm your items"],
    ["menu_store", "Store info", "Address & timings"],
    ["menu_human", "Talk to a person", "Chat with our team"],
  ]);

const showCategories = (to) => list(to, "Pick a category 👇", "Categories",
  CATEGORIES.map((c) => ["cat_" + c.id, `${c.icon} ${c.name}`, `${PRODUCTS.filter((p) => p.category === c.id).length} items`]));

const showProducts = (to, catId) => {
  const items = PRODUCTS.filter((p) => p.category === catId && p.inStock);
  if (!items.length) return text(to, "Nothing in stock here right now. Type *menu* to go back.");
  return list(to, `${CATEGORIES.find((c) => c.id === catId).name} — tap to pick`, "Products",
    items.map((p) => ["prod_" + p.id, p.name, `${p.brand}${pr(p.price, " · ")}`]));
};

const showProduct = (to, p) => {
  sess(to).pending = p.id;
  if (p.sizes.length)
    return list(to, `*${p.name}*\n${p.brand}${pr(p.price, " · ")}\n\nChoose your size:`, "Sizes",
      p.sizes.map((s) => ["size_" + s, "Size " + s]));
  return addToCart(to, p, "");
};

function addToCart(to, p, size) {
  const s = sess(to);
  const ex = s.cart.find((i) => i.id === p.id && i.size === size);
  if (ex) ex.qty++; else s.cart.push({ id: p.id, size, qty: 1 });
  s.pending = null;
  return buttons(to, `✅ Added *${p.name}*${size ? " (Size " + size + ")" : ""}`, [
    ["menu_shop", "Add more"], ["menu_cart", "View order"], ["confirm", "Confirm order"]]);
}

const cartLines = (cart) => cart.map((i, n) => {
  const p = PRODUCTS.find((x) => x.id === i.id);
  return `${n + 1}. ${p.name}${i.size ? " — Size " + i.size : ""} × ${i.qty}${pr(p.price * i.qty, " — ")}`;
});
const cartTotal = (cart) => cart.reduce((t, i) => t + PRODUCTS.find((x) => x.id === i.id).price * i.qty, 0);

function showCart(to) {
  const { cart } = sess(to);
  if (!cart.length) return buttons(to, "Your order is empty.", [["menu_shop", "Browse gear"]]);
  return buttons(to, `🛒 *Your order*\n\n${cartLines(cart).join("\n")}${SP ? `\n\nTotal: *${money(cartTotal(cart))}*` : ""}`, [
    ["confirm", "Confirm order"], ["menu_shop", "Add more"], ["clear", "Clear"]]);
}

async function confirm(to) {
  const { cart } = sess(to);
  if (!cart.length) return showCart(to);
  const summary = `${cartLines(cart).join("\n")}${SP ? `\n\nTotal: ${money(cartTotal(cart))}` : ""}`;
  await text(to, `🎉 Thanks! Your order request is received:\n\n${summary}\n\nOur team will message you shortly to confirm availability, payment and pickup/delivery.`);
  await text(OWNER_NUMBER, `🔔 *New order request*\nFrom: +${to}\n\n${summary}`);
  sessions.delete(to);
}

// ---------- router ----------
async function handle(msg) {
  const from = msg.from;
  const s = sess(from);
  let id = "", body = "";
  if (msg.type === "interactive") id = (msg.interactive.list_reply || msg.interactive.button_reply).id;
  else if (msg.type === "text") body = msg.text.body.trim().toLowerCase();
  else return text(from, "Sorry, I can only read text for now. Type *menu* to start.");

  if (id.startsWith("cat_")) return showProducts(from, id.slice(4));
  if (id.startsWith("prod_")) return showProduct(from, PRODUCTS.find((p) => p.id === id.slice(5)));
  if (id.startsWith("size_") && s.pending) return addToCart(from, PRODUCTS.find((p) => p.id === s.pending), id.slice(5));
  if (id === "menu_shop") return showCategories(from);
  if (id === "menu_cart") return showCart(from);
  if (id === "confirm") return confirm(from);
  if (id === "clear") { s.cart = []; return text(from, "Order cleared. Type *menu* to start again."); }
  if (id === "menu_store") return text(from, `📍 ${STORE.address}\n🕒 ${STORE.hours}\n📞 ${STORE.phone}\n🗺️ ${STORE.mapUrl}`);
  if (id === "menu_human") {
    await text(OWNER_NUMBER, `🙋 Customer +${from} wants to talk to a person.`);
    return text(from, "Sure! Someone from our team will reply here shortly 🙂");
  }

  // free-text: keyword search, else greeting/menu
  if (body && !["hi", "hello", "hey", "menu", "start"].includes(body)) {
    const hits = PRODUCTS.filter((p) => p.inStock && (p.name + p.brand + p.category).toLowerCase().includes(body)).slice(0, 10);
    if (hits.length) return list(from, `Found ${hits.length} match(es) for "${body}":`, "Results",
      hits.map((p) => ["prod_" + p.id, p.name, `${p.brand}${pr(p.price, " · ")}`]));
  }
  return mainMenu(from);
}

// ---------- webhook server ----------
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (req.method === "GET" && url.pathname === "/webhook") {
    const ok = url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === VERIFY_TOKEN;
    res.writeHead(ok ? 200 : 403).end(ok ? url.searchParams.get("hub.challenge") : "Forbidden");
    return;
  }
  if (req.method === "POST" && url.pathname === "/webhook") {
    let raw = ""; for await (const c of req) raw += c;
    res.writeHead(200).end("ok"); // ack fast
    try {
      const value = JSON.parse(raw).entry?.[0]?.changes?.[0]?.value;
      for (const m of value?.messages || []) await handle(m);
    } catch (e) { console.error(e); }
    return;
  }
  res.writeHead(200).end("Bikers Zone bot running");
}).listen(PORT, () => console.log(`Bot listening on :${PORT}  (${WA_TOKEN ? "LIVE" : "dry-run mode"})`));
