import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/utils/password.js";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

function dateOnlyUtc(offsetDays = 0) {
  const now = new Date();
  const dt = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays),
  );
  return dt;
}

async function upsertUser({
  email,
  password,
  role,
  firstName,
  lastName,
  displayName,
  phone,
  surgeryWeek = null,
  meldAtSetup = null,
}) {
  const existing = await prisma.user.findUnique({
    where: { email },
    include: { profile: true, settings: true },
  });
  if (existing) {
    return existing;
  }

  const passwordHash = await hashPassword(password);
  return prisma.user.create({
    data: {
      email,
      passwordHash,
      role,
      status: "ACTIVE",
      roleSelectedAt: new Date(),
      profile: {
        create: {
          firstName,
          lastName,
          displayName,
          phone: phone ?? null,
          surgeryWeek,
          meldAtSetup,
        },
      },
      settings: {
        create: {
          emailNotifications: true,
          pushNotifications: true,
          measurementSystem: "metric",
          timezone: "UTC",
        },
      },
    },
    include: { profile: true, settings: true },
  });
}

async function main() {
  console.log("Seeding LivFit database (idempotent)...");

  // 1. Seed Staff & Admin accounts
  const admin = await upsertUser({
    email: "admin@livfitcare.org",
    password: "Admin1234",
    role: "ADMIN",
    firstName: "Priya",
    lastName: "Nair",
    displayName: "Dr. Priya Nair",
  });

  const staff = await upsertUser({
    email: "staff@livfitcare.org",
    password: "Staff1234",
    role: "STAFF",
    firstName: "Rajesh",
    lastName: "Menon",
    displayName: "Dr. Rajesh Menon",
  });

  // 2. Seed Donor & Recipient accounts
  const arun = await upsertUser({
    email: "arun.k@livfit.app",
    password: "Patient123",
    role: "RECIPIENT",
    firstName: "Arun",
    lastName: "K",
    displayName: "Arun K",
    phone: "+91 98765 11001",
    surgeryWeek: 6,
    meldAtSetup: 14,
  });

  const meena = await upsertUser({
    email: "meena.s@livfit.app",
    password: "Patient123",
    role: "DONOR",
    firstName: "Meena",
    lastName: "S",
    displayName: "Meena S",
    phone: "+91 98765 11002",
    surgeryWeek: 3,
  });

  const ravi = await upsertUser({
    email: "ravi.p@livfit.app",
    password: "Patient123",
    role: "RECIPIENT",
    firstName: "Ravi",
    lastName: "P",
    displayName: "Ravi P",
    phone: "+91 98765 11003",
    surgeryWeek: 2,
    meldAtSetup: 18,
  });

  const divya = await upsertUser({
    email: "divya.r@livfit.app",
    password: "Patient123",
    role: "DONOR",
    firstName: "Divya",
    lastName: "R",
    displayName: "Divya R",
    phone: "+91 98765 11004",
    surgeryWeek: 10,
  });

  const suresh = await upsertUser({
    email: "suresh.m@livfit.app",
    password: "Patient123",
    role: "RECIPIENT",
    firstName: "Suresh",
    lastName: "M",
    displayName: "Suresh M",
    phone: "+91 98765 11005",
    surgeryWeek: 14,
    meldAtSetup: 12,
  });

  // 3. Seed Care Assignments for staff member (covers all 5 sample patients)
  const patients = [arun, meena, ravi, divya, suresh];
  for (const patient of patients) {
    await prisma.careAssignment.upsert({
      where: {
        staffId_patientId: {
          staffId: staff.id,
          patientId: patient.id,
        },
      },
      update: { isActive: true },
      create: {
        staffId: staff.id,
        patientId: patient.id,
        isActive: true,
      },
    });
  }

  // 4. Seed Food Library (10 items matching mobile & web reference designs)
  const seedFoods = [
    { name: "Idli", unit: "piece", kcal: 60, protein: 2, carbs: 12, fat: 0.3, salt: 0.2, fluid: 30, category: "Breakfast" },
    { name: "Sambar (bowl)", unit: "bowl", kcal: 130, protein: 6, carbs: 18, fat: 4, salt: 0.9, fluid: 150, category: "Breakfast" },
    { name: "Biscuits", unit: "piece", kcal: 45, protein: 0.6, carbs: 7, fat: 1.6, salt: 0.1, fluid: 0, category: "Snack" },
    { name: "Buttermilk (glass)", unit: "glass", kcal: 40, protein: 2, carbs: 5, fat: 1, salt: 0.5, fluid: 200, category: "Drink" },
    { name: "Curd rice (bowl)", unit: "bowl", kcal: 320, protein: 9, carbs: 48, fat: 10, salt: 0.8, fluid: 150, category: "Lunch" },
    { name: "Samosa", unit: "piece", kcal: 260, protein: 4, carbs: 30, fat: 14, salt: 0.6, fluid: 10, category: "Snack" },
    { name: "Pasta (bowl)", unit: "bowl", kcal: 360, protein: 12, carbs: 62, fat: 8, salt: 0.9, fluid: 80, category: "Dinner" },
    { name: "Sprouts (bowl)", unit: "bowl", kcal: 120, protein: 9, carbs: 20, fat: 1, salt: 0.1, fluid: 60, category: "Snack" },
    { name: "Eggs", unit: "piece", kcal: 75, protein: 6.5, carbs: 0.6, fat: 5, salt: 0.15, fluid: 35, category: "Protein" },
    { name: "Water (glass)", unit: "glass", kcal: 0, protein: 0, carbs: 0, fat: 0, salt: 0, fluid: 250, category: "Drink" },
  ];

  const foodByName = {};
  for (const f of seedFoods) {
    let existing = await prisma.foodItem.findFirst({ where: { name: f.name } });
    if (!existing) {
      existing = await prisma.foodItem.create({
        data: {
          name: f.name,
          category: f.category,
          servingSize: 1,
          servingUnit: f.unit,
          calories: f.kcal,
          proteinGrams: f.protein,
          carbsGrams: f.carbs,
          fatGrams: f.fat,
          saltGrams: f.salt,
          fluidMl: f.fluid,
          isActive: true,
          createdById: admin.id,
        },
      });
    }
    foodByName[f.name] = existing;
  }

  // 5. Seed Workout Videos (6 published videos matching mobile & web)
  const seedVideos = [
    {
      title: "Dumbbell curls",
      description: "Enhance muscle strength, stability, and functional movement using guided dumbbell exercises.",
      category: "Upper body",
      durationSeconds: 600,
      videoUrl: "https://vimeo.com/100000001",
      difficultyLevel: "Medium",
      suitableFromWeek: 4,
      estimatedCalories: 110,
      exercisesCount: 3,
      setsCount: 3,
    },
    {
      title: "Band pull",
      description: "Gentle upper-back and shoulder mobility using light resistance bands at a comfortable pace.",
      category: "Upper body",
      durationSeconds: 480,
      videoUrl: "https://vimeo.com/100000002",
      difficultyLevel: "Easy",
      suitableFromWeek: 1,
      estimatedCalories: 80,
      exercisesCount: 2,
      setsCount: 2,
    },
    {
      title: "Goblet squat",
      description: "Controlled lower-body strength routine focusing on balance, glutes, and leg endurance.",
      category: "Lower body",
      durationSeconds: 900,
      videoUrl: "https://vimeo.com/100000003",
      difficultyLevel: "Medium",
      suitableFromWeek: 4,
      estimatedCalories: 145,
      exercisesCount: 3,
      setsCount: 3,
    },
    {
      title: "Resistance band lunges",
      description: "Low-impact assisted band lunges to build leg stability without straining your core.",
      category: "Lower body",
      durationSeconds: 540,
      videoUrl: "https://vimeo.com/100000004",
      difficultyLevel: "Easy",
      suitableFromWeek: 2,
      estimatedCalories: 95,
      exercisesCount: 2,
      setsCount: 2,
    },
    {
      title: "Seated shoulder press",
      description: "Progressive seated shoulder and arm strengthening designed for advanced recovery stages.",
      category: "Upper body",
      durationSeconds: 1320,
      videoUrl: "https://vimeo.com/100000005",
      difficultyLevel: "Hard",
      suitableFromWeek: 6,
      estimatedCalories: 190,
      exercisesCount: 4,
      setsCount: 4,
    },
    {
      title: "Step endurance",
      description: "Steady lower-body conditioning routine to gradually restore cardiovascular stamina.",
      category: "Lower body",
      durationSeconds: 1500,
      videoUrl: "https://vimeo.com/100000006",
      difficultyLevel: "Hard",
      suitableFromWeek: 8,
      estimatedCalories: 220,
      exercisesCount: 4,
      setsCount: 4,
    },
  ];

  const videoByTitle = {};
  for (const v of seedVideos) {
    let existing = await prisma.workoutVideo.findFirst({ where: { title: v.title } });
    if (!existing) {
      existing = await prisma.workoutVideo.create({
        data: {
          ...v,
          isPublished: true,
          createdById: admin.id,
        },
      });
    }
    videoByTitle[v.title] = existing;
  }

  // 6. Seed AppSetting defaults (idempotent)
  const appSettings = [
    {
      key: "default_daily_targets",
      value: {
        calories: 2200,
        protein: 90,
        carbs: 280,
        fat: 70,
        salt: 5,
        fluid: 2000,
      },
      description: "Default daily nutrition targets used across LIVfit Care",
    },
    {
      key: "staff_invite_codes",
      value: ["CARE2026", "LIVFIT-STAFF"],
      description: "Valid invite codes for staff self-registration",
    },
    {
      key: "activity_log",
      value: [
        {
          id: "seed-al-1",
          actor: "Dr. Priya Nair",
          action: "Initialized LIVfit Care database seed",
          when: new Date().toISOString(),
        },
      ],
      description: "Recent staff and admin activity audit trail",
    },
  ];

  for (const setting of appSettings) {
    const existing = await prisma.appSetting.findUnique({ where: { key: setting.key } });
    if (!existing) {
      await prisma.appSetting.create({
        data: {
          key: setting.key,
          value: setting.value,
          description: setting.description,
          updatedById: admin.id,
        },
      });
    }
  }

  // 7. Seed sample DietLogs for Arun K (today & yesterday) only if none exist yet
  const existingArunDietCount = await prisma.dietLog.count({ where: { userId: arun.id } });
  if (existingArunDietCount === 0) {
    const sampleMeals = [
      { mealType: "BREAKFAST", items: [["Idli", 3], ["Sambar (bowl)", 1]] },
      { mealType: "MORNING_SNACK", items: [["Biscuits", 5], ["Buttermilk (glass)", 1]] },
      { mealType: "LUNCH", items: [["Curd rice (bowl)", 1]] },
      { mealType: "EVENING_SNACK", items: [["Samosa", 1]] },
      { mealType: "DINNER", items: [["Pasta (bowl)", 1], ["Sprouts (bowl)", 1]] },
    ];

    for (const dayOffset of [0, -1, -2, -3, -4]) {
      const loggedDate = dateOnlyUtc(dayOffset);
      for (const slot of sampleMeals) {
        await prisma.dietLog.create({
          data: {
            userId: arun.id,
            loggedDate,
            mealType: slot.mealType,
            items: {
              create: slot.items.map(([foodName, qty]) => {
                const food = foodByName[foodName];
                return {
                  foodItemId: food.id,
                  customName: food.name,
                  quantity: qty,
                  unit: food.servingUnit,
                  calories: Number(food.calories) * qty,
                  proteinGrams: Number(food.proteinGrams) * qty,
                  carbsGrams: Number(food.carbsGrams) * qty,
                  fatGrams: Number(food.fatGrams) * qty,
                  saltGrams: Number(food.saltGrams) * qty,
                  fluidMl: Number(food.fluidMl) * qty,
                };
              }),
            },
          },
        });
      }
    }

    // Add light sample logs for Meena, Divya, Suresh, and Ravi
    for (const [patient, offset, mealName, qty] of [
      [meena, 0, "Curd rice (bowl)", 1],
      [meena, -1, "Idli", 3],
      [ravi, -1, "Idli", 2],
      [divya, 0, "Sprouts (bowl)", 1],
      [divya, -1, "Sambar (bowl)", 1],
      [suresh, 0, "Pasta (bowl)", 1],
    ]) {
      const food = foodByName[mealName];
      await prisma.dietLog.create({
        data: {
          userId: patient.id,
          loggedDate: dateOnlyUtc(offset),
          mealType: "LUNCH",
          items: {
            create: [
              {
                foodItemId: food.id,
                customName: food.name,
                quantity: qty,
                unit: food.servingUnit,
                calories: Number(food.calories) * qty,
                proteinGrams: Number(food.proteinGrams) * qty,
                carbsGrams: Number(food.carbsGrams) * qty,
                fatGrams: Number(food.fatGrams) * qty,
                saltGrams: Number(food.saltGrams) * qty,
                fluidMl: Number(food.fluidMl) * qty,
              },
            ],
          },
        },
      });
    }
  }

  // 8. Seed sample WorkoutSessions (leave Ravi P with 0 this week for Needs attention!)
  const existingWorkoutCount = await prisma.workoutSession.count();
  if (existingWorkoutCount === 0) {
    const sessions = [
      { user: arun, video: "Dumbbell curls", offset: 0, mins: 10, cal: 110 },
      { user: arun, video: "Band pull", offset: -1, mins: 8, cal: 80 },
      { user: arun, video: "Goblet squat", offset: -2, mins: 15, cal: 145 },
      { user: meena, video: "Band pull", offset: -1, mins: 8, cal: 80 },
      { user: divya, video: "Goblet squat", offset: 0, mins: 15, cal: 145 },
      { user: divya, video: "Dumbbell curls", offset: -2, mins: 10, cal: 110 },
      { user: suresh, video: "Dumbbell curls", offset: -1, mins: 10, cal: 110 },
    ];

    for (const s of sessions) {
      const video = videoByTitle[s.video];
      await prisma.workoutSession.create({
        data: {
          userId: s.user.id,
          workoutVideoId: video.id,
          title: video.title,
          category: video.category,
          intensity: video.difficultyLevel,
          performedAt: dateOnlyUtc(s.offset),
          durationMinutes: s.mins,
          caloriesBurned: s.cal,
          exercisesCount: video.exercisesCount,
          setsCount: video.setsCount,
          completed: true,
        },
      });
    }
  }

  // 9. Seed Help Requests & Messages
  const existingHelpCount = await prisma.helpRequest.count();
  if (existingHelpCount === 0) {
    await prisma.helpRequest.create({
      data: {
        userId: arun.id,
        assignedToId: staff.id,
        subject: "Diet question",
        status: "OPEN",
        priority: "MEDIUM",
        messages: {
          create: [
            {
              senderId: arun.id,
              body: "Can I eat curd at night?",
            },
          ],
        },
      },
    });

    await prisma.helpRequest.create({
      data: {
        userId: ravi.id,
        assignedToId: staff.id,
        subject: "Workout difficulty",
        status: "OPEN",
        priority: "HIGH",
        messages: {
          create: [
            {
              senderId: ravi.id,
              body: "Feeling tired to exercise",
            },
          ],
        },
      },
    });

    await prisma.helpRequest.create({
      data: {
        userId: meena.id,
        assignedToId: staff.id,
        subject: "Video playback question",
        status: "RESOLVED",
        priority: "LOW",
        resolvedAt: new Date(),
        messages: {
          create: [
            {
              senderId: meena.id,
              body: "Video will not play",
            },
          ],
        },
      },
    });
  }

  // 10. Seed sample ProgressEntry (journal note) for Arun
  const existingProgressCount = await prisma.progressEntry.count({ where: { userId: arun.id } });
  if (existingProgressCount === 0) {
    await prisma.progressEntry.create({
      data: {
        userId: arun.id,
        metricType: "CUSTOM",
        metricLabel: "Feeling steady after morning walk",
        value: 1,
        unit: "note",
        notes: "Kept water intake steady and stayed within daily salt target.",
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
