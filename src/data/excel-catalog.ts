import type { Category, PlaceholderTone, Product } from "@/types";

interface ExcelCategorySpec {
  slug: string;
  name: string;
  shortName: string;
  fabric: string;
  weave: string;
  work: string;
  occasions: string[];
  colorName: string;
  colorHex: string;
  tone: PlaceholderTone;
  description: string;
  displayOrder: number;
  isSaree?: boolean;
}

const EXCEL_CATEGORY_SPECS: ExcelCategorySpec[] = [
  {
    slug: "warli-print-semi-silk",
    name: "Warli Print Semi Silk",
    shortName: "Warli Semi Silk",
    fabric: "Semi Silk",
    weave: "Handprinted Semi Silk",
    work: "Warli Folk Print",
    occasions: ["everyday", "festive"],
    colorName: "Antique Bronze",
    colorHex: "#A57554",
    tone: "bronze",
    description:
      "Traditional Warli tribal motifs printed over lustrous Bhagalpuri semi silk with delicate woven selvedges.",
    displayOrder: 7,
  },
  {
    slug: "tussar-silk-tana-bana",
    name: "Tussar Silk Tana Bana",
    shortName: "Tussar Tana Bana",
    fabric: "Tussar Silk",
    weave: "Tana Bana Handloom",
    work: "Natural Zari Selvedge",
    occasions: ["traditional", "festive", "wedding"],
    colorName: "Champagne Gold",
    colorHex: "#CCA888",
    tone: "gold",
    description:
      "Authentic Bhagalpuri Tussar silk woven in classic warp-weft Tana Bana balance with natural golden sheen.",
    displayOrder: 8,
  },
  {
    slug: "art-silk",
    name: "Art Silk",
    shortName: "Art Silk",
    fabric: "Art Silk",
    weave: "Smooth Loom Weave",
    work: "Woven Border",
    occasions: ["everyday", "festive"],
    colorName: "Royal Burgundy",
    colorHex: "#500E14",
    tone: "burgundy",
    description:
      "Lightweight, fluid Art Silk sarees offering rich luminous colour and effortless everyday draping.",
    displayOrder: 9,
  },
  {
    slug: "paper-silk",
    name: "Paper Silk",
    shortName: "Paper Silk",
    fabric: "Paper Silk",
    weave: "Crisp Tissue Loom",
    work: "Metallic Zari Border",
    occasions: ["party", "festive"],
    colorName: "Ivory Gold",
    colorHex: "#D8BC98",
    tone: "ivory",
    description:
      "Featherlight translucent Paper Silk with a refined papery texture and subtle metallic sheen for festive evenings.",
    displayOrder: 10,
  },
  {
    slug: "cotton-butta",
    name: "Cotton Butta",
    shortName: "Cotton Butta",
    fabric: "Cotton Butta",
    weave: "Handloom Cotton",
    work: "Woven Butta Motifs",
    occasions: ["everyday", "traditional"],
    colorName: "Forest Emerald",
    colorHex: "#1B4D3E",
    tone: "emerald",
    description:
      "Breathable handwoven cotton interspersed with classic woven butta motifs for crisp all-day elegance.",
    displayOrder: 11,
  },
  {
    slug: "angvastra",
    name: "Angvastra",
    shortName: "Angvastra",
    fabric: "Handloom Cotton Silk",
    weave: "Traditional Pit-Loom",
    work: "Temple Border",
    occasions: ["traditional", "festive"],
    colorName: "Ivory Cream",
    colorHex: "#EADBC8",
    tone: "ivory",
    description:
      "Traditional handwoven Angvastra ceremonial drape finished with classic temple borders for rituals and gifting.",
    displayOrder: 12,
    isSaree: false,
  },
  {
    slug: "ghicha-cotton",
    name: "Ghicha Cotton",
    shortName: "Ghicha Cotton",
    fabric: "Ghicha Cotton",
    weave: "Textured Handspun Loom",
    work: "Raw Slub Texture",
    occasions: ["everyday", "traditional"],
    colorName: "Warm Beige",
    colorHex: "#C9A87C",
    tone: "bronze",
    description:
      "Richly textured Ghicha silk-cotton blend prized for its organic slub character and artisanal Bhagalpuri drape.",
    displayOrder: 13,
  },
  {
    slug: "butta-silk",
    name: "Butta Silk",
    shortName: "Butta Silk",
    fabric: "Butta Silk",
    weave: "Jacquard Handloom",
    work: "All-Over Woven Butta",
    occasions: ["festive", "traditional", "party"],
    colorName: "Royal Burgundy",
    colorHex: "#500E14",
    tone: "burgundy",
    description:
      "Silky heirloom drape adorned with repeating woven butta medallions and a rich zari-bordered pallu.",
    displayOrder: 14,
  },
  {
    slug: "tissue-linen",
    name: "Tissue Linen",
    shortName: "Tissue Linen",
    fabric: "Tissue Linen",
    weave: "Metallic Linen Blend",
    work: "Tissue Zari Sheen",
    occasions: ["party", "festive", "everyday"],
    colorName: "Champagne Gold",
    colorHex: "#CCA888",
    tone: "gold",
    description:
      "Handwoven Bengal linen interlaced with luminous tissue yarn for subtle daytime shimmer and airy comfort.",
    displayOrder: 15,
  },
  {
    slug: "mul-cotton-warli-print",
    name: "Mul Cotton Warli Print",
    shortName: "Mul Warli",
    fabric: "Mul Cotton",
    weave: "Soft Mulmul Weave",
    work: "Warli Folk Print",
    occasions: ["everyday"],
    colorName: "Dusty Rose",
    colorHex: "#C96A7E",
    tone: "rose",
    description:
      "Ultra-soft breathable mul cotton finished with heritage Warli artwork for effortless warm-weather wear.",
    displayOrder: 16,
  },
  {
    slug: "semi-linen",
    name: "Semi Linen",
    shortName: "Semi Linen",
    fabric: "Semi Linen",
    weave: "Plain Handloom",
    work: "Woven Zari Stripe",
    occasions: ["everyday", "traditional"],
    colorName: "Ivory Gold",
    colorHex: "#DEC4A1",
    tone: "ivory",
    description:
      "Structured yet breathable semi-linen sarees combining crisp daytime tailoring with traditional zari accents.",
    displayOrder: 17,
  },
  {
    slug: "heavy-semi-linen",
    name: "Heavy Semi Linen",
    shortName: "Heavy Semi Linen",
    fabric: "Semi Linen",
    weave: "Heavy Loom Weave",
    work: "Contrast Woven Pallu",
    occasions: ["everyday", "festive", "traditional"],
    colorName: "Antique Bronze",
    colorHex: "#A57554",
    tone: "bronze",
    description:
      "High-count heavy semi-linen drapes featuring richly articulated borders and graceful pleat fall.",
    displayOrder: 18,
  },
  {
    slug: "printed-semi-silk",
    name: "Printed Semi Silk",
    shortName: "Printed Semi Silk",
    fabric: "Semi Silk",
    weave: "Fine Semi Silk",
    work: "Artisanal Block & Digital Print",
    occasions: ["festive", "party", "everyday"],
    colorName: "Midnight Navy",
    colorHex: "#18223A",
    tone: "navy",
    description:
      "Vibrant artisanal prints over lustrous Bhagalpuri semi silk tailored for daytime celebrations and workwear.",
    displayOrder: 19,
  },
  {
    slug: "tussar-ghicha",
    name: "Tussar Ghicha",
    shortName: "Tussar Ghicha",
    fabric: "Tussar Ghicha",
    weave: "Raw Handspun Tussar",
    work: "Artisanal Handspun Slub",
    occasions: ["traditional", "festive", "wedding"],
    colorName: "Champagne Gold",
    colorHex: "#CCA888",
    tone: "gold",
    description:
      "Signature handspun Tussar Ghicha weave celebrated for natural matte-gold sheen and heirloom texture.",
    displayOrder: 20,
  },
  {
    slug: "bhagalpuri-cotton-embroidery",
    name: "Bhagalpuri Cotton Embroidery",
    shortName: "Bhagalpuri Embroidery",
    fabric: "Bhagalpuri Cotton",
    weave: "Bhagalpuri Handloom",
    work: "Hand Thread Embroidery",
    occasions: ["festive", "traditional", "everyday"],
    colorName: "Royal Burgundy",
    colorHex: "#500E14",
    tone: "burgundy",
    description:
      "Fine handwoven Bhagalpuri cotton elevated with intricate needlework across the pallu and border.",
    displayOrder: 21,
  },
  {
    slug: "munga-tussar-silk",
    name: "Munga Tussar Silk",
    shortName: "Munga Tussar",
    fabric: "Munga Tussar Silk",
    weave: "Heirloom Munga Handloom",
    work: "Pure Golden Texture",
    occasions: ["wedding", "festive", "traditional"],
    colorName: "Antique Gold",
    colorHex: "#B8895C",
    tone: "gold",
    description:
      "Rare Munga Tussar silk treasured for its naturally golden lustre, crisp poise, and ceremonial richness.",
    displayOrder: 22,
  },
  {
    slug: "chadar",
    name: "Chadar",
    shortName: "Chadar",
    fabric: "Handloom Cotton Silk",
    weave: "Handwoven Wrap",
    work: "Woven Border",
    occasions: ["traditional", "everyday"],
    colorName: "Warm Beige",
    colorHex: "#E3C8A8",
    tone: "ivory",
    description:
      "Generously proportioned handwoven Chadar crafted in natural yarns with traditional heritage borders.",
    displayOrder: 23,
    isSaree: false,
  },
  {
    slug: "sale-mix-silk",
    name: "Sale Mix Silk",
    shortName: "Mix Silk",
    fabric: "Mix Silk",
    weave: "Blended Silk Loom",
    work: "Traditional Woven Border",
    occasions: ["festive", "everyday"],
    colorName: "Forest Emerald",
    colorHex: "#1B4D3E",
    tone: "emerald",
    description:
      "Curated blended silk drapes balancing radiant sheen, resilient fall, and approachable festive styling.",
    displayOrder: 24,
  },
  {
    slug: "mul-cotton-work",
    name: "Mul Cotton Work",
    shortName: "Mul Cotton Work",
    fabric: "Mul Cotton",
    weave: "Fine Mulmul Loom",
    work: "Thread & Mirror Work",
    occasions: ["everyday", "festive"],
    colorName: "Dusty Rose",
    colorHex: "#C96A7E",
    tone: "rose",
    description:
      "Breezy mul cotton sarees detailed with delicate embroidery and subtle artisanal work for graceful wear.",
    displayOrder: 25,
  },
  {
    slug: "work-erode-silk",
    name: "Work Erode Silk",
    shortName: "Work Erode Silk",
    fabric: "Erode Silk",
    weave: "Lustrous Silk Blend",
    work: "Embellished Border Work",
    occasions: ["party", "festive"],
    colorName: "Midnight Navy",
    colorHex: "#18223A",
    tone: "navy",
    description:
      "Fluid Erode silk drapes enhanced with refined border work for festive gatherings and family celebrations.",
    displayOrder: 26,
  },
  {
    slug: "foil-pashmina-dusty",
    name: "Foil Pashmina Dusty",
    shortName: "Foil Pashmina",
    fabric: "Pashmina",
    weave: "Soft Winter Pashmina Blend",
    work: "Foil Printed Motifs",
    occasions: ["festive", "party", "everyday"],
    colorName: "Dusty Rose",
    colorHex: "#B57882",
    tone: "rose",
    description:
      "Plush dusty-pastel Pashmina weave highlighted with subtle metallic foil accents for cooler evenings.",
    displayOrder: 27,
  },
  {
    slug: "30x30-darbari",
    name: "30x30 Darbari",
    shortName: "30x30 Darbari",
    fabric: "Darbari",
    weave: "30x30 Darbari Satin Loom",
    work: "Classic Foil & Zari Border",
    occasions: ["festive", "party"],
    colorName: "Royal Burgundy",
    colorHex: "#500E14",
    tone: "burgundy",
    description:
      "Velvety-smooth 30x30 Darbari drape cherished for vibrant rich hues and effortless festive pleats.",
    displayOrder: 28,
  },
  {
    slug: "darbari-bandhani",
    name: "Darbari Bandhani",
    shortName: "Darbari Bandhani",
    fabric: "Darbari",
    weave: "Darbari Silk Blend",
    work: "Bandhani Tie-Dye Motif",
    occasions: ["festive", "wedding", "traditional"],
    colorName: "Sindoor Crimson",
    colorHex: "#7A161E",
    tone: "burgundy",
    description:
      "Celebratory Bandhani-inspired dots paired with glossy Darbari drape for haldi, puja, and festive occasions.",
    displayOrder: 29,
  },
  {
    slug: "moss-chiffon-digital-work",
    name: "Moss Chiffon Digital Work",
    shortName: "Moss Chiffon",
    fabric: "Moss Chiffon",
    weave: "Crepe Moss Chiffon",
    work: "Digital Floral & Border Work",
    occasions: ["party", "everyday", "festive"],
    colorName: "Midnight Navy",
    colorHex: "#18223A",
    tone: "navy",
    description:
      "Featherlight moss chiffon featuring high-definition botanical prints and crisp decorative work along the border.",
    displayOrder: 30,
  },
  {
    slug: "meena-buti",
    name: "Meena Buti",
    shortName: "Meena Buti",
    fabric: "Silk Blend",
    weave: "Brocade Weave",
    work: "Meenakari Buti Motifs",
    occasions: ["festive", "wedding", "traditional"],
    colorName: "Forest Emerald",
    colorHex: "#1B4D3E",
    tone: "emerald",
    description:
      "Jewel-toned Meenakari floral buti woven across a lustrous ground for timeless celebration wear.",
    displayOrder: 31,
  },
  {
    slug: "erode-silk",
    name: "Erode Silk",
    shortName: "Erode Silk",
    fabric: "Erode Silk",
    weave: "Smooth Silk Weave",
    work: "Traditional Zari Border",
    occasions: ["festive", "traditional", "everyday"],
    colorName: "Champagne Gold",
    colorHex: "#CCA888",
    tone: "gold",
    description:
      "Versatile Erode silk sarees featuring glowing temple borders and comfortable lightweight poise.",
    displayOrder: 32,
  },
  {
    slug: "pashmina-pink-yellow",
    name: "Pashmina Pink & Yellow",
    shortName: "Pashmina Pink & Yellow",
    fabric: "Pashmina",
    weave: "Soft Pashmina Blend",
    work: "Dual-Tone Woven Border",
    occasions: ["festive", "everyday"],
    colorName: "Rose Gold",
    colorHex: "#D18691",
    tone: "rose",
    description:
      "Warm festive rose-pink and turmeric-yellow Pashmina weave crafted for winter celebrations and daytime rituals.",
    displayOrder: 33,
  },
  {
    slug: "balaton-silk",
    name: "Balaton Silk",
    shortName: "Balaton Silk",
    fabric: "Balaton Silk",
    weave: "Fine Jacquard Silk",
    work: "Woven Pallu",
    occasions: ["festive", "party", "everyday"],
    colorName: "Antique Bronze",
    colorHex: "#A57554",
    tone: "bronze",
    description:
      "Graceful Balaton silk weave offering subtle surface sheen and smooth, wrinkle-resistant pleats.",
    displayOrder: 34,
  },
  {
    slug: "lining-balaton-silk",
    name: "Lining Balaton Silk",
    shortName: "Lining Balaton",
    fabric: "Balaton Silk",
    weave: "Striped Jacquard Silk",
    work: "Linear Striped Border",
    occasions: ["everyday", "festive"],
    colorName: "Warm Beige",
    colorHex: "#C9A87C",
    tone: "ivory",
    description:
      "Contemporary linear-striped Balaton silk sarees designed for crisp office-to-evening transitions.",
    displayOrder: 35,
  },
  {
    slug: "chanderi-cotton",
    name: "Chanderi Cotton",
    shortName: "Chanderi Cotton",
    fabric: "Chanderi Cotton",
    weave: "Chanderi Handloom",
    work: "Delicate Zari Selvedge",
    occasions: ["everyday", "traditional", "festive"],
    colorName: "Ivory Cream",
    colorHex: "#EADBC8",
    tone: "ivory",
    description:
      "Airy translucent Chanderi cotton-silk blend woven with subtle borders for timeless daytime refinement.",
    displayOrder: 36,
  },
  {
    slug: "mistika",
    name: "Mistika",
    shortName: "Mistika",
    fabric: "Mistika Silk",
    weave: "Boutique Silk Blend",
    work: "Shaded Border Detail",
    occasions: ["party", "festive"],
    colorName: "Imperial Plum",
    colorHex: "#551B3A",
    tone: "burgundy",
    description:
      "Modern Mistika silk-blend drape offering liquid fall and understated shimmer for evening events.",
    displayOrder: 37,
  },
  {
    slug: "jari-deom",
    name: "Jari Deom",
    shortName: "Jari Deom",
    fabric: "Zari Silk",
    weave: "Zari Loom",
    work: "Fine Zari Stripe & Pallu",
    occasions: ["festive", "traditional"],
    colorName: "Champagne Gold",
    colorHex: "#CCA888",
    tone: "gold",
    description:
      "Shimmering Jari Deom weave balanced with traditional metallic border detailing.",
    displayOrder: 38,
  },
  {
    slug: "white-red",
    name: "White Red",
    shortName: "White Red",
    fabric: "Handloom Silk",
    weave: "Ceremonial Loom",
    work: "Crimson & Ivory Contrast Border",
    occasions: ["traditional", "festive", "wedding"],
    colorName: "Ivory & Sindoor",
    colorHex: "#7A161E",
    tone: "burgundy",
    description:
      "Iconic ivory-white and auspicious red-bordered ceremonial drape for pujas and traditional festivities.",
    displayOrder: 39,
  },
  {
    slug: "merino-silk",
    name: "Merino Silk",
    shortName: "Merino Silk",
    fabric: "Merino Silk",
    weave: "Fine Merino Silk Blend",
    work: "Soft Woven Border",
    occasions: ["everyday", "festive", "party"],
    colorName: "Midnight Navy",
    colorHex: "#18223A",
    tone: "navy",
    description:
      "Supple Merino silk blend offering warm, fluid comfort and a refined sheen across every fold.",
    displayOrder: 40,
  },
];

