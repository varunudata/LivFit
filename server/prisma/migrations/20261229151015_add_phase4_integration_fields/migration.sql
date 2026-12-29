-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "MealType" ADD VALUE 'MORNING_SNACK';
ALTER TYPE "MealType" ADD VALUE 'EVENING_SNACK';

-- AlterTable
ALTER TABLE "diet_log_items" ADD COLUMN     "fluid_ml" DECIMAL(10,2),
ADD COLUMN     "salt_grams" DECIMAL(10,2);

-- AlterTable
ALTER TABLE "food_items" ADD COLUMN     "fluid_ml" DECIMAL(10,2),
ADD COLUMN     "salt_grams" DECIMAL(10,2);

-- AlterTable
ALTER TABLE "help_requests" ADD COLUMN     "staff_read_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "user_profiles" ADD COLUMN     "meld_at_setup" INTEGER,
ADD COLUMN     "surgery_week" INTEGER;

-- AlterTable
ALTER TABLE "workout_sessions" ADD COLUMN     "calories_burned" INTEGER,
ADD COLUMN     "category" TEXT,
ADD COLUMN     "completed" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "exercises_count" INTEGER,
ADD COLUMN     "intensity" TEXT,
ADD COLUMN     "sets_count" INTEGER;

-- AlterTable
ALTER TABLE "workout_videos" ADD COLUMN     "estimated_calories" INTEGER,
ADD COLUMN     "exercises_count" INTEGER,
ADD COLUMN     "sets_count" INTEGER,
ADD COLUMN     "suitable_from_week" INTEGER;
