export const categories = [
  "Headphones",
  "Sneakers",
  "Smartwatches",
  "Laptops",
] as const;
export type Category = (typeof categories)[number];
export const languages = ["Auto", "English", "हिन्दी", "తెలుగు"] as const;
export type Lang = 0 | 1 | 2;
export type Translation = [string, string, string];
export type Product = {
  variant: string;
  source: string;
  checked: string;
  priceType: "Listed" | "MRP";
  id: string;
  brand: string;
  name: string;
  category: Category;
  price: number;
  spec: string;
  tags: string[];
  pro: Translation;
  con: Translation;
};
// Every entry is a manually reviewed, dated India listing. See docs/catalog.md.
export const catalog: Product[] = [
  {
    id: "rockerz-plus-450-anc",
    brand: "boAt",
    name: "Rockerz Plus 450 ANC",
    category: "Headphones",
    variant: "Black Sabre",
    price: 2999,
    priceType: "Listed",
    checked: "2026-12-26",
    source: "https://www.boat-lifestyle.com/products/boat-rockerz-plus-450-anc",
    spec: "ANC · Bluetooth 6.0 · 40 mm",
    tags: ["travel", "music", "wireless", "battery", "gaming"],
    pro: [
      "Up to 80 h with noise cancellation off",
      "ANC बंद होने पर 80 घंटे तक",
      "ANC ఆఫ్‌లో 80 గంటల వరకు",
    ],
    con: [
      "Up to 57 h with ANC on",
      "ANC चालू होने पर 57 घंटे तक",
      "ANC ఆన్‌లో 57 గంటల వరకు",
    ],
  },
  {
    id: "fade-pro",
    brand: "PUMA",
    name: "Fade Pro",
    category: "Sneakers",
    variant: "310476_01 · Navy-Bluemazing",
    price: 5039,
    priceType: "Listed",
    checked: "2026-12-26",
    source: "https://in.puma.com/in/en/pd/pro-fade-running-shoes/310476",
    spec: "Mesh · 6 mm drop · Rubber",
    tags: ["running", "light", "fitness"],
    pro: [
      "Mesh upper and full rubber outsole",
      "मेश ऊपरी भाग और पूरी रबर सोल",
      "మెష్ అప్పర్, రబ్బరు సోల్",
    ],
    con: [
      "Designed for neutral road runners",
      "सड़क पर न्यूट्रल चाल वाले धावकों के लिए",
      "రోడ్డు మీద న్యూట్రల్ రన్నింగ్ కోసం",
    ],
  },
  {
    id: "bip-6",
    brand: "Amazfit",
    name: "Bip 6",
    category: "Smartwatches",
    variant: "Black",
    price: 8999,
    priceType: "Listed",
    checked: "2026-12-26",
    source: "https://in.amazfit.com/products/bip-6",
    spec: "1.97″ AMOLED · GPS · Bluetooth calls",
    tags: ["battery", "running", "fitness", "walking", "calling", "light"],
    pro: [
      "Up to 14 days of typical use",
      "सामान्य इस्तेमाल में 14 दिन तक",
      "సాధారణ వాడకంలో 14 రోజుల వరకు",
    ],
    con: [
      "Continuous GPS lasts up to 32 h",
      "लगातार GPS चलाने पर 32 घंटे तक",
      "నిరంతర GPS వాడకంలో 32 గంటల వరకు",
    ],
  },
  {
    id: "vivobook-15",
    brand: "ASUS",
    name: "Vivobook 15",
    category: "Laptops",
    variant: "X1504VAP-BQ1543WS",
    price: 79990,
    priceType: "Listed",
    checked: "2026-12-26",
    source:
      "https://in.store.asus.com/light-weight-laptop-asus-vivobook-15-x1504vap-bq1543ws.html",
    spec: "Core 5 120U · 16 GB RAM · 512 GB SSD",
    tags: ["study", "work", "coding", "travel"],
    pro: [
      "DDR5 memory expandable to 24 GB",
      "DDR5 मेमोरी 24 GB तक बढ़ा सकते हैं",
      "DDR5 మెమరీని 24 GB వరకు పెంచవచ్చు",
    ],
    con: [
      "Uses integrated Intel graphics",
      "इंटीग्रेटेड Intel ग्राफ़िक्स",
      "ఇంటిగ్రేటెడ్ Intel గ్రాఫిక్స్",
    ],
  },
  {
    id: "tune-520bt",
    brand: "JBL",
    name: "Tune 520BT",
    category: "Headphones",
    variant: "JBLT520BTBLK · Black",
    price: 2999,
    priceType: "Listed",
    checked: "2026-12-26",
    source: "https://in.jbl.com/JBLT520BTBLK.html",
    spec: "Bluetooth 5.3 · On-ear · 157 g",
    tags: ["study", "music", "wireless", "light", "calling"],
    pro: [
      "Foldable with up to 57 h playback",
      "फोल्डेबल और 57 घंटे तक प्लेबैक",
      "మడవచ్చు, 57 గంటల వరకు ప్లేబ్యాక్",
    ],
    con: [
      "Cushions rest on the ears",
      "कुशन कानों पर टिकते हैं",
      "కుషన్లు చెవుల మీద ఉంటాయి",
    ],
  },
  {
    id: "tune-770nc",
    brand: "JBL",
    name: "Tune 770NC",
    category: "Headphones",
    variant: "JBLT770NCBLU · Blue",
    price: 5499,
    priceType: "Listed",
    checked: "2026-12-26",
    source: "https://in.jbl.com/TUNE770NC.html",
    spec: "Adaptive ANC · Over-ear · 232 g",
    tags: ["study", "music", "wireless", "travel", "work"],
    pro: [
      "Adaptive noise cancellation for focus",
      "ध्यान के लिए अडैप्टिव नॉइज़ कैंसलेशन",
      "శబ్దాన్ని తగ్గించే అడాప్టివ్ ANC",
    ],
    con: [
      "Up to 44 h with ANC, 70 h without",
      "ANC के साथ 44, बिना ANC 70 घंटे तक",
      "ANC ఆన్‌లో 44, ఆఫ్‌లో 70 గంటల వరకు",
    ],
  },
  {
    id: "rockerz-425",
    brand: "boAt",
    name: "Rockerz 425",
    category: "Headphones",
    variant: "Black",
    price: 1399,
    priceType: "Listed",
    checked: "2026-12-26",
    source:
      "https://www.boat-lifestyle.com/products/rockerz-425-wireless-bluetooth-headphone",
    spec: "Bluetooth 5.2 · 40 mm · Dual pairing",
    tags: ["music", "wireless", "calling", "gaming"],
    pro: [
      "Pair two devices",
      "दो डिवाइस पेयर कर सकते हैं",
      "రెండు పరికరాలను జత చేయవచ్చు",
    ],
    con: [
      "Up to 25 h playback per charge",
      "एक चार्ज में 25 घंटे तक प्लेबैक",
      "ఒక ఛార్జ్‌తో 25 గంటల వరకు ప్లేబ్యాక్",
    ],
  },
  {
    id: "brace-walk",
    brand: "adidas",
    name: "Brace Walk",
    category: "Sneakers",
    variant: "IU6251 · Green",
    price: 2400,
    priceType: "Listed",
    checked: "2026-12-26",
    source: "https://www.adidas.co.in/brace-walk-shoes/IU6251.html",
    spec: "Men’s · Walking · Sportswear",
    tags: ["walking", "casual", "study"],
    pro: [
      "Walking shoe for everyday wear",
      "रोज़ाना पैदल चलने के लिए",
      "రోజువారీ నడక కోసం",
    ],
    con: [
      "Men’s sizing for this style",
      "इस मॉडल में पुरुषों के साइज़",
      "ఈ మోడల్‌లో పురుషుల సైజులు",
    ],
  },
  {
    id: "softride-frequence",
    brand: "PUMA",
    name: "Softride Frequence Street",
    category: "Sneakers",
    variant: "311727_01 · Black-Glacial Gray",
    price: 3359,
    priceType: "Listed",
    checked: "2026-12-26",
    source:
      "https://in.puma.com/in/en/pd/softride-frequence-street-running-shoes/311727",
    spec: "Textile · Rubber · Laces",
    tags: ["casual", "work", "study"],
    pro: [
      "Foam cushioning and rubber grip",
      "फोम कुशनिंग और रबर ग्रिप",
      "ఫోమ్ కుషనింగ్, రబ్బరు గ్రిప్",
    ],
    con: [
      "Regular width with medium cushioning",
      "सामान्य चौड़ाई और मध्यम कुशनिंग",
      "రెగ్యులర్ వెడల్పు, మోస్తరు కుషనింగ్",
    ],
  },
  {
    id: "wave-call-3",
    brand: "boAt",
    name: "Wave Call 3",
    category: "Smartwatches",
    variant: "Bold Black",
    price: 1199,
    priceType: "Listed",
    checked: "2026-12-26",
    source:
      "https://www.boat-lifestyle.com/products/wave-call-3-bluetooth-calling-smartwatch",
    spec: "1.83″ HD · IP68 · Bluetooth calls",
    tags: ["fitness", "calling"],
    pro: [
      "Wrist calls with a paired phone",
      "फ़ोन से जोड़कर कलाई से कॉल",
      "ఫోన్‌తో జత చేసి వాచ్ నుంచి కాల్స్",
    ],
    con: [
      "Charging takes up to 2 h",
      "चार्ज होने में 2 घंटे तक",
      "ఛార్జింగ్‌కు 2 గంటల వరకు",
    ],
  },
  {
    id: "active-2-square",
    brand: "Amazfit",
    name: "Active 2 Square",
    category: "Smartwatches",
    variant: "Black · Extra red strap",
    price: 13999,
    priceType: "Listed",
    checked: "2026-12-26",
    source: "https://in.amazfit.com/products/active-2-square",
    spec: "1.75″ AMOLED · GPS · Sapphire",
    tags: ["running", "fitness", "calling", "travel"],
    pro: [
      "Sapphire glass protects the screen",
      "स्क्रीन पर सैफायर ग्लास",
      "స్క్రీన్‌కు సఫైర్ గ్లాస్ రక్షణ",
    ],
    con: [
      "Up to 5 days under heavy use",
      "ज़्यादा इस्तेमाल पर 5 दिन तक",
      "అధిక వాడకంలో 5 రోజుల వరకు",
    ],
  },
  {
    id: "lunar-oasis",
    brand: "boAt",
    name: "Lunar Oasis",
    category: "Smartwatches",
    variant: "Olive Green",
    price: 2499,
    priceType: "Listed",
    checked: "2026-12-26",
    source:
      "https://www.boat-lifestyle.com/products/lunar-oasis-amoled-display-smartwatch",
    spec: "1.43″ AMOLED · IP68 · Bluetooth calls",
    tags: ["calling", "travel"],
    pro: [
      "Turn-by-turn directions on the watch",
      "घड़ी पर मोड़-दर-मोड़ रास्ता",
      "వాచ్‌పై మలుపుల వారీగా దారి సూచనలు",
    ],
    con: [
      "About 2 h to recharge",
      "चार्ज होने में लगभग 2 घंटे",
      "ఛార్జింగ్‌కు సుమారు 2 గంటలు",
    ],
  },
  {
    id: "vivobook-go-15",
    brand: "ASUS",
    name: "Vivobook Go 15",
    category: "Laptops",
    variant: "E1504FA-BQ5489WS",
    price: 47990,
    priceType: "Listed",
    checked: "2026-12-26",
    source:
      "https://in.store.asus.com/asus-vivobook-go-15-e1504fa-bq5489ws-amd-ryzen-student-laptop.html",
    spec: "Ryzen 3 · 8 GB RAM · 256 GB SSD",
    tags: ["study", "work", "light", "travel"],
    pro: [
      "15.6-inch Full HD screen at 1.63 kg",
      "1.63 किलो में 15.6 इंच फुल HD स्क्रीन",
      "1.63 కిలోల బరువు, 15.6 అంగుళాల ఫుల్ HD స్క్రీన్",
    ],
    con: ["8 GB onboard memory", "8 GB ऑनबोर्ड मेमोरी", "8 GB ఆన్‌బోర్డ్ మెమరీ"],
  },
  {
    id: "tuf-f16",
    brand: "ASUS",
    name: "TUF Gaming F16",
    category: "Laptops",
    variant: "FX607VB-RL087WS",
    price: 96990,
    priceType: "MRP",
    checked: "2026-12-26",
    source:
      "https://in.store.asus.com/gaming-laptop-asus-tuf-gaming-f16-fx607vb-rl087ws.html",
    spec: "RTX 3050A · 16 GB RAM · 512 GB SSD",
    tags: ["gaming", "editing", "coding", "work"],
    pro: [
      "Dedicated NVIDIA GPU and 144 Hz panel",
      "अलग NVIDIA GPU और 144 Hz स्क्रीन",
      "ప్రత్యేక NVIDIA GPU, 144 Hz స్క్రీన్",
    ],
    con: [
      "4 GB video memory and 2.2 kg weight",
      "4 GB वीडियो मेमोरी और 2.2 किलो वज़न",
      "4 GB వీడియో మెమరీ, 2.2 కిలోల బరువు",
    ],
  },
];
export const brands = [...new Set(catalog.map((p) => p.brand))];
export const specs = [
  "ANC",
  "On-ear",
  "Over-ear",
  "Bluetooth",
  "GPS",
  "AMOLED",
  "IP68",
  "Mesh",
  "Rubber",
  "8 GB RAM",
  "16 GB RAM",
  "RTX 3050A",
];
export const catalogName = "brand-snapshots-in";
export function checkedOn(p: Product) {
  const [year, month, day] = p.checked.split("-");
  return (
    day +
    " " +
    [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ][Number(month) - 1] +
    " " +
    year
  );
}
export const needsReview = (p: Product, now = Date.now()) =>
  now - Date.parse(p.checked + "T00:00:00+05:30") >= 30 * 86400000;
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const product = (id: string) => catalog.find((p) => p.id === id)!;
export const photo = (category: Category) =>
  "/art/" + categories.indexOf(category) + ".webp";
export const emptyFilters = { category: "", brand: "", spec: "", max: "" };
export type Filters = typeof emptyFilters;
export const matches = (p: Product, f: Filters) =>
  (!f.category || f.category === p.category) &&
  (!f.brand || f.brand === p.brand) &&
  (!f.spec || p.spec.includes(f.spec)) &&
  (!f.max || p.price <= Number(f.max));
export type Question = {
  query: string;
  history: string[];
  filters: Filters;
  language: (typeof languages)[number];
  style: "Friendly" | "Concise" | "Expert";
  cloud: boolean;
};
export type Answer = {
  text: string;
  ids: string[];
  lang: Lang;
  compare: boolean;
  source: string;
};
