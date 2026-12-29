/**
 * Internally consistent mock dataset matching all 25 LIVfit Care web design PNGs
 * (WEB04 through WEB19). Phase 4 will replace this with live API calls.
 */

export const INITIAL_STAFF_PROFILE = {
  fullName: "Dr. Priya Nair",
  email: "priya.nair@livfitcare.org",
  role: "Admin",
};

export const INITIAL_STAFF_MEMBERS = [
  {
    id: "st-1",
    fullName: "Dr. Priya Nair",
    email: "priya.nair@livfitcare.org",
    role: "Admin",
    status: "Active",
  },
  {
    id: "st-2",
    fullName: "Dr. Rajesh Menon",
    email: "rajesh.menon@livfitcare.org",
    role: "Doctor",
    status: "Active",
  },
  {
    id: "st-3",
    fullName: "Kavitha Rao",
    email: "kavitha.rao@livfitcare.org",
    role: "Nutritionist",
    status: "Active",
  },
];

export const INITIAL_DAILY_TARGETS = {
  calories: 2200,
  protein: 90,
  carbs: 280,
  fat: 70,
  salt: 5,
  fluid: 2000,
};

export const INITIAL_NOTIFICATION_PREFS = {
  emailNewHelpRequest: true,
  emailNewMessage: true,
  inAppLowWorkoutAlert: true,
  inAppDietMissedAlert: false,
};

export const INITIAL_ACTIVITY_LOG = [
  {
    id: "al-1",
    actor: "Dr. Priya Nair",
    action: "Reviewed Arun K diet history (24 Dec 2026)",
    when: "10 min ago",
  },
  {
    id: "al-2",
    actor: "Kavitha Rao",
    action: "Updated default daily salt target to 5 g",
    when: "Yesterday",
  },
  {
    id: "al-3",
    actor: "Dr. Rajesh Menon",
    action: "Added Goblet squat workout video tag",
    when: "22 Dec 2026",
  },
];

export const INITIAL_FOODS = [
  {
    id: "f-idli",
    name: "Idli",
    unit: "piece",
    kcal: 60,
    protein: 2,
    carbs: 12,
    fat: 0.3,
    salt: 0.2,
    fluid: 30,
  },
  {
    id: "f-sambar",
    name: "Sambar (bowl)",
    unit: "bowl",
    kcal: 130,
    protein: 6,
    carbs: 18,
    fat: 4,
    salt: 0.9,
    fluid: 150,
  },
  {
    id: "f-biscuits",
    name: "Biscuits",
    unit: "piece",
    kcal: 45,
    protein: 0.6,
    carbs: 7,
    fat: 1.6,
    salt: 0.1,
    fluid: 0,
  },
  {
    id: "f-buttermilk",
    name: "Buttermilk (glass)",
    unit: "glass",
    kcal: 40,
    protein: 2,
    carbs: 5,
    fat: 1,
    salt: 0.5,
    fluid: 200,
  },
  {
    id: "f-curd-rice",
    name: "Curd rice (bowl)",
    unit: "bowl",
    kcal: 320,
    protein: 9,
    carbs: 48,
    fat: 10,
    salt: 0.8,
    fluid: 150,
  },
  {
    id: "f-samosa",
    name: "Samosa",
    unit: "piece",
    kcal: 260,
    protein: 4,
    carbs: 30,
    fat: 14,
    salt: 0.6,
    fluid: 10,
  },
  {
    id: "f-pasta",
    name: "Pasta (bowl)",
    unit: "bowl",
    kcal: 360,
    protein: 12,
    carbs: 62,
    fat: 8,
    salt: 0.9,
    fluid: 80,
  },
  {
    id: "f-sprouts",
    name: "Sprouts (bowl)",
    unit: "bowl",
    kcal: 120,
    protein: 9,
    carbs: 20,
    fat: 1,
    salt: 0.1,
    fluid: 60,
  },
];

