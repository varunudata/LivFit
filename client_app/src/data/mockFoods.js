export const MEAL_SLOTS = [
  { key: "BREAKFAST", label: "Breakfast" },
  { key: "MORNING_SNACK", label: "Morning snack" },
  { key: "LUNCH", label: "Lunch" },
  { key: "EVENING_SNACK", label: "Evening snack" },
  { key: "DINNER", label: "Dinner" },
];

export const FOOD_LIBRARY = [
  {
    id: "idli",
    name: "Idli",
    tableLabel: "Idli (pieces)",
    unit: "piece",
    kcal: 60,
    protein: 2,
    carbs: 12,
    fat: 0.3,
    salt: 0.2,
    fluid: 30,
  },
  {
    id: "sambar",
    name: "Sambar (bowl)",
    tableLabel: "Sambar (bowls)",
    unit: "bowl",
    kcal: 130,
    protein: 6,
    carbs: 18,
    fat: 4,
    salt: 0.9,
    fluid: 150,
  },
  {
    id: "biscuits",
    name: "Biscuits",
    tableLabel: "Biscuits (pieces)",
    unit: "piece",
    kcal: 45,
    protein: 0.6,
    carbs: 7,
    fat: 1.6,
    salt: 0.1,
    fluid: 0,
  },
  {
    id: "buttermilk",
    name: "Buttermilk (glass)",
    tableLabel: "Buttermilk (glasses)",
    unit: "glass",
    kcal: 40,
    protein: 2,
    carbs: 5,
    fat: 1,
    salt: 0.5,
    fluid: 200,
  },
  {
    id: "curd_rice",
    name: "Curd rice (bowl)",
    tableLabel: "Curd rice (bowls)",
    unit: "bowl",
    kcal: 320,
    protein: 9,
    carbs: 48,
    fat: 10,
    salt: 0.8,
    fluid: 150,
  },
  {
    id: "samosa",
    name: "Samosa",
    tableLabel: "Samosa (pieces)",
    unit: "piece",
    kcal: 260,
    protein: 4,
    carbs: 30,
    fat: 14,
    salt: 0.6,
    fluid: 10,
  },
  {
    id: "pasta",
    name: "Pasta (bowl)",
    tableLabel: "Pasta (bowls)",
    unit: "bowl",
    kcal: 360,
    protein: 12,
    carbs: 62,
    fat: 8,
    salt: 0.9,
    fluid: 80,
  },
  {
    id: "sprouts",
    name: "Sprouts (bowl)",
    tableLabel: "Sprouts (bowls)",
    unit: "bowl",
    kcal: 120,
    protein: 9,
    carbs: 20,
    fat: 1,
    salt: 0.1,
    fluid: 60,
  },
  {
    id: "eggs",
    name: "Eggs",
    tableLabel: "Eggs",
    unit: "piece",
    kcal: 75,
    protein: 6.5,
    carbs: 0.6,
    fat: 5,
    salt: 0.15,
    fluid: 35,
  },
  {
    id: "water",
    name: "Water (glass)",
    tableLabel: "Water (glasses)",
    unit: "glass",
    kcal: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    salt: 0,
    fluid: 250,
  },
  {
    id: "oats",
    name: "Oats porridge (bowl)",
    tableLabel: "Oats porridge (bowls)",
    unit: "bowl",
    kcal: 210,
    protein: 7,
    carbs: 36,
    fat: 4,
    salt: 0.2,
    fluid: 180,
  },
  {
    id: "dal",
    name: "Dal (bowl)",
    tableLabel: "Dal (bowls)",
    unit: "bowl",
    kcal: 180,
    protein: 10,
    carbs: 26,
    fat: 3.5,
    salt: 0.6,
    fluid: 140,
  },
  {
    id: "chapati",
    name: "Chapati",
    tableLabel: "Chapati (pieces)",
    unit: "piece",
    kcal: 110,
    protein: 3.5,
    carbs: 20,
    fat: 2,
    salt: 0.15,
    fluid: 10,
  },
];

export const FOOD_BY_ID = Object.fromEntries(
  FOOD_LIBRARY.map((food) => [food.id, food]),
);

