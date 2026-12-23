import { writeFile } from "node:fs/promises";

const products = [
  ["sona-masoori-rice", "Sona Masoori Rice", "సోనా మసూరి బియ్యం", "Rice & Grains", "kg", "Sona masuri"],
  ["basmati-rice", "Basmati Rice", "బాస్మతి బియ్యం", "Rice & Grains", "kg", "Basmati"],
  ["brown-rice", "Brown Rice", "బ్రౌన్ రైస్", "Rice & Grains", "kg", "Brown rice"],
  ["parboiled-rice", "Parboiled Rice", "ఉప్పుడు బియ్యం", "Rice & Grains", "kg", "Parboiled rice"],
  ["flattened-rice", "Flattened Rice (Poha)", "అటుకులు", "Rice & Grains", "kg", "Flattened rice"],
  ["wheat", "Whole Wheat", "గోధుమలు", "Rice & Grains", "kg", "Wheat"],
  ["finger-millet", "Finger Millet (Ragi)", "రాగులు", "Rice & Grains", "kg", "Finger millet"],
  ["pearl-millet", "Pearl Millet (Bajra)", "సజ్జలు", "Rice & Grains", "kg", "Pearl millet"],
  ["sorghum", "Sorghum (Jowar)", "జొన్నలు", "Rice & Grains", "kg", "Sorghum bicolor"],
  ["maize", "Maize", "మొక్కజొన్న", "Rice & Grains", "kg", "Maize"],
  ["toor-dal", "Toor Dal", "కందిపప్పు", "Pulses", "kg", "Pigeon pea"],
  ["urad-dal", "Urad Dal", "మినపప్పు", "Pulses", "kg", "Vigna mungo"],
  ["moong-dal", "Moong Dal", "పెసరపప్పు", "Pulses", "kg", "Mung bean"],
  ["chickpeas", "Chickpeas", "శనగలు", "Pulses", "kg", "Chickpea"],
  ["kidney-beans", "Kidney Beans (Rajma)", "రాజ్మా", "Pulses", "kg", "Kidney bean"],
  ["masoor-dal", "Masoor Dal", "మసూర్ పప్పు", "Pulses", "kg", "Lentil"],
  ["black-eyed-peas", "Black-eyed Peas", "అలసందలు", "Pulses", "kg", "Black-eyed pea"],
  ["dried-peas", "Dried Peas", "ఎండు బఠాణీలు", "Pulses", "kg", "Pea"],
  ["wheat-flour", "Wheat Flour (Atta)", "గోధుమ పిండి", "Flours", "kg", "Atta flour"],
  ["rice-flour", "Rice Flour", "బియ్యం పిండి", "Flours", "kg", "Rice flour"],
  ["gram-flour", "Gram Flour (Besan)", "శనగపిండి", "Flours", "kg", "Gram flour"],
  ["semolina", "Semolina (Rava)", "రవ్వ", "Flours", "kg", "Semolina"],
  ["vermicelli", "Vermicelli", "సేమ్యా", "Essentials", "packet", "Vermicelli"],
  ["sago", "Sago (Sabudana)", "సగ్గుబియ్యం", "Essentials", "kg", "Sago"],
  ["sugar", "Sugar", "పంచదార", "Essentials", "kg", "Sugar"],
  ["jaggery", "Jaggery", "బెల్లం", "Essentials", "kg", "Jaggery"],
  ["tamarind", "Tamarind", "చింతపండు", "Essentials", "kg", "Tamarind"],
  ["papad", "Papad", "అప్పడాలు", "Essentials", "packet", "Papadam"],
  ["sunflower-oil", "Sunflower Oil", "సన్‌ఫ్లవర్ నూనె", "Oils", "litre", "Sunflower oil"],
  ["groundnut-oil", "Groundnut Oil", "వేరుశెనగ నూనె", "Oils", "litre", "Peanut oil"],
  ["sesame-oil", "Sesame Oil", "నువ్వుల నూనె", "Oils", "litre", "Sesame oil"],
  ["coconut-oil", "Coconut Oil", "కొబ్బరి నూనె", "Oils", "litre", "Coconut oil"],
  ["ghee", "Ghee", "నెయ్యి", "Oils", "kg", "Ghee"],
  ["chilli-powder", "Chilli Powder", "కారం పొడి", "Spices", "packet", "Chili powder"],
  ["turmeric", "Turmeric Powder", "పసుపు", "Spices", "packet", "Turmeric"],
  ["coriander", "Coriander", "ధనియాలు", "Spices", "kg", "Coriander"],
  ["cumin", "Cumin Seeds", "జీలకర్ర", "Spices", "kg", "Cumin"],
  ["mustard", "Mustard Seeds", "ఆవాలు", "Spices", "kg", "Mustard seed"],
  ["black-pepper", "Black Pepper", "మిరియాలు", "Spices", "kg", "Black pepper"],
  ["fenugreek", "Fenugreek Seeds", "మెంతులు", "Spices", "kg", "Fenugreek"],
  ["cardamom", "Cardamom", "యాలకులు", "Spices", "kg", "Cardamom"],
  ["cloves", "Cloves", "లవంగాలు", "Spices", "kg", "Clove"],
  ["cinnamon", "Cinnamon", "దాల్చిన చెక్క", "Spices", "kg", "Cinnamon"],
  ["garam-masala", "Garam Masala", "గరం మసాలా", "Spices", "packet", "Garam masala"],
  ["onion", "Onion", "ఉల్లిపాయ", "Vegetables", "kg", "Onion"],
  ["tomato", "Tomato", "టమాటా", "Vegetables", "kg", "Tomato"],
  ["garlic", "Garlic", "వెల్లుల్లి", "Vegetables", "kg", "Garlic"],
  ["ginger", "Ginger", "అల్లం", "Vegetables", "kg", "Ginger"],
  ["green-chilli", "Green Chilli", "పచ్చిమిర్చి", "Vegetables", "kg", "Chili pepper"],
  ["brinjal", "Brinjal", "వంకాయ", "Vegetables", "kg", "Eggplant"],
  ["okra", "Okra", "బెండకాయ", "Vegetables", "kg", "Okra"],
  ["cabbage", "Cabbage", "క్యాబేజీ", "Vegetables", "kg", "Cabbage"],
  ["cauliflower", "Cauliflower", "కాలీఫ్లవర్", "Vegetables", "kg", "Cauliflower"],
  ["carrot", "Carrot", "క్యారెట్", "Vegetables", "kg", "Carrot"],
  ["beetroot", "Beetroot", "బీట్‌రూట్", "Vegetables", "kg", "Beetroot"],
];