export const INITIAL_VIDEOS = [
  {
    id: "v-dumbbell-curls",
    title: "Dumbbell curls",
    category: "Upper body",
    duration: "10:00",
    durationLabel: "10 min",
    intensity: "Medium",
    fromWeek: 4,
    sourceType: "link",
    videoUrl: "https://vimeo.com/100000001",
    fileName: "",
  },
  {
    id: "v-band-pull",
    title: "Band pull",
    category: "Upper body",
    duration: "08:00",
    durationLabel: "8 min",
    intensity: "Easy",
    fromWeek: 1,
    sourceType: "link",
    videoUrl: "https://vimeo.com/100000002",
    fileName: "",
  },
  {
    id: "v-goblet-squat",
    title: "Goblet squat",
    category: "Lower body",
    duration: "15:00",
    durationLabel: "15 min",
    intensity: "Medium",
    fromWeek: 4,
    sourceType: "link",
    videoUrl: "https://vimeo.com/100000003",
    fileName: "",
  },
];

const ARUN_FOOD_WEEK_14_20 = {
  periodLabel: "14 – 20 Dec",
  subtitle: "Arun K. Sample data, all meals combined.",
  waterL: "8 L",
  totalFluidsL: "12.6 L",
  differentFoods: 9,
  rows: [
    { food: "Idli", total: 18, unit: "pieces" },
    { food: "Sambar", total: 7, unit: "bowls" },
    { food: "Biscuits", total: 30, unit: "pieces" },
    { food: "Buttermilk", total: 6, unit: "glasses" },
    { food: "Curd rice", total: 5, unit: "bowls" },
    { food: "Samosa", total: 4, unit: "pieces" },
    { food: "Pasta", total: 3, unit: "bowls" },
    { food: "Sprouts", total: 4, unit: "bowls" },
    { food: "Water", total: 32, unit: "glasses (250 ml)" },
  ],
};

const ARUN_FOOD_WEEK_07_13 = {
  periodLabel: "7 – 13 Dec",
  subtitle: "Arun K. Sample data, all meals combined.",
  waterL: "7.5 L",
  totalFluidsL: "11.8 L",
  differentFoods: 7,
  rows: [
    { food: "Idli", total: 16, unit: "pieces" },
    { food: "Sambar", total: 6, unit: "bowls" },
    { food: "Curd rice", total: 6, unit: "bowls" },
    { food: "Buttermilk", total: 5, unit: "glasses" },
    { food: "Sprouts", total: 5, unit: "bowls" },
    { food: "Biscuits", total: 20, unit: "pieces" },
    { food: "Water", total: 30, unit: "glasses (250 ml)" },
  ],
};

const ARUN_FOOD_MONTH_NOV = {
  periodLabel: "November 2026",
  subtitle: "Arun K. Sample data, all meals combined.",
  waterL: "34 L",
  totalFluidsL: "57 L",
  differentFoods: 9,
  rows: [
    { food: "Idli", total: 70, unit: "pieces" },
    { food: "Sambar", total: 28, unit: "bowls" },
    { food: "Biscuits", total: 125, unit: "pieces" },
    { food: "Buttermilk", total: 24, unit: "glasses" },
    { food: "Curd rice", total: 22, unit: "bowls" },
    { food: "Samosa", total: 13, unit: "pieces" },
    { food: "Pasta", total: 11, unit: "bowls" },
    { food: "Sprouts", total: 19, unit: "bowls" },
    { food: "Water", total: 136, unit: "glasses (250 ml)" },
  ],
};

const ARUN_FOOD_MONTH_DEC = {
  periodLabel: "December 2026",
  subtitle: "Arun K. Sample data, all meals combined.",
  waterL: "28 L",
  totalFluidsL: "45 L",
  differentFoods: 9,
  rows: [
    { food: "Idli", total: 54, unit: "pieces" },
    { food: "Sambar", total: 22, unit: "bowls" },
    { food: "Biscuits", total: 90, unit: "pieces" },
    { food: "Buttermilk", total: 19, unit: "glasses" },
    { food: "Curd rice", total: 18, unit: "bowls" },
    { food: "Samosa", total: 9, unit: "pieces" },
    { food: "Pasta", total: 8, unit: "bowls" },
    { food: "Sprouts", total: 15, unit: "bowls" },
    { food: "Water", total: 112, unit: "glasses (250 ml)" },
  ],
};

