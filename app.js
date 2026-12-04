const $ = (s) => document.querySelector(s);
const money = (n) => STORE.currency + n.toLocaleString("en-IN");
const waLink = (text) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;
const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || id;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const SP = STORE.showPrices;
const ALL_BRANDS = [...new Set([...BRANDS, ...PRODUCTS.map((p) => p.brand)])].sort((a, b) => a.localeCompare(b));
const ART = {
  helmets: '<path d="M20 62C18 35 36 20 56 20c20 0 30 18 28 38v12q0 6-6 6H34q-12 0-14-14z"/><path d="M52 40h32M52 40q-6 0-6 8v10q0 4 6 4h32"/>',
  jackets: '<path d="M38 18 24 26 10 62l12 4 6-18v36h44V48l6 18 12-4-14-36-14-8-12 12z"/><path d="M50 30v54M36 60h8M56 60h8"/>',
  gloves: '<path d="M30 82V54l-6-18q-2-6 4-6t6 6l4 10V24q0-6 5-6t5 6v20V20q0-6 5-6t5 6v24l2-18q1-5 6-4t3 6l-3 24 8-8q4-4 8 0t-2 10L68 72v10z"/><path d="M30 70h38"/>',
  shoes: '<path d="M34 16h24v36l24 10q6 3 6 10v8H26V66z"/><path d="M26 72h62M34 36h24"/>',
  pants: '<path d="M30 16h40l6 68H56l-6-40-6 40H24z"/><path d="M30 24h40M40 54h8"/>',
  accessories: '<circle cx="50" cy="52" r="30"/><path d="M26 66a26 26 0 0 1 48 0M50 52l14-14"/><circle cx="50" cy="52" r="3"/>',
};
const art = (cat) => `<svg class="art" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ART[cat] || ART.accessories}</svg>`;
const photo = (p, cls = "ph") =>
  `<img class="${cls}" src="${esc(p.image || "images/" + p.id + ".jpg")}" alt="${esc(p.name)} by ${esc(p.brand)}" loading="lazy" decoding="async" onerror="this.remove()">`;

let state = { cat: "all", brand: "all", q: "", sort: "default" };

// ---------- WhatsApp message ----------
function enquiryText(p, size) {
  const lines = ["Hi Bikers Zone! I'd like to enquire about:", "", `• ${p.name}`, `• Brand: ${p.brand}`, `• Category: ${catName(p.category)}`, `• Code: ${p.id}`];
  if (size) lines.push(`• Size: ${size}`);
  else if (p.sizes.length) lines.push(`• Sizes shown: ${p.sizes.join(", ")}`);
  if (SP) lines.push(`• Price: ${money(p.price)}`);
  lines.push("", p.inStock ? "Is it available in store?" : "Is it coming back in stock?");
  return lines.join("\n");
}

// ---------- static bits ----------
const general = waLink("Hi Bikers Zone! I'd like to know more about your riding gear.");
["#heroWa", "#floatWa", "#navWa"].forEach((s) => ($(s).href = general));
$("#contactWa").href = general;
$("#askWa").href = waLink("Hi Bikers Zone! Do you have this item in store?");
$("#addr").textContent = STORE.address;
$("#hours").textContent = STORE.hours;
$("#phone").textContent = STORE.phone;
$("#phone").href = "tel:" + STORE.phone.replace(/\s/g, "");
$("#map").href = STORE.mapUrl;
$("#year").textContent = new Date().getFullYear();
if (typeof CREDITS === "string") $("#credits").textContent = CREDITS;
if (!SP) $("#sort").hidden = true;

