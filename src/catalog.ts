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
type Product = {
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
// Fictional fixtures. No merchant feeds, ratings, inventory or links.
export const catalog: Product[] = [
  {
    id: "h1",
    brand: "Aural",
    name: "Halo",
    category: "Headphones",
    price: 3499,
    spec: "ANC · 32 h",
    tags: ["travel", "music", "wireless", "anc", "commute"],
    pro: [
      "Cancels background noise on commutes",
      "सफ़र में बाहरी शोर कम करता है",
      "ప్రయాణంలో బయట శబ్దాన్ని తగ్గిస్తుంది",
    ],
    con: ["No wired input", "वायर्ड इनपुट नहीं है", "వైర్‌తో వాడలేరు"],
  },
  {
    id: "s1",
    brand: "Pace",
    name: "Drift",
    category: "Sneakers",
    price: 2799,
    spec: "Mesh · 245 g",
    tags: ["running", "light", "gym", "fitness"],
    pro: [
      "Light mesh for everyday runs",
      "रोज़ की दौड़ के लिए हल्की जाली",
      "రోజూ పరుగుకు తేలికైన మెష్",
    ],
    con: ["Little protection from rain", "बारिश से कम सुरक्षा", "వర్షంలో తడుస్తాయి"],
  },
  {
    id: "w1",
    brand: "Tempo",
    name: "Loop",
    category: "Smartwatches",
    price: 4499,
    spec: "GPS · 5 days",
    tags: ["running", "gps", "fitness", "gym"],
    pro: [
      "GPS for phone-free runs",
      "फ़ोन के बिना दौड़ के लिए GPS",
      "ఫోన్ లేకుండా పరుగుకు GPS",
    ],
    con: ["No calling", "कॉल नहीं कर सकते", "కాల్స్ చేయలేరు"],
  },
  {
    id: "l1",
    brand: "Nova",
    name: "Air 14",
    category: "Laptops",
    price: 52990,
    spec: "16 GB RAM · 512 GB SSD",
    tags: ["coding", "study", "travel", "light", "work"],
    pro: [
      "Light 1.3 kg build for campus",
      "कॉलेज के लिए हल्का 1.3 kg वज़न",
      "కాలేజీకి తేలికైన 1.3 kg బరువు",
    ],
    con: [
      "Integrated graphics only",
      "केवल इंटीग्रेटेड ग्राफ़िक्स",
      "ఇంటిగ్రేటెడ్ గ్రాఫిక్స్ మాత్రమే",
    ],
  },
  {
    id: "h2",
    brand: "Melo",
    name: "Lite",
    category: "Headphones",
    price: 1599,
    spec: "Bluetooth · 22 h",
    tags: ["wireless", "light", "study", "music"],
    pro: [
      "Foldable for a small bag",
      "छोटे बैग में रखने के लिए फोल्ड हो जाता है",
      "చిన్న బ్యాగులో మడిచి పెట్టవచ్చు",
    ],
    con: [
      "No active noise cancellation",
      "शोर कम करने के लिए ANC नहीं है",
      "యాక్టివ్ నాయిస్ క్యాన్సిలేషన్ లేదు",
    ],
  },
  {
    id: "h3",
    brand: "Aural",
    name: "Studio",
    category: "Headphones",
    price: 5999,
    spec: "ANC · 50 h",
    tags: ["wireless", "anc", "work", "gaming", "battery", "travel", "music"],
    pro: ["50 hours per charge", "एक चार्ज में 50 घंटे", "ఒక్క ఛార్జ్‌తో 50 గంటలు"],
    con: ["Heavier at 320 g", "320 g वज़न थोड़ा भारी है", "320 g బరువుగా ఉంటుంది"],
  },
  {
    id: "s2",
    brand: "Stride",
    name: "Court",
    category: "Sneakers",
    price: 1999,
    spec: "Canvas · 310 g",
    tags: ["casual", "walking", "study"],
    pro: [
      "Flat sole for casual walks",
      "टहलने के लिए सपाट तलवा",
      "నడకకు సమతలమైన సోల్",
    ],
    con: ["Limited cushioning", "कम कुशनिंग", "కుషనింగ్ తక్కువ"],
  },
  {
    id: "s3",
    brand: "Pace",
    name: "Ridge",
    category: "Sneakers",
    price: 3899,
    spec: "Rubber · 340 g",
    tags: ["running", "trail", "travel"],
    pro: [
      "Deep tread for trails",
      "पगडंडियों के लिए गहरी ग्रिप",
      "మట్టి దారులకు మంచి పట్టు",
    ],
    con: [
      "Stiff sole on pavement",
      "सड़क पर तलवा सख्त लगता है",
      "రోడ్డుపై సోల్ గట్టిగా ఉంటుంది",
    ],
  },
  {
    id: "w2",
    brand: "Nova",
    name: "Pulse",
    category: "Smartwatches",
    price: 2499,
    spec: "LCD · 10 days",
    tags: ["battery", "fitness", "walking"],
    pro: ["Ten days between charges", "एक चार्ज में दस दिन", "పది రోజులకు ఒకసారి ఛార్జ్"],
    con: ["Needs a phone for GPS", "GPS के लिए फ़ोन ज़रूरी है", "GPS కోసం ఫోన్ కావాలి"],
  },
  {
    id: "w3",
    brand: "Tempo",
    name: "Arc",
    category: "Smartwatches",
    price: 6999,
    spec: "GPS · AMOLED · 3 days",
    tags: ["gps", "running", "fitness", "calling"],
    pro: [
      "Bluetooth calls from the wrist",
      "कलाई से ब्लूटूथ कॉल",
      "వాచ్ నుండి బ్లూటూత్ కాల్స్",
    ],
    con: [
      "Charge every three days",
      "हर तीन दिन में चार्ज",
      "మూడు రోజులకు ఒకసారి ఛార్జ్",
    ],
  },
  {
    id: "l2",
    brand: "Aster",
    name: "Note 15",
    category: "Laptops",
    price: 35990,
    spec: "8 GB RAM · 256 GB SSD",
    tags: ["study", "work"],
    pro: [
      "15-inch screen for documents",
      "दस्तावेज़ों के लिए 15 इंच की स्क्रीन",
      "డాక్యుమెంట్లకు 15 అంగుళాల స్క్రీన్",
    ],
    con: ["RAM cannot be upgraded", "RAM बढ़ा नहीं सकते", "RAM పెంచలేరు"],
  },
  {
    id: "l3",
    brand: "Aster",
    name: "Forge 16",
    category: "Laptops",
    price: 74990,
    spec: "32 GB RAM · 1 TB SSD",
    tags: ["gaming", "editing", "coding", "work"],
    pro: [
      "Dedicated GPU for video editing",
      "वीडियो एडिटिंग के लिए अलग GPU",
      "వీడియో ఎడిటింగ్‌కు ప్రత్యేక GPU",
    ],
    con: ["Bulky at 2.4 kg", "2.4 kg वज़न भारी है", "2.4 kg బరువుగా ఉంటుంది"],
  },
];
export const brands = [...new Set(catalog.map((p) => p.brand))];
export const specs = [
  "ANC",
  "GPS",
  "AMOLED",
  "Mesh",
  "8 GB RAM",
  "16 GB RAM",
  "32 GB RAM",
];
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