function makeDietPeriods(name, scale = 1, isArun = false) {
  const s = (n) => Math.round(n * scale);
  const sf = (n) => Number((n * scale).toFixed(1));

  return {
    daily: [
      {
        label: "23 Dec 2026",
        meals: [
          { meal: "Breakfast", foods: "Idli × 2, Sambar (bowl) × 1", kcal: s(250), protein: s(10) },
          { meal: "Morning snack", foods: "Buttermilk (glass) × 1", kcal: s(40), protein: s(2) },
          { meal: "Lunch", foods: "Curd rice (bowl) × 1, Sprouts (bowl) × 1", kcal: s(440), protein: s(18) },
          { meal: "Evening snack", foods: "Biscuits × 4", kcal: s(180), protein: s(2) },
          { meal: "Dinner", foods: "Pasta (bowl) × 1", kcal: s(360), protein: s(12) },
        ],
        totalKcal: s(1270),
        totalProtein: s(44),
        carbs: s(212),
        fat: sf(31.2),
        salt: sf(3.8),
        fluid: s(680),
      },
      {
        label: "24 Dec 2026",
        meals: [
          { meal: "Breakfast", foods: "Idli × 3, Sambar (bowl) × 1", kcal: s(310), protein: s(12) },
          { meal: "Morning snack", foods: "Biscuits × 5, Buttermilk (glass) × 1", kcal: s(265), protein: s(5) },
          { meal: "Lunch", foods: "Curd rice (bowl) × 1", kcal: s(320), protein: s(9) },
          { meal: "Evening snack", foods: "Samosa × 1", kcal: s(260), protein: s(4) },
          { meal: "Dinner", foods: "Pasta (bowl) × 1, Sprouts (bowl) × 1", kcal: s(480), protein: s(21) },
        ],
        totalKcal: s(1635),
        totalProtein: s(51),
        carbs: s(254),
        fat: sf(46.9),
        salt: sf(4.9),
        fluid: s(740),
      },
    ],
    weekly: [
      {
        label: "7 – 13 Dec",
        rows: [
          { period: "7 Dec", avgKcal: s(1740), protein: `${s(76)} g`, carbs: `${s(215)} g`, fat: `${s(60)} g`, salt: `${sf(5.1)} g`, fluid: `${sf(1.7)} L` },
          { period: "8 Dec", avgKcal: s(1760), protein: `${s(78)} g`, carbs: `${s(218)} g`, fat: `${s(61)} g`, salt: `${sf(5.0)} g`, fluid: `${sf(1.7)} L` },
          { period: "9 Dec", avgKcal: s(1785), protein: `${s(80)} g`, carbs: `${s(220)} g`, fat: `${s(62)} g`, salt: `${sf(5.2)} g`, fluid: `${sf(1.8)} L` },
          { period: "10 Dec", avgKcal: s(1790), protein: `${s(80)} g`, carbs: `${s(222)} g`, fat: `${s(62)} g`, salt: `${sf(5.2)} g`, fluid: `${sf(1.8)} L` },
          { period: "11 Dec", avgKcal: s(1800), protein: `${s(81)} g`, carbs: `${s(224)} g`, fat: `${s(63)} g`, salt: `${sf(5.3)} g`, fluid: `${sf(1.8)} L` },
          { period: "12 Dec", avgKcal: s(1805), protein: `${s(81)} g`, carbs: `${s(225)} g`, fat: `${s(64)} g`, salt: `${sf(5.4)} g`, fluid: `${sf(1.8)} L` },
          { period: "13 Dec", avgKcal: s(1810), protein: `${s(82)} g`, carbs: `${s(226)} g`, fat: `${s(64)} g`, salt: `${sf(5.4)} g`, fluid: `${sf(1.8)} L` },
        ],
        modal: isArun
          ? ARUN_FOOD_WEEK_07_13
          : {
              ...ARUN_FOOD_WEEK_07_13,
              subtitle: `${name}. Sample data, all meals combined.`,
              rows: ARUN_FOOD_WEEK_07_13.rows.map((r) => ({ ...r, total: s(r.total) })),
            },
      },
      {
        label: "14 – 20 Dec",
        rows: [
          { period: "14 Dec", avgKcal: s(1812), protein: `${s(82)} g`, carbs: `${s(228)} g`, fat: `${s(66)} g`, salt: `${sf(5.5)} g`, fluid: `${sf(1.8)} L` },
          { period: "15 Dec", avgKcal: s(1820), protein: `${s(82)} g`, carbs: `${s(228)} g`, fat: `${s(66)} g`, salt: `${sf(5.5)} g`, fluid: `${sf(1.8)} L` },
          { period: "16 Dec", avgKcal: s(1828), protein: `${s(82)} g`, carbs: `${s(228)} g`, fat: `${s(66)} g`, salt: `${sf(5.5)} g`, fluid: `${sf(1.8)} L` },
          { period: "17 Dec", avgKcal: s(1836), protein: `${s(82)} g`, carbs: `${s(228)} g`, fat: `${s(66)} g`, salt: `${sf(5.5)} g`, fluid: `${sf(1.8)} L` },
          { period: "18 Dec", avgKcal: s(1844), protein: `${s(82)} g`, carbs: `${s(228)} g`, fat: `${s(66)} g`, salt: `${sf(5.5)} g`, fluid: `${sf(1.8)} L` },
          { period: "19 Dec", avgKcal: s(1852), protein: `${s(82)} g`, carbs: `${s(228)} g`, fat: `${s(66)} g`, salt: `${sf(5.5)} g`, fluid: `${sf(1.8)} L` },
          { period: "20 Dec", avgKcal: s(1860), protein: `${s(82)} g`, carbs: `${s(228)} g`, fat: `${s(66)} g`, salt: `${sf(5.5)} g`, fluid: `${sf(1.8)} L` },
        ],
        modal: isArun
          ? ARUN_FOOD_WEEK_14_20
          : {
              ...ARUN_FOOD_WEEK_14_20,
              subtitle: `${name}. Sample data, all meals combined.`,
              rows: ARUN_FOOD_WEEK_14_20.rows.map((r) => ({ ...r, total: s(r.total) })),
            },
      },
    ],
    monthly: [
      {
        label: "November 2026",
        rows: [
          { period: "Week 1", avgKcal: s(1870), protein: `${s(85)} g`, carbs: `${s(240)} g`, fat: `${s(64)} g`, salt: `${sf(5.2)} g`, fluid: `${sf(1.9)} L` },
          { period: "Week 2", avgKcal: s(1900), protein: `${s(85)} g`, carbs: `${s(240)} g`, fat: `${s(64)} g`, salt: `${sf(5.2)} g`, fluid: `${sf(1.9)} L` },
          { period: "Week 3", avgKcal: s(1930), protein: `${s(85)} g`, carbs: `${s(240)} g`, fat: `${s(64)} g`, salt: `${sf(5.2)} g`, fluid: `${sf(1.9)} L` },
          { period: "Week 4", avgKcal: s(1960), protein: `${s(85)} g`, carbs: `${s(240)} g`, fat: `${s(64)} g`, salt: `${sf(5.2)} g`, fluid: `${sf(1.9)} L` },
        ],
        modal: isArun
          ? ARUN_FOOD_MONTH_NOV
          : {
              ...ARUN_FOOD_MONTH_NOV,
              subtitle: `${name}. Sample data, all meals combined.`,
              rows: ARUN_FOOD_MONTH_NOV.rows.map((r) => ({ ...r, total: s(r.total) })),
            },
      },
      {
        label: "December 2026",
        rows: [
          { period: "Week 1", avgKcal: s(1810), protein: `${s(82)} g`, carbs: `${s(226)} g`, fat: `${s(62)} g`, salt: `${sf(5.0)} g`, fluid: `${sf(1.8)} L` },
          { period: "Week 2", avgKcal: s(1835), protein: `${s(83)} g`, carbs: `${s(230)} g`, fat: `${s(64)} g`, salt: `${sf(5.3)} g`, fluid: `${sf(1.8)} L` },
          { period: "Week 3", avgKcal: s(1855), protein: `${s(84)} g`, carbs: `${s(232)} g`, fat: `${s(65)} g`, salt: `${sf(5.4)} g`, fluid: `${sf(1.9)} L` },
          { period: "Week 4", avgKcal: s(1790), protein: `${s(79)} g`, carbs: `${s(225)} g`, fat: `${s(61)} g`, salt: `${sf(4.9)} g`, fluid: `${sf(1.7)} L` },
        ],
        modal: isArun
          ? ARUN_FOOD_MONTH_DEC
          : {
              ...ARUN_FOOD_MONTH_DEC,
              subtitle: `${name}. Sample data, all meals combined.`,
              rows: ARUN_FOOD_MONTH_DEC.rows.map((r) => ({ ...r, total: s(r.total) })),
            },
      },
    ],
  };
}