// ---------- header turns solid after the first scroll ----------
const nav = $("#nav");
const onScroll = () => nav.classList.toggle("solid", window.scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- product items (open the detail view, enquire on WhatsApp) ----------
const shortDesc = (p) => p.desc || `${p.brand} ${catName(p.category).toLowerCase()}.`;
function cardHTML(p, cls = "") {
  return `<article class="card ${cls} ${p.inStock ? "" : "oos"}" data-id="${p.id}">
    <a class="card-link" href="#product=${encodeURIComponent(p.id)}" aria-label="View ${esc(p.name)}">
      <div class="thumb">${art(p.category)}${photo(p)}
        ${p.tag ? `<span class="badge">${esc(p.tag)}</span>` : ""}
        ${p.inStock ? "" : `<span class="badge out">Sold out</span>`}
      </div>
      <div class="info">
        <span class="brand">${esc(p.brand)}</span>
        <h3>${esc(p.name)}</h3>
        <p class="desc">${esc(shortDesc(p))}</p>
        ${SP ? `<span class="price">${money(p.price)}</span>` : ""}
      </div>
    </a>
    <a class="enq" data-enquire target="_blank" rel="noopener" href="${waLink(enquiryText(p))}">${p.inStock ? "Enquire on WhatsApp" : "Ask for restock"}</a>
  </article>`;
}

// ---------- collections index & brands ----------
$("#catGrid").innerHTML = CATEGORIES.map((c, i) => {
  const n = PRODUCTS.filter((p) => p.category === c.id).length;
  return `<li><button class="cat" data-cat="${c.id}"><span class="no">0${i + 1}</span><b>${esc(c.name)}</b><small>${n} ${n === 1 ? "piece" : "pieces"}</small></button></li>`;
}).join("");
function goCat(id) { state.cat = id; state.brand = "all"; state.q = ""; $("#search").value = ""; render(); }
$("#catGrid").addEventListener("click", (e) => {
  const c = e.target.closest(".cat"); if (!c) return;
  goCat(c.dataset.cat); $("#shop").scrollIntoView();
});
document.querySelectorAll(".step").forEach((a) => a.addEventListener("click", () => goCat(a.dataset.cat)));

$("#brandGrid").innerHTML = ALL_BRANDS.map((b) => `<button class="brand-tile" data-brand="${esc(b)}">${esc(b)}</button>`).join("");
$("#brandGrid").addEventListener("click", (e) => {
  const t = e.target.closest(".brand-tile"); if (!t) return;
  state.brand = state.brand === t.dataset.brand ? "all" : t.dataset.brand; state.cat = "all"; render();
  if (state.brand !== "all") $("#shop").scrollIntoView();
});
$("#brandSel").innerHTML = `<option value="all">All brands</option>` + ALL_BRANDS.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join("");
$("#brandSel").addEventListener("change", (e) => { state.brand = e.target.value; render(); });
$("#search").addEventListener("input", (e) => { state.q = e.target.value.toLowerCase().trim(); render(); });
$("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
$("#chips").addEventListener("click", (e) => {
  const c = e.target.closest(".chip"); if (!c) return;
  state.cat = c.dataset.cat; render();
});

// ---------- render ----------
const hot = (p) => p.featured || p.tag === "Best Seller" || p.tag === "New";
const FEATURED = PRODUCTS.filter((p) => p.image).sort((a, b) => hot(b) - hot(a)).slice(0, 3);
$("#featuredGrid").innerHTML = FEATURED.map((p, i) => cardHTML(p, "f" + (i + 1))).join("");
if (!FEATURED.length) $("#featured").hidden = true;

function render() {
  $("#brandSel").value = state.brand;
  document.querySelectorAll(".brand-tile").forEach((t) => t.classList.toggle("active", t.dataset.brand === state.brand));
  const all = [{ id: "all", name: "All" }, ...CATEGORIES];
  $("#chips").innerHTML = all.map((c) => `<button class="chip ${state.cat === c.id ? "active" : ""}" data-cat="${c.id}" aria-pressed="${state.cat === c.id}">${esc(c.name)}</button>`).join("");

  const list = PRODUCTS.filter((p) =>
    (state.cat === "all" || p.category === state.cat) &&
    (state.brand === "all" || p.brand === state.brand) &&
    (p.name + " " + p.brand + " " + catName(p.category)).toLowerCase().includes(state.q));
  if (SP && state.sort === "low") list.sort((a, b) => a.price - b.price);
  if (SP && state.sort === "high") list.sort((a, b) => b.price - a.price);

  $("#count").textContent = `${list.length} ${list.length === 1 ? "product" : "products"}`;
  $("#empty").hidden = list.length > 0;
  $("#grid").innerHTML = list.map((p) => cardHTML(p)).join("");
}

// ---------- product detail (hash route: #product=H001) ----------
const sheet = $("#sheet"), overlay = $("#overlay");
let current = null, size = "", lastFocus = null;

function paintLink() { $("#sheetWa").href = waLink(enquiryText(current, size)); }

function showSheet(p) {
  current = p; size = "";
  $("#sheetMedia").innerHTML = art(p.category) + photo(p, "");
  $("#sheetBrand").textContent = p.brand;
  $("#sheetTitle").textContent = p.name;
  $("#sheetTags").innerHTML = (p.tag ? `<span class="hot">${esc(p.tag)}</span>` : "") + `<span>${esc(catName(p.category))}</span><span>${p.inStock ? "In store" : "Sold out"}</span>`;
  $("#sheetPrice").hidden = !SP; if (SP) $("#sheetPrice").textContent = money(p.price);
  $("#sheetDesc").textContent = p.desc || `${p.name} from ${p.brand}. Come into the store to see it in person, or enquire on WhatsApp to check size and availability.`;
  $("#sheetSizesWrap").hidden = !p.sizes.length;
  $("#sheetSizes").innerHTML = p.sizes.map((s) => `<button class="size" data-size="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join("");
  $("#sheetFacts").innerHTML = [["Category", catName(p.category)], ["Brand", p.brand], ["Code", p.id], ["Availability", p.inStock ? "In store" : "Sold out, ask for restock"]]
    .map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
  $("#sheetWa").textContent = p.inStock ? "Enquire on WhatsApp" : "Ask for restock on WhatsApp";
  paintLink();
  if (!sheet.classList.contains("open")) lastFocus = document.activeElement;
  sheet.classList.add("open"); overlay.classList.add("show");
  sheet.setAttribute("aria-hidden", "false"); document.body.classList.add("locked");
  sheet.scrollTop = 0; $("#sheetClose").focus({ preventScroll: true });
}
function hideSheet() {
  if (!sheet.classList.contains("open")) return;
  sheet.classList.remove("open"); overlay.classList.remove("show");
  sheet.setAttribute("aria-hidden", "true"); document.body.classList.remove("locked");
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
function closeSheet() {
  if (/^#product=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  hideSheet();
}
function route() {
  const m = location.hash.match(/^#product=(.+)$/);
  const p = m && PRODUCTS.find((x) => x.id === decodeURIComponent(m[1]));
  if (p) showSheet(p); else hideSheet();
}
$("#sheetSizes").addEventListener("click", (e) => {
  const b = e.target.closest(".size"); if (!b) return;
  size = size === b.dataset.size ? "" : b.dataset.size;
  document.querySelectorAll("#sheetSizes .size").forEach((x) => { const on = x.dataset.size === size; x.classList.toggle("sel", on); x.setAttribute("aria-pressed", on); });
  paintLink();
});
$("#sheetClose").addEventListener("click", closeSheet);
overlay.addEventListener("click", closeSheet);
addEventListener("keydown", (e) => {
  if (!sheet.classList.contains("open")) return;
  if (e.key === "Escape") closeSheet();
  if (e.key === "Tab") {
    const f = [...sheet.querySelectorAll("button, a[href]")].filter((x) => !x.hidden && x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
addEventListener("hashchange", route);

render();
route();
