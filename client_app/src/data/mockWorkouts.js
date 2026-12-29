import { formatDateKey, shiftDateKey } from "./mockFoods.js";

export const WORKOUT_CATEGORIES = [
  { key: "UPPER_BODY", label: "Upper body" },
  { key: "LOWER_BODY", label: "Lower body" },
];

export const WORKOUT_VIDEOS = [
  {
    id: "w-ub-dumbbells",
    title: "Upper body: dumbbell curls",
    cardTitle: "With dumbbells",
    category: "UPPER_BODY",
    durationMinutes: 11,
    durationLabel: "10.45",
    durationBucket: "<20",
    intensity: "MEDIUM",
    postOpStage: "<4_WEEKS",
    suitableFromWeek: 4,
    estimatedCalories: 110,
    sets: 3,
    exercises: 3,
    imageKey: "dumbbells",
    videoHeroKey: "videoHero",
    description:
      "Enhance muscle strength, stability, and functional movement using guided dumbbell exercises.",
  },
  {
    id: "w-ub-bands",
    title: "Upper body: band pull",
    cardTitle: "Resistance bands",
    category: "UPPER_BODY",
    durationMinutes: 8,
    durationLabel: "08.00",
    durationBucket: "<10",
    intensity: "EASY",
    postOpStage: "<1_WEEK",
    suitableFromWeek: 1,
    estimatedCalories: 80,
    sets: 2,
    exercises: 2,
    imageKey: "bands",
    videoHeroKey: "videoHero",
    description:
      "Gentle upper-back and shoulder mobility using light resistance bands at a comfortable pace.",
  },
  {
    id: "w-ub-press",
    title: "Upper body: seated shoulder press",
    cardTitle: "Seated press",
    category: "UPPER_BODY",
    durationMinutes: 22,
    durationLabel: "22.00",
    durationBucket: ">20",
    intensity: "HARD",
    postOpStage: ">4_WEEKS",
    suitableFromWeek: 6,
    estimatedCalories: 190,
    sets: 4,
    exercises: 4,
    imageKey: "dumbbells",
    videoHeroKey: "videoHero",
    description:
      "Progressive seated shoulder and arm strengthening designed for advanced recovery stages.",
  },
  {
    id: "w-lb-dumbbells",
    title: "Lower body: goblet squat",
    cardTitle: "With dumbbells",
    category: "LOWER_BODY",
    durationMinutes: 15,
    durationLabel: "15.00",
    durationBucket: "<20",
    intensity: "MEDIUM",
    postOpStage: "<4_WEEKS",
    suitableFromWeek: 4,
    estimatedCalories: 145,
    sets: 3,
    exercises: 3,
    imageKey: "dumbbells",
    videoHeroKey: "videoHero",
    description:
      "Controlled lower-body strength routine focusing on balance, glutes, and leg endurance.",
  },
  {
    id: "w-lb-bands",
    title: "Lower body: lunges",
    cardTitle: "Resistance bands",
    category: "LOWER_BODY",
    durationMinutes: 9,
    durationLabel: "09.15",
    durationBucket: "<10",
    intensity: "EASY",
    postOpStage: "<1_WEEK",
    suitableFromWeek: 2,
    estimatedCalories: 95,
    sets: 2,
    exercises: 2,
    imageKey: "bands",
    videoHeroKey: "videoHero",
    description:
      "Low-impact assisted band lunges to build leg stability without straining your core.",
  },
  {
    id: "w-lb-endurance",
    title: "Lower body: step endurance",
    cardTitle: "Step endurance",
    category: "LOWER_BODY",
    durationMinutes: 25,
    durationLabel: "25.00",
    durationBucket: ">20",
    intensity: "HARD",
    postOpStage: ">4_WEEKS",
    suitableFromWeek: 8,
    estimatedCalories: 220,
    sets: 4,
    exercises: 4,
    imageKey: "bands",
    videoHeroKey: "videoHero",
    description:
      "Sustained lower-body conditioning session for later recovery milestones.",
  },
];

export function buildInitialWorkoutHistory(referenceDate = new Date()) {
  const todayKey = formatDateKey(referenceDate);
  // Seed Mon, Tue, Thu of the current week so "This week: 3 of 5 workouts" matches 15-0-WB02 and 17-WB06
  const dayOfWeek = referenceDate.getDay(); // 0=Sun..6=Sat
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monKey = shiftDateKey(todayKey, diffToMon);
  const tueKey = shiftDateKey(monKey, 1);
  const thuKey = shiftDateKey(monKey, 3);
  const prevWeek1 = shiftDateKey(monKey, -5);
  const prevWeek2 = shiftDateKey(monKey, -3);

  return [
    {
      id: "ws-1",
      workoutId: "w-ub-dumbbells",
      title: "Upper body: dumbbell curls",
      category: "UPPER_BODY",
      dateKey: monKey,
      durationMinutes: 35,
      caloriesBurned: 320,
      exercises: 7,
      sets: 3,
      intensity: "MEDIUM",
    },
    {
      id: "ws-2",
      workoutId: "w-ub-bands",
      title: "Upper body: band pull",
      category: "UPPER_BODY",
      dateKey: tueKey,
      durationMinutes: 30,
      caloriesBurned: 260,
      exercises: 6,
      sets: 3,
      intensity: "EASY",
    },
    {
      id: "ws-3",
      workoutId: "w-lb-dumbbells",
      title: "Lower body: goblet squat",
      category: "LOWER_BODY",
      dateKey: thuKey,
      durationMinutes: 35,
      caloriesBurned: 310,
      exercises: 7,
      sets: 3,
      intensity: "MEDIUM",
    },
    {
      id: "ws-4",
      workoutId: "w-lb-bands",
      title: "Lower body: lunges",
      category: "LOWER_BODY",
      dateKey: prevWeek1,
      durationMinutes: 25,
      caloriesBurned: 220,
      exercises: 5,
      sets: 2,
      intensity: "EASY",
    },
    {
      id: "ws-5",
      workoutId: "w-ub-dumbbells",
      title: "Upper body: dumbbell curls",
      category: "UPPER_BODY",
      dateKey: prevWeek2,
      durationMinutes: 30,
      caloriesBurned: 280,
      exercises: 6,
      sets: 3,
      intensity: "MEDIUM",
    },
  ];
}

export const INITIAL_WORKOUT_CHECKLIST = [
  { id: "chk-1", label: "Cleared for light activity by your care team", checked: true },
  { id: "chk-2", label: "Water bottle nearby to stay hydrated", checked: true },
  { id: "chk-3", label: "Comfortable supportive footwear and clear floor space", checked: false },
  { id: "chk-4", label: "Check incision comfort before lifting any weights", checked: false },
  { id: "chk-5", label: "5-minute gentle breathing warm-up complete", checked: false },
];

export const WORKOUT_DOS_AND_DONTS = {
  dos: [
    "Start slowly with short, guided sessions matched to your recovery week.",
    "Breathe evenly throughout every movement—exhale on effort.",
    "Stop immediately and rest if you feel dizziness, sharp pain, or shortness of breath.",
    "Track your completed workouts so your care team can monitor consistency.",
  ],
  donts: [
    "Do not lift heavy weights or strain your abdomen without clinician clearance.",
    "Do not skip warm-up or cool-down stretching.",
    "Do not push through fever, fatigue, or unusual soreness.",
    "Do not ignore hydration before and after your session.",
  ],
};
