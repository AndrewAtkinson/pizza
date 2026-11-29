// The built-in pizza styles. Each one loads these starting numbers into the
// calculator; everything stays editable afterwards. Percentages are baker's
// percentages, so flour is always 100%.

export type Shape = "round" | "pan" | "tray" | "deep";
export type Method = "direct" | "poolish" | "biga";

export type Style = {
  id: string;
  name: string;
  short: string; // label under the icon
  blurb: string;
  shape: Shape;
  flour: string;
  hydration: number;
  salt: number;
  oil: number;
  sugar: number;
  /** Grams of dough per square inch of pizza, for regular thickness. */
  gramsPerSqIn: number;
  /** Round styles: diameter in inches. Pan styles: width × length in inches. */
  size: { d?: number; w?: number; l?: number };
  sizes: number[] | { w: number; l: number; label: string }[];
  count: number;
  method: Method;
  bulkHours: number;
  coldHours: number;
  proofHours: number;
  ovenC: number;
  ovenNote: string;
  preheatMin: number;
  bakeMin: number;
  /** Words for the timeline and method, specific to the style. */
  shapeStep: string;
  shapeDetail: string;
  bakeDetail: string;
  extras: string;
  tips: string[];
};

const ROUND_SIZES = [8, 10, 11, 12, 13, 14, 16, 18];

