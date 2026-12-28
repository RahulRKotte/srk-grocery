export type Product = {
  id: string;
  nameEn: string;
  nameTe: string;
  category: string;
  unit: string;
  emoji: string;
  imageUrl?: string | null;
  imagePublicId?: string | null;
  imageVersion?: number | null;
  imageAltTe?: string;
  imageAltEn?: string;
  active: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
};
export const sampleProducts: Product[] = [
  {
    id: "rice-sona",
    nameEn: "Sona Masoori Rice",
    nameTe: "సోనా మసూరి బియ్యం",
    category: "Rice & Grains",
    unit: "kg",
    emoji: "🌾",
    active: true,
    sortOrder: 1,
  },
  {
    id: "rice-raw",
    nameEn: "Raw Rice",
    nameTe: "పచ్చి బియ్యం",
    category: "Rice & Grains",
    unit: "kg",
    emoji: "🍚",
    active: true,
    sortOrder: 2,
  },
  {
    id: "toor-dal",
    nameEn: "Toor Dal",
    nameTe: "కందిపప్పు",
    category: "Pulses",
    unit: "kg",
    emoji: "🫘",
    active: true,
    sortOrder: 3,
  },
  {
    id: "urad-dal",
    nameEn: "Urad Dal",
    nameTe: "మినపప్పు",
    category: "Pulses",
    unit: "kg",
    emoji: "🫘",
    active: true,
    sortOrder: 4,
  },
  {
    id: "sugar",
    nameEn: "Sugar",
    nameTe: "పంచదార",
    category: "Essentials",
    unit: "kg",
    emoji: "🧂",
    active: true,
    sortOrder: 5,
  },
  {
    id: "salt",
    nameEn: "Iodized Salt",
    nameTe: "అయోడైజ్డ్ ఉప్పు",
    category: "Essentials",
    unit: "packet",
    emoji: "🧂",
    active: true,
    sortOrder: 6,
  },
  {
    id: "sunflower-oil",
    nameEn: "Sunflower Oil",
    nameTe: "సన్‌ఫ్లవర్ నూనె",
    category: "Oils",
    unit: "litre",
    emoji: "🫗",
    active: true,
    sortOrder: 7,
  },
  {
    id: "groundnut-oil",
    nameEn: "Groundnut Oil",
    nameTe: "వేరుశెనగ నూనె",
    category: "Oils",
    unit: "litre",
    emoji: "🥜",
    active: true,
    sortOrder: 8,
  },
  {
    id: "tea",
    nameEn: "Tea Powder",
    nameTe: "టీ పొడి",
    category: "Beverages",
    unit: "packet",
    emoji: "🍵",
    active: true,
    sortOrder: 9,
  },
  {
    id: "chilli",
    nameEn: "Chilli Powder",
    nameTe: "కారం పొడి",
    category: "Spices",
    unit: "packet",
    emoji: "🌶️",
    active: true,
    sortOrder: 10,
  },
  {
    id: "turmeric",
    nameEn: "Turmeric Powder",
    nameTe: "పసుపు పొడి",
    category: "Spices",
    unit: "packet",
    emoji: "🟡",
    active: true,
    sortOrder: 11,
  },
  {
    id: "bath-soap",
    nameEn: "Bath Soap",
    nameTe: "స్నానపు సబ్బు",
    category: "Home Care",
    unit: "piece",
    emoji: "🧼",
    active: true,
    sortOrder: 12,
  },
  {
    id: "detergent",
    nameEn: "Detergent Powder",
    nameTe: "డిటర్జెంట్ పొడి",
    category: "Home Care",
    unit: "packet",
    emoji: "🧺",
    active: true,
    sortOrder: 13,
  },
  {
    id: "biscuits",
    nameEn: "Biscuits",
    nameTe: "బిస్కెట్లు",
    category: "Snacks",
    unit: "packet",
    emoji: "🍪",
    active: true,
    sortOrder: 14,
  },
];
export const categoryLabels: Record<string, string> = {
  All: "అన్నీ",
  "Rice & Grains": "బియ్యం & ధాన్యాలు",
  Pulses: "పప్పులు",
  Flours: "పిండులు",
  Essentials: "నిత్యావసరాలు",
  Oils: "నూనెలు",
  Beverages: "పానీయాలు",
  Spices: "మసాలాలు",
  "Home Care": "గృహ సంరక్షణ",
  Snacks: "స్నాక్స్",
  Vegetables: "కూరగాయలు",
};