export const EXCEL_CATEGORIES: Category[] = EXCEL_CATEGORY_SPECS.map((spec) => ({
  id: `cat-${spec.slug}`,
  slug: spec.slug,
  name: spec.name,
  shortName: spec.shortName,
  description: spec.description,
  displayOrder: spec.displayOrder,
  image: {
    localSrc: "/images/categories/silk.png",
    alt: `${spec.name} collection`,
    width: 1027,
    height: 1532,
    placeholderTitle: spec.shortName,
    placeholderSubtitle: spec.fabric,
    placeholderTone: spec.tone,
  },
}));

const CATEGORY_SPEC_MAP = new Map(
  EXCEL_CATEGORY_SPECS.map((c) => [c.slug, c])
);

interface ExcelBatchSpec {
  prefix: string;
  start: number;
  end: number;
  categorySlug: string;
  mrp: number;
  qty?: number;
}

const EXCEL_SKU_BATCHES: ExcelBatchSpec[] = [
  { prefix: "BH-BA-WA-PARI", start: 1, end: 4, categorySlug: "warli-print-semi-silk", mrp: 4500 },
  { prefix: "BH-M-TU-PARI", start: 1, end: 1, categorySlug: "tussar-silk-tana-bana", mrp: 5000 },
  { prefix: "BH-BA-AR-PARI", start: 1, end: 2, categorySlug: "art-silk", mrp: 2800 },
  { prefix: "BH-SH-PA-PARI", start: 1, end: 1, categorySlug: "paper-silk", mrp: 8400 },
  { prefix: "BH-SH-CO-PARI", start: 1, end: 1, categorySlug: "cotton-butta", mrp: 3000 },
  { prefix: "BH-SH-AN-PARI", start: 1, end: 1, categorySlug: "angvastra", mrp: 640 },
  { prefix: "BH-DA-TU-PARI", start: 1, end: 1, categorySlug: "tussar-silk-tana-bana", mrp: 10000 },
  { prefix: "BH-DA-GI-PARI", start: 1, end: 1, categorySlug: "ghicha-cotton", mrp: 7000 },
  { prefix: "BH-DA-BU-PARI", start: 1, end: 1, categorySlug: "butta-silk", mrp: 5250 },
  { prefix: "BH-NA-TI-PARI", start: 1, end: 1, categorySlug: "tissue-linen", mrp: 4500 },
  { prefix: "BH-NA-MA-PARI", start: 1, end: 1, categorySlug: "mul-cotton-warli-print", mrp: 4500 },
  { prefix: "BH-MA-SE-PARI", start: 1, end: 3, categorySlug: "semi-linen", mrp: 4950 },
  { prefix: "BH-MA-LI-PARI", start: 1, end: 6, categorySlug: "heavy-semi-linen", mrp: 5250 },
  { prefix: "BH-MA-TI-PARI", start: 1, end: 1, categorySlug: "tissue-linen", mrp: 6600 },
  { prefix: "BH-MA-PR-PARI", start: 1, end: 4, categorySlug: "printed-semi-silk", mrp: 6650 },
  { prefix: "BH-MA-TU-PARI", start: 1, end: 1, categorySlug: "tussar-ghicha", mrp: 13000 },
  { prefix: "BH-MA-BH-PARI", start: 1, end: 1, categorySlug: "bhagalpuri-cotton-embroidery", mrp: 8700 },
  { prefix: "BH-MA-PR-PARI", start: 5, end: 5, categorySlug: "printed-semi-silk", mrp: 6250 },
  { prefix: "BH-MA-MU-PARI", start: 1, end: 1, categorySlug: "munga-tussar-silk", mrp: 19400 },
  { prefix: "BH-MA-CH-PARI", start: 1, end: 1, categorySlug: "chadar", mrp: 2200 },
  { prefix: "BH-MA-SA-PARI", start: 1, end: 8, categorySlug: "sale-mix-silk", mrp: 3750 },
  { prefix: "SU-AR-MA-PARI", start: 1, end: 12, categorySlug: "mul-cotton-work", mrp: 1750 },
  { prefix: "SU-AR-WO-PARI", start: 1, end: 8, categorySlug: "work-erode-silk", mrp: 2880 },
  { prefix: "SU-AR-FO-PARI", start: 1, end: 6, categorySlug: "foil-pashmina-dusty", mrp: 2250 },
  { prefix: "SU-AR-FO-PARI", start: 7, end: 11, categorySlug: "foil-pashmina-dusty", mrp: 1825 },
  { prefix: "SU-AR-30-PARI", start: 1, end: 12, categorySlug: "30x30-darbari", mrp: 1750 },
  { prefix: "SU-AR-DA-PARI", start: 1, end: 4, categorySlug: "darbari-bandhani", mrp: 2375 },
  { prefix: "SU-AR-MO-PARI", start: 1, end: 6, categorySlug: "moss-chiffon-digital-work", mrp: 2400 },
  { prefix: "SU-AR-ME-PARI", start: 1, end: 6, categorySlug: "meena-buti", mrp: 2400 },
  { prefix: "SU-AR-ER-PARI", start: 1, end: 20, categorySlug: "erode-silk", mrp: 2250 },
  { prefix: "SU-AR-PA-PARI", start: 1, end: 8, categorySlug: "pashmina-pink-yellow", mrp: 2250 },
  { prefix: "SU-AR-BA-PARI", start: 1, end: 5, categorySlug: "balaton-silk", mrp: 2000 },
  { prefix: "SU-AR-LI-PARI", start: 1, end: 5, categorySlug: "lining-balaton-silk", mrp: 1500 },
  { prefix: "SU-AR-CH-PARI", start: 1, end: 5, categorySlug: "chanderi-cotton", mrp: 1250 },
  { prefix: "SU-AR-CH-PARI", start: 6, end: 15, categorySlug: "chanderi-cotton", mrp: 1260 },
  { prefix: "SU-SI-MI-PARI", start: 1, end: 6, categorySlug: "mistika", mrp: 2000 },
  { prefix: "SU-SI-JA-PARI", start: 1, end: 4, categorySlug: "jari-deom", mrp: 2475 },
  { prefix: "SU-SI-WH-PARI", start: 1, end: 1, categorySlug: "white-red", mrp: 2475 },
  { prefix: "SU-SI-ME-PARI", start: 1, end: 1, categorySlug: "merino-silk", mrp: 2400 },
  { prefix: "SU-SI-ME-PARI", start: 2, end: 2, categorySlug: "merino-silk", mrp: 2000 },
];

