const knownCategoryFolders: Record<string, string> = {
  "vegetables": "vegetables",
  "కూరగాయలు": "vegetables",
  "rice & grains": "rice-grains",
  "బియ్యం & ధాన్యాలు": "rice-grains",
  "pulses": "pulses",
  "పప్పులు": "pulses",
  "flours": "flours",
  "పిండులు": "flours",
  "essentials": "essentials",
  "నిత్యావసరాలు": "essentials",
  "oils": "oils",
  "నూనెలు": "oils",
  "beverages": "beverages",
  "పానీయాలు": "beverages",
  "spices": "spices",
  "మసాలాలు": "spices",
  "home care": "home-care",
  "గృహ సంరక్షణ": "home-care",
  "snacks": "snacks",
  "స్నాక్స్": "snacks",
};

function shortStableHash(value: string) {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

export function categoryFolderSlug(category: string) {
  const normalized = category.normalize("NFKC").trim().toLowerCase();
  const known = knownCategoryFolders[normalized];
  if (known) return known;

  const latinSlug = normalized
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return latinSlug || `category-${shortStableHash(normalized)}`;
}
