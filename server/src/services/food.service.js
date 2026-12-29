import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/appError.js";
import { appendActivityLog } from "../utils/audit.js";
import { toNumber } from "../utils/dates.js";

export function formatFood(food) {
  return {
    id: food.id,
    name: food.name,
    category: food.category ?? null,
    servingSize: toNumber(food.servingSize, 1),
    servingUnit: food.servingUnit ?? "serving",
    unit: food.servingUnit ?? "serving",
    kcal: toNumber(food.calories),
    calories: toNumber(food.calories),
    protein: toNumber(food.proteinGrams),
    proteinGrams: toNumber(food.proteinGrams),
    carbs: toNumber(food.carbsGrams),
    carbsGrams: toNumber(food.carbsGrams),
    fat: toNumber(food.fatGrams),
    fatGrams: toNumber(food.fatGrams),
    salt: toNumber(food.saltGrams),
    saltGrams: toNumber(food.saltGrams),
    fluid: toNumber(food.fluidMl),
    fluidMl: toNumber(food.fluidMl),
    isActive: food.isActive,
    createdAt: food.createdAt,
    updatedAt: food.updatedAt,
  };
}

export async function listFoods({ search, activeOnly = true } = {}) {
  const where = {
    ...(activeOnly ? { isActive: true } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { servingUnit: { contains: search, mode: "insensitive" } },
            { category: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const foods = await prisma.foodItem.findMany({
    where,
    orderBy: { name: "asc" },
  });

  return foods.map(formatFood);
}

export async function createFood(input, requester) {
  const food = await prisma.foodItem.create({
    data: {
      name: input.name,
      category: input.category ?? null,
      servingSize: input.servingSize ?? 1,
      servingUnit: input.servingUnit,
      calories: input.calories,
      proteinGrams: input.proteinGrams,
      carbsGrams: input.carbsGrams,
      fatGrams: input.fatGrams,
      saltGrams: input.saltGrams ?? 0,
      fluidMl: input.fluidMl ?? 0,
      isActive: true,
      createdById: requester.id,
    },
  });

  await appendActivityLog(
    requester.email,
    `Added food item "${food.name}"`,
    requester.id,
  );

  return formatFood(food);
}

export async function updateFood(foodId, input, requester) {
  const existing = await prisma.foodItem.findUnique({ where: { id: foodId } });
  if (!existing) {
    throw new AppError(404, "Food item not found");
  }

  const updated = await prisma.foodItem.update({
    where: { id: foodId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.servingUnit !== undefined ? { servingUnit: input.servingUnit } : {}),
      ...(input.servingSize !== undefined ? { servingSize: input.servingSize } : {}),
      ...(input.calories !== undefined ? { calories: input.calories } : {}),
      ...(input.proteinGrams !== undefined ? { proteinGrams: input.proteinGrams } : {}),
      ...(input.carbsGrams !== undefined ? { carbsGrams: input.carbsGrams } : {}),
      ...(input.fatGrams !== undefined ? { fatGrams: input.fatGrams } : {}),
      ...(input.saltGrams !== undefined ? { saltGrams: input.saltGrams } : {}),
      ...(input.fluidMl !== undefined ? { fluidMl: input.fluidMl } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });

  await appendActivityLog(
    requester.email,
    `Updated food item "${updated.name}"`,
    requester.id,
  );

  return formatFood(updated);
}

export async function deleteFood(foodId, requester) {
  const existing = await prisma.foodItem.findUnique({ where: { id: foodId } });
  if (!existing) {
    throw new AppError(404, "Food item not found");
  }

  const usageCount = await prisma.dietLogItem.count({
    where: { foodItemId: foodId },
  });

  if (usageCount > 0) {
    await prisma.foodItem.update({
      where: { id: foodId },
      data: { isActive: false },
    });
  } else {
    await prisma.foodItem.delete({ where: { id: foodId } });
  }

  await appendActivityLog(
    requester.email,
    `Deleted food item "${existing.name}"`,
    requester.id,
  );

  return { id: foodId, softDeleted: usageCount > 0 };
}