function makeWorkoutPeriods(name, hasZeroThisWeek = false) {
  return {
    daily: [
      {
        label: "21 Dec 2026",
        rows: hasZeroThisWeek
          ? []
          : [
              { video: "Band pull", intensity: "Easy", time: "8 min", status: "Done" },
              { video: "Goblet squat", intensity: "Medium", time: "15 min", status: "Done" },
            ],
      },
      {
        label: "22 Dec 2026",
        rows: hasZeroThisWeek
          ? []
          : [
              { video: "Full body", intensity: "Medium", time: "25 min", status: "Done" },
              { video: "Dumbbell curls", intensity: "Easy", time: "10 min", status: "Done" },
            ],
      },
    ],
    weekly: [
      {
        label: "7 – 13 Dec",
        rows: hasZeroThisWeek
          ? []
          : [
              { period: "8 Dec", workouts: 1, time: "30 min", calories: "270 kcal", exercises: 3 },
              { period: "11 Dec", workouts: 1, time: "40 min", calories: "350 kcal", exercises: 4 },
            ],
        modal: {
          periodLabel: "7 – 13 Dec",
          subtitle: hasZeroThisWeek
            ? `${name}. 0 workout days logged this week.`
            : `${name}. 2 workout days, 7 videos, 70 min.`,
          upperCount: hasZeroThisWeek ? "0 videos" : "4 videos",
          lowerCount: hasZeroThisWeek ? "0 videos" : "3 videos",
          rows: hasZeroThisWeek
            ? []
            : [
                { category: "Upper body", workout: "Dumbbell curls", timesDone: 2, totalTime: "20 min" },
                { category: "Upper body", workout: "Band pull", timesDone: 2, totalTime: "16 min" },
                { category: "Lower body", workout: "Goblet squat", timesDone: 3, totalTime: "34 min" },
              ],
        },
      },
      {
        label: "14 – 20 Dec",
        rows: hasZeroThisWeek
          ? []
          : [
              { period: "14 Dec", workouts: 1, time: "35 min", calories: "320 kcal", exercises: 3 },
              { period: "16 Dec", workouts: 1, time: "45 min", calories: "410 kcal", exercises: 4 },
              { period: "19 Dec", workouts: 1, time: "50 min", calories: "420 kcal", exercises: 5 },
            ],
        modal: {
          periodLabel: "14 – 20 Dec",
          subtitle: hasZeroThisWeek
            ? `${name}. 0 workout days logged this week.`
            : `${name}. 3 workout days, 12 videos, 130 min.`,
          upperCount: hasZeroThisWeek ? "0 videos" : "8 videos",
          lowerCount: hasZeroThisWeek ? "0 videos" : "4 videos",
          rows: hasZeroThisWeek
            ? []
            : [
                { category: "Upper body", workout: "Dumbbell curls", timesDone: 3, totalTime: "30 min" },
                { category: "Upper body", workout: "Band pull", timesDone: 5, totalTime: "40 min" },
                { category: "Lower body", workout: "Goblet squat", timesDone: 4, totalTime: "60 min" },
              ],
        },
      },
    ],
    monthly: [
      {
        label: "November 2026",
        rows: hasZeroThisWeek
          ? [
              { period: "Week 1", workouts: 1, time: "25 min", calories: "210 kcal", exercises: 2 },
            ]
          : [
              { period: "Week 1", workouts: 2, time: "80 min", calories: "700 kcal", exercises: 7 },
              { period: "Week 2", workouts: 3, time: "120 min", calories: "1050 kcal", exercises: 11 },
              { period: "Week 3", workouts: 3, time: "120 min", calories: "1050 kcal", exercises: 11 },
              { period: "Week 4", workouts: 4, time: "160 min", calories: "1400 kcal", exercises: 14 },
            ],
        modal: {
          periodLabel: "November 2026",
          subtitle: hasZeroThisWeek
            ? `${name}. 1 workout day, 2 videos, 25 min.`
            : `${name}. 12 workout days, 43 videos, 480 min.`,
          upperCount: hasZeroThisWeek ? "2 videos" : "27 videos",
          lowerCount: hasZeroThisWeek ? "0 videos" : "16 videos",
          rows: hasZeroThisWeek
            ? [
                { category: "Upper body", workout: "Band pull", timesDone: 2, totalTime: "25 min" },
              ]
            : [
                { category: "Upper body", workout: "Dumbbell curls", timesDone: 12, totalTime: "120 min" },
                { category: "Upper body", workout: "Band pull", timesDone: 15, totalTime: "120 min" },
                { category: "Lower body", workout: "Goblet squat", timesDone: 16, totalTime: "240 min" },
              ],
        },
      },
      {
        label: "December 2026",
        rows: hasZeroThisWeek
          ? []
          : [
              { period: "Week 1", workouts: 2, time: "70 min", calories: "620 kcal", exercises: 7 },
              { period: "Week 2", workouts: 3, time: "130 min", calories: "1150 kcal", exercises: 12 },
              { period: "Week 3", workouts: 2, time: "75 min", calories: "660 kcal", exercises: 6 },
            ],
        modal: {
          periodLabel: "December 2026",
          subtitle: hasZeroThisWeek
            ? `${name}. 0 workout days logged this month.`
            : `${name}. 7 workout days, 25 videos, 275 min.`,
          upperCount: hasZeroThisWeek ? "0 videos" : "16 videos",
          lowerCount: hasZeroThisWeek ? "0 videos" : "9 videos",
          rows: hasZeroThisWeek
            ? []
            : [
                { category: "Upper body", workout: "Dumbbell curls", timesDone: 7, totalTime: "70 min" },
                { category: "Upper body", workout: "Band pull", timesDone: 9, totalTime: "85 min" },
                { category: "Lower body", workout: "Goblet squat", timesDone: 9, totalTime: "120 min" },
              ],
        },
      },
    ],
  };
}

