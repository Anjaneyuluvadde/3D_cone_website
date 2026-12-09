/**
 * Brand name displayed across the VADDE cold brew showcase.
 */
export const BRAND_NAME = "VADDE";

export interface IngredientItem {
  /** Short ingredient title */
  title: string;
  /** Concise one-line description */
  detail: string;
}

export interface NutritionFacts {
  calories: string;
  caffeine: string;
  sugar: string;
  protein: string;
}

export interface PackOption {
  id: string;
  label: string;
  sublabel: string;
  price: string;
}

/**
 * Shape of a single cold brew flavour entry used across the 3D showcase and sections.
 */
export interface Flavour {
  /** URL-friendly unique identifier for each flavour */
  id: string;
  /** Display name of the flavour */
  name: string;
  /** Two-line hero headline (split on "\n" when rendering two lines) */
  headline: string;
  /** Background hex color sampled to match the can label palette */
  bgColor: string;
  /** Path to the 3D can wrap texture inside public/labels */
  labelImage: string;
  /** Paths to floating ingredient particle images inside public/particles */
  particleImages: string[];
  /** Three short product highlight specs shown alongside the can */
  specs: [string, string, string];
  /** Default retail price string */
  price: string;
  /** Default pack size description matching the 12 fl oz / 355 mL can label */
  packSize: string;
  /** Three key ingredient blocks matching the can label */
  ingredients: [IngredientItem, IngredientItem, IngredientItem];
  /** Huge single outlined display word shown behind the can in Taste section */
  tasteWord: string;
  /** Short tasting note description shown below the can */
  tasteDescription: string;
  /** Four nutrition values matching the can label */
  nutrition: NutritionFacts;
  /** Pack size options available in the Buy section */
  packOptions: PackOption[];
}

/**
 * List of the 3 VADDE cold brew flavours.
 * Note: All image paths omit the "public" folder prefix because static assets
 * in public/ are served from the root ("/labels/...", "/particles/...").
 */