export function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function shiftDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return formatDateKey(dt);
}

export function createDefaultDayMeals() {
  return {
    BREAKFAST: [
      { id: "b1", foodId: "idli", quantity: 3 },
      { id: "b2", foodId: "sambar", quantity: 1 },
    ],
    MORNING_SNACK: [
      { id: "ms1", foodId: "biscuits", quantity: 5 },
      { id: "ms2", foodId: "buttermilk", quantity: 1 },
    ],
    LUNCH: [{ id: "l1", foodId: "curd_rice", quantity: 1 }],
    EVENING_SNACK: [{ id: "es1", foodId: "samosa", quantity: 1 }],
    DINNER: [
      { id: "d1", foodId: "pasta", quantity: 1 },
      { id: "d2", foodId: "sprouts", quantity: 1 },
    ],
  };
}

export function createEmptyDayMeals() {
  return {
    BREAKFAST: [],
    MORNING_SNACK: [],
    LUNCH: [],
    EVENING_SNACK: [],
    DINNER: [],
  };
}

export function buildInitialDietLogs(referenceDate = new Date()) {
  const todayKey = formatDateKey(referenceDate);
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const twoDaysAgoKey = shiftDateKey(todayKey, -2);
  const threeDaysAgoKey = shiftDateKey(todayKey, -3);
  const fourDaysAgoKey = shiftDateKey(todayKey, -4);
  const fiveDaysAgoKey = shiftDateKey(todayKey, -5);
  const sixDaysAgoKey = shiftDateKey(todayKey, -6);

  return {
    [todayKey]: createDefaultDayMeals(),
    [yesterdayKey]: createDefaultDayMeals(),
    [twoDaysAgoKey]: {
      BREAKFAST: [
        { id: "d2-b1", foodId: "oats", quantity: 1 },
        { id: "d2-b2", foodId: "eggs", quantity: 2 },
      ],
      MORNING_SNACK: [{ id: "d2-ms1", foodId: "water", quantity: 2 }],
      LUNCH: [
        { id: "d2-l1", foodId: "chapati", quantity: 2 },
        { id: "d2-l2", foodId: "dal", quantity: 1 },
        { id: "d2-l3", foodId: "curd_rice", quantity: 1 },
      ],
      EVENING_SNACK: [{ id: "d2-es1", foodId: "sprouts", quantity: 1 }],
      DINNER: [
        { id: "d2-d1", foodId: "idli", quantity: 3 },
        { id: "d2-d2", foodId: "sambar", quantity: 1 },
        { id: "d2-d3", foodId: "water", quantity: 3 },
      ],
    },
    [threeDaysAgoKey]: {
      BREAKFAST: [
        { id: "d3-b1", foodId: "idli", quantity: 3 },
        { id: "d3-b2", foodId: "eggs", quantity: 2 },
      ],
      MORNING_SNACK: [
        { id: "d3-ms1", foodId: "biscuits", quantity: 4 },
        { id: "d3-ms2", foodId: "water", quantity: 2 },
      ],
      LUNCH: [
        { id: "d3-l1", foodId: "curd_rice", quantity: 1 },
        { id: "d3-l2", foodId: "dal", quantity: 1 },
      ],
      EVENING_SNACK: [{ id: "d3-es1", foodId: "buttermilk", quantity: 1 }],
      DINNER: [
        { id: "d3-d1", foodId: "chapati", quantity: 2 },
        { id: "d3-d2", foodId: "sprouts", quantity: 1 },
        { id: "d3-d3", foodId: "water", quantity: 3 },
      ],
    },
    [fourDaysAgoKey]: {
      BREAKFAST: [
        { id: "d4-b1", foodId: "eggs", quantity: 2 },
        { id: "d4-b2", foodId: "oats", quantity: 1 },
      ],
      MORNING_SNACK: [{ id: "d4-ms1", foodId: "water", quantity: 2 }],
      LUNCH: [
        { id: "d4-l1", foodId: "curd_rice", quantity: 1 },
        { id: "d4-l2", foodId: "sambar", quantity: 1 },
      ],
      EVENING_SNACK: [{ id: "d4-es1", foodId: "biscuits", quantity: 5 }],
      DINNER: [
        { id: "d4-d1", foodId: "pasta", quantity: 1 },
        { id: "d4-d2", foodId: "water", quantity: 3 },
      ],
    },
    [fiveDaysAgoKey]: {
      BREAKFAST: [
        { id: "d5-b1", foodId: "idli", quantity: 3 },
        { id: "d5-b2", foodId: "eggs", quantity: 2 },
      ],
      MORNING_SNACK: [{ id: "d5-ms1", foodId: "buttermilk", quantity: 1 }],
      LUNCH: [
        { id: "d5-l1", foodId: "chapati", quantity: 2 },
        { id: "d5-l2", foodId: "dal", quantity: 1 },
      ],
      EVENING_SNACK: [{ id: "d5-es1", foodId: "samosa", quantity: 1 }],
      DINNER: [
        { id: "d5-d1", foodId: "curd_rice", quantity: 1 },
        { id: "d5-d2", foodId: "sprouts", quantity: 1 },
        { id: "d5-d3", foodId: "water", quantity: 3 },
      ],
    },
    [sixDaysAgoKey]: {
      BREAKFAST: [
        { id: "d6-b1", foodId: "eggs", quantity: 2 },
        { id: "d6-b2", foodId: "idli", quantity: 3 },
      ],
      MORNING_SNACK: [{ id: "d6-ms1", foodId: "water", quantity: 3 }],
      LUNCH: [
        { id: "d6-l1", foodId: "curd_rice", quantity: 1 },
        { id: "d6-l2", foodId: "sambar", quantity: 1 },
      ],
      EVENING_SNACK: [{ id: "d6-es1", foodId: "biscuits", quantity: 6 }],
      DINNER: [
        { id: "d6-d1", foodId: "dal", quantity: 1 },
        { id: "d6-d2", foodId: "chapati", quantity: 2 },
        { id: "d6-d3", foodId: "water", quantity: 2 },
      ],
    },
  };
}