export const INITIAL_USERS = [
  {
    id: "arun-k",
    name: "Arun K",
    type: "Recipient",
    weekSinceSurgery: 6,
    dietLoggedPct: 82,
    workoutsDone: 3,
    workoutsGoal: 5,
    meldAtSetup: 14,
    caloriesToday: "1635 / 2200",
    proteinToday: "51 / 90 g",
    daysLogged: "24 of 30",
    latestActivity: [
      { id: "a-1", activity: "Logged dinner", when: "Yesterday" },
      { id: "a-2", activity: "Completed upper body workout", when: "22 Dec" },
      { id: "a-3", activity: "Sent a message", when: "Today" },
    ],
    needsAttentionReason: "Asked for help with diet",
    needsAttentionAction: "Reply",
    needsAttentionHref: "/messages?user=arun-k",
    diet: makeDietPeriods("Arun K", 1, true),
    workouts: makeWorkoutPeriods("Arun K", false),
  },
  {
    id: "meena-s",
    name: "Meena S",
    type: "Donor",
    weekSinceSurgery: 3,
    dietLoggedPct: 64,
    workoutsDone: 2,
    workoutsGoal: 3,
    meldAtSetup: null,
    caloriesToday: "1480 / 2000",
    proteinToday: "62 / 80 g",
    daysLogged: "19 of 30",
    latestActivity: [
      { id: "m-1", activity: "Logged lunch", when: "Today" },
      { id: "m-2", activity: "Completed band pull session", when: "21 Dec" },
      { id: "m-3", activity: "Reported video playback issue", when: "Today" },
    ],
    needsAttentionReason: null,
    needsAttentionAction: null,
    needsAttentionHref: null,
    diet: makeDietPeriods("Meena S", 0.9, false),
    workouts: makeWorkoutPeriods("Meena S", false),
  },
  {
    id: "ravi-p",
    name: "Ravi P",
    type: "Recipient",
    weekSinceSurgery: 2,
    dietLoggedPct: 40,
    workoutsDone: 0,
    workoutsGoal: 3,
    meldAtSetup: 18,
    caloriesToday: "1120 / 2100",
    proteinToday: "38 / 85 g",
    daysLogged: "12 of 30",
    latestActivity: [
      { id: "r-1", activity: "Logged breakfast", when: "2 days ago" },
      { id: "r-2", activity: "Sent fatigue message", when: "Today" },
    ],
    needsAttentionReason: "No workouts this week",
    needsAttentionAction: "View",
    needsAttentionHref: "/users/ravi-p",
    diet: makeDietPeriods("Ravi P", 0.72, false),
    workouts: makeWorkoutPeriods("Ravi P", true),
  },
  {
    id: "divya-r",
    name: "Divya R",
    type: "Donor",
    weekSinceSurgery: 10,
    dietLoggedPct: 91,
    workoutsDone: 4,
    workoutsGoal: 5,
    meldAtSetup: null,
    caloriesToday: "1910 / 2000",
    proteinToday: "78 / 80 g",
    daysLogged: "27 of 30",
    latestActivity: [
      { id: "d-1", activity: "Logged dinner", when: "Yesterday" },
      { id: "d-2", activity: "Completed goblet squat session", when: "23 Dec" },
    ],
    needsAttentionReason: null,
    needsAttentionAction: null,
    needsAttentionHref: null,
    diet: makeDietPeriods("Divya R", 1.05, false),
    workouts: makeWorkoutPeriods("Divya R", false),
  },
  {
    id: "suresh-m",
    name: "Suresh M",
    type: "Recipient",
    weekSinceSurgery: 14,
    dietLoggedPct: 73,
    workoutsDone: 3,
    workoutsGoal: 5,
    meldAtSetup: 12,
    caloriesToday: "1780 / 2200",
    proteinToday: "70 / 90 g",
    daysLogged: "22 of 30",
    latestActivity: [
      { id: "s-1", activity: "Logged afternoon snack", when: "Yesterday" },
      { id: "s-2", activity: "Completed dumbbell curls", when: "22 Dec" },
    ],
    needsAttentionReason: null,
    needsAttentionAction: null,
    needsAttentionHref: null,
    diet: makeDietPeriods("Suresh M", 0.96, false),
    workouts: makeWorkoutPeriods("Suresh M", false),
  },
];