const sql = ["UPDATE products SET name_en='Potato', category='Vegetables', updated_at=datetime('now') WHERE id='potato';"];
const credits = [];
const escapeSql = (value) => String(value).replaceAll("'", "''");
let order = 10;

for (const [id, nameEn, nameTe, category, unit, page] of products) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(page)}`;
  let response = await fetch(url, { headers: { "user-agent": "SRK-Grocery-Catalog/1.0 (catalog image attribution)" } });
  if (response.status === 429) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    response = await fetch(url, { headers: { "user-agent": "SRK-Grocery-Catalog/1.0 (catalog image attribution)" } });
  }
  if (!response.ok) {
    console.warn(`Skipping ${nameEn}: Wikipedia returned ${response.status}`);
    continue;
  }
  const data = await response.json();
  const imageUrl = data.thumbnail?.source;
  const sourceUrl = data.content_urls?.desktop?.page;
  if (!imageUrl || !sourceUrl) {
    console.warn(`Skipping ${nameEn}: no authentic thumbnail`);
    continue;
  }
  sql.push(`INSERT OR IGNORE INTO products (id,name_en,name_te,category,unit,emoji,image_url,image_alt_te,image_alt_en,active,sort_order,created_at,updated_at) VALUES ('${escapeSql(id)}','${escapeSql(nameEn)}','${escapeSql(nameTe)}','${escapeSql(category)}','${escapeSql(unit)}','','${escapeSql(imageUrl)}','${escapeSql(nameTe)}','${escapeSql(nameEn)}',1,${order},datetime('now'),datetime('now'));`);
  credits.push({ id, product: nameEn, source: sourceUrl, image: imageUrl, provider: "Wikimedia/Wikipedia" });
  order += 10;
}

await writeFile("scripts/generated-authentic-catalog.sql", `${sql.join("\n")}\n`, "utf8");
await writeFile("public/catalog-image-credits.json", `${JSON.stringify(credits, null, 2)}\n`, "utf8");
console.log(`Prepared ${credits.length} products with authentic images.`);