export const SAMPLE_MEAL_PLANS = [
  {
    id: "mp-1",
    title: "Balanced Low-Salt Recovery Plan",
    subtitle: "Sample nutritionist template — Phase 4 will load assigned plans",
    targetSummary: "2,200 kcal · 90 g protein · ≤ 5 g salt · 2,000 ml fluid",
    meals: [
      "Breakfast: 3 Idli + 1 bowl low-salt Sambar",
      "Morning snack: 1 glass Buttermilk + handful of Sprouts",
      "Lunch: 1 bowl Curd rice + 1 bowl Dal",
      "Evening snack: 1 bowl Oats porridge",
      "Dinner: 2 Chapati + 1 bowl Dal + fresh Sprouts",
    ],
  },
  {
    id: "mp-2",
    title: "High-Protein Gentle Digestion Plan",
    subtitle: "Sample template for steady daily energy",
    targetSummary: "2,100 kcal · 85 g protein · ≤ 5 g salt · 2,000 ml fluid",
    meals: [
      "Breakfast: 2 Boiled Eggs + 1 bowl Oats porridge",
      "Morning snack: 1 glass Buttermilk",
      "Lunch: 2 Chapati + 1 bowl Dal + Curd rice",
      "Evening snack: 1 bowl Sprouts",
      "Dinner: 3 Idli + 1 bowl Sambar",
    ],
  },
];

export const SAMPLE_RECIPES = [
  {
    id: "rec-1",
    title: "Light Vegetable Sambar",
    prepTime: "20 min",
    macros: "130 kcal · 6 g protein · 0.9 g salt",
    summary: "Steamed lentils simmered with soft vegetables and minimal added salt.",
  },
  {
    id: "rec-2",
    title: "Moong Sprouts Bowl",
    prepTime: "10 min",
    macros: "120 kcal · 9 g protein · 0.1 g salt",
    summary: "Lightly steamed green gram sprouts tossed with lemon and cucumber.",
  },
  {
    id: "rec-3",
    title: "Warm Oats & Ginger Porridge",
    prepTime: "12 min",
    macros: "210 kcal · 7 g protein · 0.2 g salt",
    summary: "Easy-to-digest whole oats cooked soft for gentle morning energy.",
  },
];