export const STYLES: Style[] = [
  {
    id: "neapolitan",
    name: "Neapolitan",
    short: "Neapolitan",
    blurb: "Soft, airy rim with leopard spots. Flour, water, salt and yeast only.",
    shape: "round",
    flour: "Tipo 00 flour",
    hydration: 62,
    salt: 2.8,
    oil: 0,
    sugar: 0,
    gramsPerSqIn: 2.74,
    size: { d: 11 },
    sizes: ROUND_SIZES,
    count: 4,
    method: "direct",
    bulkHours: 2,
    coldHours: 24,
    proofHours: 4,
    ovenC: 450,
    ovenNote: "Pizza oven, as hot as it goes",
    preheatMin: 30,
    bakeMin: 2,
    shapeStep: "Take the balls out of the fridge",
    shapeDetail: "Leave them covered at room temperature so they relax",
    bakeDetail: "60 to 90 seconds each, turning often. Press from the middle out and leave the rim alone",
    extras: "San Marzano style tomatoes, fior di latte or buffalo mozzarella, basil",
    tips: ["Never use a rolling pin, it pushes the air out of the rim.", "Keep the dough cool while it rests or it will over-proof."],
  },
  {
    id: "contemporary",
    name: "Contemporary",
    short: "Contemporary",
    blurb: "A Neapolitan with a big puffy crust, made with a poolish for an open, light rim.",
    shape: "round",
    flour: "Tipo 00 flour",
    hydration: 70,
    salt: 2.8,
    oil: 0,
    sugar: 0,
    gramsPerSqIn: 2.48,
    size: { d: 12 },
    sizes: ROUND_SIZES,
    count: 4,
    method: "poolish",
    bulkHours: 1,
    coldHours: 24,
    proofHours: 4,
    ovenC: 430,
    ovenNote: "Pizza oven",
    preheatMin: 30,
    bakeMin: 2,
    shapeStep: "Take the balls out of the fridge",
    shapeDetail: "Leave them covered at room temperature until soft and puffy",
    bakeDetail: "About 90 seconds each. Push air into the rim as you open the ball",
    extras: "Whatever you like, this style is made for creative toppings",
    tips: ["Wet dough is sticky. Use wet hands, not more flour, when folding.", "A few sets of stretch and folds in the first hour build strength."],
  },
  {
    id: "new-york",
    name: "New York",
    short: "New York",
    blurb: "Big, thin and foldable slices with a little chew. Oil and sugar help it brown in a home oven.",
    shape: "round",
    flour: "Strong bread flour",
    hydration: 63,
    salt: 2,
    oil: 2,
    sugar: 1,
    gramsPerSqIn: 2.41,
    size: { d: 16 },
    sizes: ROUND_SIZES,
    count: 3,
    method: "direct",
    bulkHours: 1,
    coldHours: 48,
    proofHours: 2,
    ovenC: 290,
    ovenNote: "Home oven at full heat, on a steel or stone",
    preheatMin: 60,
    bakeMin: 7,
    shapeStep: "Take the balls out of the fridge",
    shapeDetail: "Let them warm up so they stretch without tearing",
    bakeDetail: "6 to 8 minutes each on the top shelf steel",
    extras: "Low-moisture mozzarella, cooked tomato sauce, oregano",
    tips: ["Two or three days in the fridge gives the best flavour.", "Stretch over your knuckles for a thin, even middle."],
  },
  {
    id: "detroit",
    name: "Detroit",
    short: "Detroit",
    blurb: "Thick square pan pizza with a crispy, cheesy edge and sauce on top.",
    shape: "pan",
    flour: "Strong bread flour",
    hydration: 70,
    salt: 2.2,
    oil: 0,
    sugar: 0,
    gramsPerSqIn: 3.39,
    size: { w: 10, l: 14 },
    sizes: [
      { w: 8, l: 10, label: "8 × 10″" },
      { w: 10, l: 14, label: "10 × 14″" },
      { w: 12, l: 16, label: "12 × 16″" },
    ],
    count: 2,
    method: "direct",
    bulkHours: 1,
    coldHours: 20,
    proofHours: 2.5,
    ovenC: 260,
    ovenNote: "Home oven, bottom shelf",
    preheatMin: 45,
    bakeMin: 15,
    shapeStep: "Press into oiled pans",
    shapeDetail: "1 tbsp oil per pan. If it springs back, rest 15 minutes and press again",
    bakeDetail: "12 to 15 minutes. Cheese right to the edges, sauce stripes on after",
    extras: "Brick cheese or a mozzarella and cheddar mix, thick tomato sauce, pepperoni",
    tips: ["The oil goes in the pan, not the dough.", "Loosen the edge with a palette knife straight after baking."],
  },
  {
    id: "roman-tonda",
    name: "Roman thin",
    short: "Roman thin",
    blurb: "Very thin, cracker-crisp round pizza, rolled out with a pin.",
    shape: "round",
    flour: "Tipo 0 flour",
    hydration: 57,
    salt: 2.5,
    oil: 4,
    sugar: 0,
    gramsPerSqIn: 1.59,
    size: { d: 12 },
    sizes: ROUND_SIZES,
    count: 4,
    method: "direct",
    bulkHours: 1,
    coldHours: 24,
    proofHours: 2,
    ovenC: 300,
    ovenNote: "Home oven at full heat, or a pizza oven turned down",
    preheatMin: 60,
    bakeMin: 5,
    shapeStep: "Take the balls out of the fridge",
    shapeDetail: "Then roll out as thin as you can with a rolling pin",
    bakeDetail: "4 to 6 minutes until crisp all the way across",
    extras: "Light toppings so it stays crisp",
    tips: ["Rolling pin is right for this one.", "Dock the base with a fork so it doesn't bubble."],
  },
  {
    id: "roman-teglia",
    name: "Roman tray",
    short: "Roman tray",
    blurb: "Light, open, focaccia-like tray pizza that's sold by the slice in Rome (pizza al taglio).",
    shape: "tray",
    flour: "Strong Tipo 0 flour",
    hydration: 80,
    salt: 2.5,
    oil: 2.5,
    sugar: 0,
    gramsPerSqIn: 3.87,
    size: { w: 12, l: 16 },
    sizes: [
      { w: 10, l: 14, label: "10 × 14″" },
      { w: 12, l: 16, label: "30 × 40 cm" },
      { w: 13, l: 18, label: "Half sheet" },
    ],
    count: 1,
    method: "direct",
    bulkHours: 1,
    coldHours: 48,
    proofHours: 3,
    ovenC: 250,
    ovenNote: "Home oven, bottom shelf then top",
    preheatMin: 45,
    bakeMin: 20,
    shapeStep: "Stretch into the oiled tray",
    shapeDetail: "Tip the dough out on lots of flour, press dimples with your fingertips, then slide into the tray",
    bakeDetail: "Base 10 minutes on the bottom, then toppings on and 8 to 10 minutes on top",
    extras: "Potato and rosemary, mortadella, or a simple tomato",
    tips: ["Very wet dough: use stretch and folds instead of kneading.", "Handle it gently to keep the big bubbles."],
  },
  {
    id: "sicilian",
    name: "Sicilian / Grandma",
    short: "Sicilian",
    blurb: "Thick, soft sheet-pan pizza with a golden, oily base.",
    shape: "pan",
    flour: "Strong bread flour",
    hydration: 65,
    salt: 2.2,
    oil: 3,
    sugar: 1,
    gramsPerSqIn: 3.85,
    size: { w: 13, l: 18 },
    sizes: [
      { w: 9, l: 13, label: "9 × 13″" },
      { w: 13, l: 18, label: "Half sheet" },
    ],
    count: 1,
    method: "direct",
    bulkHours: 1,
    coldHours: 24,
    proofHours: 2,
    ovenC: 250,
    ovenNote: "Home oven, bottom shelf",
    preheatMin: 45,
    bakeMin: 18,
    shapeStep: "Press into the oiled sheet pan",
    shapeDetail: "2 tbsp olive oil in the pan, press to the corners",
    bakeDetail: "15 to 20 minutes until the base is deep golden",
    extras: "Crushed tomatoes, garlic, mozzarella, parmesan",
    tips: ["Don't be shy with the oil in the pan.", "Lift a corner with a spatula to check the base."],
  },
  {
    id: "deep-dish",
    name: "Chicago deep dish",
    short: "Deep dish",
    blurb: "Tall, buttery crust baked in a deep pan, cheese first and sauce on top.",
    shape: "deep",
    flour: "Plain flour (add 10% cornmeal if you like)",
    hydration: 52,
    salt: 1.5,
    oil: 15,
    sugar: 2,
    gramsPerSqIn: 4.95,
    size: { d: 12 },
    sizes: [9, 10, 12, 14],
    count: 1,
    method: "direct",
    bulkHours: 2,
    coldHours: 12,
    proofHours: 1,
    ovenC: 220,
    ovenNote: "Home oven, middle shelf",
    preheatMin: 30,
    bakeMin: 30,
    shapeStep: "Press into the buttered deep pan",
    shapeDetail: "Push the dough 4 to 5 cm up the sides",
    bakeDetail: "25 to 35 minutes. Rest 5 minutes before slicing",
    extras: "Sliced mozzarella, sausage, chunky tomato sauce",
    tips: ["Use melted butter in place of oil for a richer crust.", "Cheese goes on first so the base doesn't go soggy."],
  },
];

export function styleById(id: string): Style {
  return STYLES.find((s) => s.id === id) ?? STYLES[0];
}