export const flavours: Flavour[] = [
  {
    id: "bold-coffee-energy",
    name: "Bold Coffee Energy",
    headline: "Performance\nCold Brew",
    bgColor: "#46211D",
    labelImage: "/labels/Premium Vadde Cold Brew Label-1.png",
    particleImages: [
      "/particles/Glossy Roasted Coffee Bean Macro-1.png",
      "/particles/Roasted Coffee Bean Macro Close-Up-2.png",
      "/particles/Photorealistic Roasted Coffee Bean-3.png",
      "/particles/Glossy Roasted Coffee Bean Macro-8.png",
      "/particles/Roasted Coffee Bean Macro Close-Up-11.png",
    ],
    specs: ["120mg Caffeine", "0g Added Sugar", "15 Calories"],
    price: "$24.00",
    packSize: "6-Pack (355 mL cans)",
    ingredients: [
      {
        title: "Single-Origin Arabica",
        detail: "Slow-steeped roasted Arabica beans for low acidity and lasting energy.",
      },
      {
        title: "Natural Coffee Extract",
        detail: "Clean 120mg natural caffeine per can with zero synthetic stimulants.",
      },
      {
        title: "Pure Cold-Filtered Water",
        detail: "No added sugar and no artificial preservatives — just crisp cold brew.",
      },
    ],
    tasteWord: "BOLD",
    tasteDescription:
      "Slow-brewed single-origin Arabica delivering deep roasted cocoa undertones and a clean, crisp finish.",
    nutrition: {
      calories: "15",
      caffeine: "120mg",
      sugar: "0g",
      protein: "1g",
    },
    packOptions: [
      { id: "6-pack", label: "6-Pack", sublabel: "6 × 355 mL cans", price: "$24.00" },
      { id: "12-pack", label: "12-Pack", sublabel: "12 × 355 mL cans", price: "$44.00" },
      { id: "24-pack", label: "24-Pack", sublabel: "24 × 355 mL cans", price: "$82.00" },
    ],
  },
  {
    id: "dark-mocha",
    name: "Dark Mocha",
    headline: "Rich Coffee\nDark Cocoa",
    bgColor: "#96362F",
    labelImage: "/labels/Vadde Dark Mocha Cold Brew Label-3.png",
    particleImages: [
      "/particles/Jagged Dark Chocolate Chunk-10.png",
      "/particles/Roasted Coffee, Vanilla, and Chocolate Collection-5.png",
      "/particles/Glossy Roasted Coffee Bean Macro-4.png",
      "/particles/Photorealistic Roasted Coffee Bean-3.png",
    ],
    specs: ["Rich Dark Cocoa", "Focus Support", "4g Protein"],
    price: "$26.00",
    packSize: "6-Pack (355 mL cans)",
    ingredients: [
      {
        title: "Arabica Cold Brew Base",
        detail: "Smooth cold-extracted coffee brewed for balanced richness and focus support.",
      },
      {
        title: "Rich Dark Cocoa",
        detail: "Real cocoa blended for deep chocolate body without artificial preservatives.",
      },
      {
        title: "Creamy Milk & Cane Sugar",
        detail: "Lightly rounded with milk (4g protein) for an indulgent yet clean lift.",
      },
    ],
    tasteWord: "VELVET",
    tasteDescription:
      "Bittersweet dark cocoa folded into smooth cold brew coffee for a rich, velvety finish.",
    nutrition: {
      calories: "120",
      caffeine: "120mg",
      sugar: "16g",
      protein: "4g",
    },
    packOptions: [
      { id: "6-pack", label: "6-Pack", sublabel: "6 × 355 mL cans", price: "$26.00" },
      { id: "12-pack", label: "12-Pack", sublabel: "12 × 355 mL cans", price: "$48.00" },
      { id: "24-pack", label: "24-Pack", sublabel: "24 × 355 mL cans", price: "$88.00" },
    ],
  },
  {
    id: "golden-vanilla",
    name: "Golden Vanilla",
    headline: "Bold Coffee\nSmooth Vanilla",
    bgColor: "#F2B048",
    labelImage: "/labels/VADDE Golden Vanilla Cold Brew Label-2.png",
    particleImages: [
      "/particles/Glossy Vanilla Bean Pod-6.png",
      "/particles/Vanilla Orchid and Curled Pods-7.png",
      "/particles/Realistic Vanilla Orchid Blossom-9.png",
      "/particles/Vanilla Orchid Bloom Close-Up-12.png",
      "/particles/Vanilla Orchid Blossom on Transparent Background-13.png",
      "/particles/Vanilla Orchid Flower Close-Up-14.png",
      "/particles/Glossy Roasted Coffee Bean Macro-8.png",
    ],
    specs: ["Natural Vanilla", "0g Added Sugar", "Arabica Cold Brew"],
    price: "$26.00",
    packSize: "6-Pack (355 mL cans)",
    ingredients: [
      {
        title: "Single-Origin Arabica",
        detail: "Cold-brewed Arabica coffee steeped slow for a naturally sweet, bright profile.",
      },
      {
        title: "Natural Vanilla Flavour",
        detail: "Fragrant vanilla bean warmth with zero artificial preservatives.",
      },
      {
        title: "Silky Milk Blend",
        detail: "Ready-to-drink creaminess with 3g protein and 0g added sugars.",
      },
    ],
    tasteWord: "GOLDEN",
    tasteDescription:
      "Warm aromatic vanilla orchid notes layered over smooth, silky Arabica cold brew.",
    nutrition: {
      calories: "130",
      caffeine: "120mg",
      sugar: "18g",
      protein: "3g",
    },
    packOptions: [
      { id: "6-pack", label: "6-Pack", sublabel: "6 × 355 mL cans", price: "$26.00" },
      { id: "12-pack", label: "12-Pack", sublabel: "12 × 355 mL cans", price: "$48.00" },
      { id: "24-pack", label: "24-Pack", sublabel: "24 × 355 mL cans", price: "$88.00" },
    ],
  },
];