export const INITIAL_MESSAGES = [
  {
    id: "msg-arun",
    userId: "arun-k",
    userName: "Arun K",
    unread: true,
    preview: "Can I eat curd at night?",
    messages: [
      {
        id: "m1",
        sender: "user",
        text: "Can I eat curd at night?",
        timestamp: "10:15 AM",
      },
    ],
  },
  {
    id: "msg-meena",
    userId: "meena-s",
    userName: "Meena S",
    unread: true,
    preview: "Video will not play",
    messages: [
      {
        id: "m2",
        sender: "user",
        text: "Video will not play",
        timestamp: "Yesterday",
      },
    ],
  },
  {
    id: "msg-ravi",
    userId: "ravi-p",
    userName: "Ravi P",
    unread: true,
    preview: "Feeling tired to exercise",
    messages: [
      {
        id: "m3",
        sender: "user",
        text: "Feeling tired to exercise",
        timestamp: "2 h ago",
      },
    ],
  },
];

export const INITIAL_HELP_REQUESTS = [
  {
    id: "hr-1",
    userId: "arun-k",
    userName: "Arun K",
    request: "Diet question",
    received: "10 min ago",
    status: "open",
  },
  {
    id: "hr-2",
    userId: "ravi-p",
    userName: "Ravi P",
    request: "Workout difficulty",
    received: "2 h ago",
    status: "open",
  },
  {
    id: "hr-3",
    userId: "divya-r",
    userName: "Divya R",
    request: "Meal logging reminder",
    received: "Yesterday",
    status: "resolved",
  },
  {
    id: "hr-4",
    userId: "suresh-m",
    userName: "Suresh M",
    request: "Question about salt target",
    received: "21 Dec 2026",
    status: "resolved",
  },
];