export const EXCEL_PRODUCTS: Product[] = EXCEL_SKU_BATCHES.flatMap((batch) => {
  const spec = CATEGORY_SPEC_MAP.get(batch.categorySlug)!;
  const originLabel = batch.prefix.startsWith("BH-")
    ? "Bhagalpur Handloom Heritage"
    : "Surat Boutique Atelier";
  const isSaree = spec.isSaree !== false;
  const items: Product[] = [];

  for (let num = batch.start; num <= batch.end; num++) {
    const codeNumber = String(num).padStart(4, "0");
    const itemCode = `${batch.prefix}${codeNumber}`;
    const slug = itemCode.toLowerCase();
    const displayName = isSaree
      ? `${spec.name} Saree (${itemCode})`
      : `${spec.name} (${itemCode})`;

    items.push({
      id: `excel-${slug}`,
      itemCode,
      slug,
      name: displayName,
      subtitle: `${originLabel} · ${spec.fabric} · Edition #${codeNumber}`,
      description: `${spec.description} Curated under item code ${itemCode} as a single-edition Pariivartan atelier piece crafted in ${spec.fabric.toLowerCase()}.`,
      categorySlug: spec.slug,
      categoryName: spec.name,
      fabric: spec.fabric,
      weave: spec.weave,
      work: spec.work,
      occasions: spec.occasions,
      price: batch.mrp,
      originalPrice: batch.mrp,
      discountPercent: 0,
      sareeLength: isSaree
        ? "5.5 meters (plus 0.8m unstitched blouse piece)"
        : "Standard handloom ceremonial drape length",
      blouseDetails: isSaree
        ? "Includes matching 0.8m unstitched blouse piece"
        : "Traditional woven border finish without separate blouse piece",
      colorName: spec.colorName,
      colorHex: spec.colorHex,
      careInstructions:
        "Dry clean recommended. Store folded in pure unbleached muslin cloth away from direct sunlight.",
      stock: batch.qty ?? 1,
      rating: 4.8,
      reviewCount: 12,
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: false,
      images: [
        {
          publicId: `parivartan/products/${slug}-1`,
          alt: `${spec.name} (${itemCode})`,
          width: 800,
          height: 960,
          placeholderTitle: `${spec.shortName} · ${itemCode}`,
          placeholderSubtitle: `Upload photo via /admin (${itemCode})`,
          placeholderTone: spec.tone,
        },
      ],
      createdAt: "2026-09-01T10:00:00Z",
    });
  }

  return items;
});

export const EXCEL_FABRIC_NAMES: string[] = Array.from(
  new Set(EXCEL_CATEGORY_SPECS.map((c) => c.fabric))
);
