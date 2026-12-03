const $ = (s) => document.querySelector(s);
const money = (n) => STORE.currency + n.toLocaleString("en-IN");
const icon = (cat) => (CATEGORIES.find((c) => c.id === cat) || {}).icon || "🏍️";
const waLink = (text) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

const ART = {
  helmets: '<path d="M20 62C18 35 36 20 56 20c20 0 30 18 28 38v12q0 6-6 6H34q-12 0-14-14z"/><path d="M52 40h32M52 40q-6 0-6 8v10q0 4 6 4h32"/>',
  jackets: '<path d="M38 18 24 26 10 62l12 4 6-18v36h44V48l6 18 12-4-14-36-14-8-12 12z"/><path d="M50 30v54M36 60h8M56 60h8"/>',
  gloves: '<path d="M30 82V54l-6-18q-2-6 4-6t6 6l4 10V24q0-6 5-6t5 6v20V20q0-6 5-6t5 6v24l2-18q1-5 6-4t3 6l-3 24 8-8q4-4 8 0t-2 10L68 72v10z"/><path d="M30 70h38"/>',
  shoes: '<path d="M34 16h24v36l24 10q6 3 6 10v8H26V66z"/><path d="M26 72h62M34 36h24"/>',
  pants: '<path d="M30 16h40l6 68H56l-6-40-6 40H24z"/><path d="M30 24h40M40 54h8"/>',
  accessories: '<circle cx="50" cy="52" r="30"/><path d="M26 66a26 26 0 0 1 48 0M50 52l14-14"/><circle cx="50" cy="52" r="3"/>',
};
const art = (cat) => `<svg class="art" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">${ART[cat] || ART.accessories}</svg>`;

let state = { cat: "all", brand: "all", q: "", sort: "default", sel: {} };
const ALL_BRANDS = [...new Set([...BRANDS, ...PRODUCTS.map((p) => p.brand)])].sort((a, b) => a.localeCompare(b));
const SP = STORE.showPrices;
$("#statBrands").textContent = ALL_BRANDS.length;
$("#statCats").textContent = CATEGORIES.length;
$("#statItems").textContent = PRODUCTS.length;
const pr = (n) => (SP ? " — " + money(n) : "");
if (!SP) { $("#sort").hidden = true; document.querySelector(".total").hidden = true; }
let basket = [];
try { basket = JSON.parse(localStorage.getItem("bz_basket") || "[]"); } catch (e) {}
const save = () => { try { localStorage.setItem("bz_basket", JSON.stringify(basket)); } catch (e) {} };

// ---------- static bits ----------
$("#heroWa").href = $("#floatWa").href = waLink("Hi Bikers Zone! I'd like to know more about your gear.");
$("#askWa").href = waLink("Hi Bikers Zone! Do you have this item in store?");
$("#bannerWa").href = $("#contactWa").href = waLink("Hi Bikers Zone! I need help choosing riding gear.");
$("#addr").textContent = STORE.address;
$("#hours").textContent = STORE.hours;
$("#phone").textContent = STORE.phone;
$("#phone").href = "tel:" + STORE.phone.replace(/\s/g, "");
$("#map").href = STORE.mapUrl;
$("#year").textContent = new Date().getFullYear();

// ---------- categories & chips ----------
$("#catGrid").innerHTML = CATEGORIES.map((c, i) => {
  const n = PRODUCTS.filter((p) => p.category === c.id).length;
  return `<div class="cat" data-cat="${c.id}"><div class="no">0${i + 1}</div><b>${c.name}</b><small>${n} pieces</small></div>`;
}).join("");
$("#catGrid").addEventListener("click", (e) => {
  const c = e.target.closest(".cat"); if (!c) return;
  state.cat = c.dataset.cat; render();
  $("#shop").scrollIntoView();
});

// ---------- brands ----------
$("#brandGrid").innerHTML = ALL_BRANDS.map((b) => {
  return `<div class="brand-tile" data-brand="${b}"><b>${b}</b></div>`;
}).join("");
$("#brandGrid").addEventListener("click", (e) => {
  const t = e.target.closest(".brand-tile"); if (!t) return;
  state.brand = t.dataset.brand; state.cat = "all"; render();
  $("#shop").scrollIntoView();
});
$("#brandSel").innerHTML = `<option value="all">All brands</option>` +
  ALL_BRANDS.map((b) => `<option value="${b}">${b}</option>`).join("");
$("#brandSel").addEventListener("change", (e) => { state.brand = e.target.value; render(); });

