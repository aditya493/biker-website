// ====== EDIT THIS FILE TO MANAGE YOUR CATALOGUE ======
// image: path to a photo, e.g. "images/H001.jpg" (leave "" for the line-art placeholder).
// Photos in assets/img/ are licensed stand-ins (credits in the footer) — replace them with your own shop photos.
// inStock: false shows "Out of stock"
const STORE = {
  name: "Bikers Zone",
  whatsapp: "918618472859", // country code + number, no + or spaces
  address: "Jamshetty Complex, Naganahalli Cross, near Zest Club and Resort, next to Mr Chai, Kalaburagi (Gulbarga), Karnataka 585102",
  hours: "Mon–Sun · 10:00 AM – 9:00 PM",
  phone: "+91 86184 72859",
  mapUrl: "https://www.google.com/maps/dir//Bikers+Zone,+Jamshetty+complex,+Naganahalli+cross,+near+zest+club+and+resort,+next+to+mr+chai,+Kalaburagi,+Karnataka+585102/@17.2889149,76.8144292,15z/data=!3m1!4b1!4m8!4m7!1m0!1m5!1m1!1s0x3bc8c166c6576c8f:0x525ae3f03dd7a177!2m2!1d76.8354096!2d17.3009977?hl=en",
  currency: "₹",
  showPrices: false, // set true to show prices on the site, bot and WhatsApp kit
};

// Brands shown in the "Brands We Carry" block (edit freely; remove any you don't stock).
// Brands used in PRODUCTS are added automatically.
const BRANDS = [
  "Alpinestars", "Arai", "Cardo", "Dainese", "LS2", "Motul",
  "Royal Enfield", "Rynox", "Shoei", "Steelbird", "Studds", "Vega",
];

const CATEGORIES = [
  { id: "helmets", name: "Helmets", icon: "⛑️" },
  { id: "jackets", name: "Riding Jackets", icon: "🧥" },
  { id: "gloves", name: "Gloves", icon: "🧤" },
  { id: "shoes", name: "Boots", icon: "🥾" },
  { id: "pants", name: "Riding Pants", icon: "👖" },
  { id: "accessories", name: "Accessories", icon: "🔧" },
];

const PRODUCTS = [
  { id: "H001", category: "helmets", name: "Falcon Full-Face Helmet", brand: "Steelbird", price: 3499, sizes: ["M", "L", "XL"], tag: "Best Seller", image: "assets/img/photo-f19019577-960.jpg", desc: "Full-face shell with a clear anti-fog visor and a comfortable removable liner.", inStock: true },
  { id: "H002", category: "helmets", name: "Aero Flip-Up Helmet", brand: "Vega", price: 4299, sizes: ["M", "L", "XL"], tag: "", image: "", desc: "Flip-up front for easy chats at the fuel stop, full protection on the move.", inStock: true },
  { id: "H003", category: "helmets", name: "Trail Dual-Sport Helmet", brand: "LS2", price: 5199, sizes: ["L", "XL"], tag: "New", image: "", desc: "Peaked dual-sport shape with ventilation for dusty trails and tarmac.", inStock: true },
  { id: "J001", category: "jackets", name: "Urban Armoured Riding Jacket", brand: "Rynox", price: 6999, sizes: ["M", "L", "XL", "XXL"], tag: "Best Seller", image: "assets/img/photo-f104519017-960.jpg", desc: "Armoured city jacket in tough leather with adjustable fit.", inStock: true },
  { id: "J002", category: "jackets", name: "Monsoon Waterproof Jacket", brand: "Alpinestars", price: 5499, sizes: ["L", "XL"], tag: "", image: "assets/img/photo-f80506678-500.jpg", desc: "Waterproof shell with removable armour for monsoon commutes.", inStock: true },
  { id: "J003", category: "jackets", name: "Classic Leather Jacket", brand: "Royal Enfield", price: 8999, sizes: ["M", "L"], tag: "", image: "", desc: "Classic leather cut with a timeless look. Currently sold out.", inStock: false },
  { id: "G001", category: "gloves", name: "Pro Armoured Gloves", brand: "Alpinestars", price: 1899, sizes: ["M", "L", "XL"], tag: "", image: "assets/img/photo-f3267333-500.jpg", desc: "Leather gloves with knuckle armour and a secure wrist strap.", inStock: true },
  { id: "G002", category: "gloves", name: "Summer Mesh Gloves", brand: "Rynox", price: 1199, sizes: ["S", "M", "L"], tag: "New", image: "", desc: "Light mesh gloves that keep your hands cool on hot days.", inStock: true },
  { id: "S001", category: "shoes", name: "Touring Riding Boots", brand: "Dainese", price: 7499, sizes: ["8", "9", "10", "11"], tag: "", image: "assets/img/photo-f22494375-960.jpg", desc: "Touring boots with ankle protection and an oil-resistant sole.", inStock: true },
  { id: "S002", category: "shoes", name: "Street Riding Shoes", brand: "Alpinestars", price: 3299, sizes: ["7", "8", "9", "10"], tag: "Best Seller", image: "", desc: "Street-style riding shoes you can wear all day off the bike.", inStock: true },
  { id: "P001", category: "pants", name: "Armoured Riding Pants", brand: "Rynox", price: 4599, sizes: ["30", "32", "34", "36"], tag: "", image: "", desc: "Riding pants with knee and hip armour and a comfortable fit.", inStock: true },
  { id: "P002", category: "pants", name: "Riding Denim Jeans", brand: "Royal Enfield", price: 3299, sizes: ["30", "32", "34"], tag: "New", image: "", desc: "Everyday denim with protective lining for daily rides.", inStock: true },
  { id: "A001", category: "accessories", name: "Phone Mount with Charger", brand: "Royal Enfield", price: 899, sizes: [], tag: "Best Seller", image: "", desc: "Secure phone mount with fast USB charging for the handlebar.", inStock: true },
  { id: "A002", category: "accessories", name: "Tank Bag 15L", brand: "Rynox", price: 2499, sizes: [], tag: "", image: "assets/img/photo-f646007-960.jpg", desc: "15 litre tank bag with a magnetic base and a clear map pocket.", inStock: true },
  { id: "A003", category: "accessories", name: "Bluetooth Helmet Intercom", brand: "Cardo", price: 6999, sizes: [], tag: "", image: "", desc: "Bluetooth intercom for calls, music and rider-to-rider talk.", inStock: true },
  { id: "A004", category: "accessories", name: "Chain Lube & Cleaner Kit", brand: "Motul", price: 799, sizes: [], tag: "", image: "", desc: "Chain lube and cleaner to keep your drivetrain smooth.", inStock: true },
];

const CREDITS = "Photographs: hero via Unsplash; product photos via Wikimedia Commons by A7N8X (CC BY-SA 3.0), ajay_suresh (CC BY 2.0), kreativgarasch (CC0), Thermos (CC BY-SA 4.0), Ocdp (CC BY-SA 3.0), Unknown author (CC BY-SA 3.0).";

if (typeof module !== "undefined") module.exports = { STORE, CATEGORIES, PRODUCTS, BRANDS, CREDITS };