function renderChips() {
  $("#brandSel").value = state.brand;
  document.querySelectorAll(".brand-tile").forEach((t) => t.classList.toggle("active", t.dataset.brand === state.brand));
  const all = [{ id: "all", name: "All" }, ...CATEGORIES];
  $("#chips").innerHTML = all.map((c) =>
    `<button class="chip ${state.cat === c.id ? "active" : ""}" data-cat="${c.id}">${c.name}</button>`).join("");
}
$("#chips").addEventListener("click", (e) => {
  const c = e.target.closest(".chip"); if (!c) return;
  state.cat = c.dataset.cat; render();
});
$("#search").addEventListener("input", (e) => { state.q = e.target.value.toLowerCase(); render(); });
$("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });

// ---------- products ----------
function render() {
  renderChips();
  let list = PRODUCTS.filter((p) =>
    (state.cat === "all" || p.category === state.cat) &&
    (state.brand === "all" || p.brand === state.brand) &&
    (p.name + " " + p.brand + " " + p.category).toLowerCase().includes(state.q));
  if (SP && state.sort === "low") list.sort((a, b) => a.price - b.price);
  if (SP && state.sort === "high") list.sort((a, b) => b.price - a.price);

  $("#empty").hidden = list.length > 0;
  $("#grid").innerHTML = list.map((p) => {
    const sel = state.sel[p.id];
    return `<article class="card ${p.inStock ? "" : "oos"}" data-id="${p.id}">
      <div class="thumb">${art(p.category)}<img src="${p.image || "images/" + p.id + ".jpg"}" alt="${p.name}" loading="lazy" onerror="this.remove()">
        ${p.tag ? `<span class="badge">${p.tag}</span>` : ""}
        ${p.inStock ? "" : `<span class="badge out">Out of stock</span>`}
      </div>
      <div class="info">
        <span class="brand">${p.brand}</span>
        <h3>${p.name}</h3>
        ${SP ? `<div class="price">${money(p.price)}</div>` : ""}
        ${p.sizes.length ? `<div class="sizes">${p.sizes.map((s) =>
          `<button class="size ${sel === s ? "sel" : ""}" data-size="${s}">${s}</button>`).join("")}</div>` : ""}
        <div class="actions">
          <button class="btn add" data-act="add" ${p.inStock ? "" : "disabled"}>Add</button>
          <a class="btn wa" data-act="order" target="_blank" rel="noopener" ${p.inStock ? "" : 'style="pointer-events:none;opacity:.4"'}>Order</a>
        </div>
      </div></article>`;
  }).join("");
}

$("#grid").addEventListener("click", (e) => {
  const card = e.target.closest(".card"); if (!card) return;
  const p = PRODUCTS.find((x) => x.id === card.dataset.id);
  const sz = e.target.closest(".size");
  if (sz) { state.sel[p.id] = state.sel[p.id] === sz.dataset.size ? null : sz.dataset.size; render(); return; }
  if (e.target.closest("[data-act=add]")) {
    if (p.sizes.length && !state.sel[p.id]) return flash(card, "Pick a size first");
    addToBasket(p, state.sel[p.id]); flash(card, "Added ✓");
  }
});
// Direct "Order" = one-item WhatsApp message
$("#grid").addEventListener("mouseover", setOrderLinks);
$("#grid").addEventListener("touchstart", setOrderLinks, { passive: true });
function setOrderLinks(e) {
  const a = e.target.closest("[data-act=order]"); if (!a) return;
  const card = a.closest(".card"); const p = PRODUCTS.find((x) => x.id === card.dataset.id);
  const size = state.sel[p.id];
  a.href = waLink(`Hi Bikers Zone! I want to order:\n\n• ${p.name} (${p.id})${size ? " — Size " + size : ""}${pr(p.price)}\n\nIs it available?`);
}
$("#grid").addEventListener("click", (e) => {
  const a = e.target.closest("[data-act=order]"); if (!a) return;
  const card = a.closest(".card"); const p = PRODUCTS.find((x) => x.id === card.dataset.id);
  if (p.sizes.length && !state.sel[p.id]) { e.preventDefault(); flash(card, "Pick a size first"); return; }
  setOrderLinks(e);
});

function flash(card, msg) {
  const b = card.querySelector(".add"); const old = "Add"; b.textContent = msg;
  setTimeout(() => (b.textContent = old), 1200);
}

// ---------- basket ----------
function addToBasket(p, size) {
  const key = p.id + "|" + (size || "");
  const ex = basket.find((i) => i.key === key);
  if (ex) ex.qty++; else basket.push({ key, id: p.id, size: size || "", qty: 1 });
  save(); renderBasket();
}
function renderBasket() {
  const items = basket.map((i) => ({ ...i, p: PRODUCTS.find((p) => p.id === i.id) })).filter((i) => i.p);
  $("#basketCount").textContent = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.p.price * i.qty, 0);
  $("#basketTotal").textContent = money(total);
  $("#basketItems").innerHTML = items.length ? items.map((i) =>
    `<div class="line">
      <div class="t">${i.p.name}<small>${i.size ? "Size " + i.size : "&nbsp;"}${SP ? " · " + money(i.p.price) : ""}</small></div>
      <div class="qty"><button data-k="${i.key}" data-d="-1">−</button>${i.qty}<button data-k="${i.key}" data-d="1">+</button></div></div>`
  ).join("") : `<p class="none">Your list is empty.<br>Add items and send us one WhatsApp message.</p>`;

  const btn = $("#orderBtn");
  btn.classList.toggle("disabled", !items.length);
  const lines = items.map((i, n) => `${n + 1}. ${i.p.name} (${i.p.id})${i.size ? " — Size " + i.size : ""} × ${i.qty}${pr(i.p.price * i.qty)}`);
  btn.href = items.length ? waLink(`Hi Bikers Zone! I'd like to order:\n\n${lines.join("\n")}${SP ? `\n\nTotal approx: ${money(total)}` : ""}\n\nPlease confirm availability and price.`) : "#";
}
$("#basketItems").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-k]"); if (!b) return;
  const it = basket.find((i) => i.key === b.dataset.k);
  it.qty += +b.dataset.d;
  if (it.qty <= 0) basket = basket.filter((i) => i !== it);
  save(); renderBasket();
});
$("#clearBasket").onclick = () => { basket = []; save(); renderBasket(); };
const toggle = (open) => {
  $("#drawer").classList.toggle("open", open);
  $("#overlay").classList.toggle("show", open);
  $("#drawer").setAttribute("aria-hidden", !open);
};
$("#openBasket").onclick = () => toggle(true);
$("#closeBasket").onclick = $("#overlay").onclick = () => toggle(false);

render(); renderBasket();

// header appears only after scrolling past the top
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("show", window.scrollY > 80);
addEventListener("scroll", onScroll, { passive: true });
onScroll();
