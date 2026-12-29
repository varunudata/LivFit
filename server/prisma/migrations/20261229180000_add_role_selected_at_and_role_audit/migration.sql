-- AlterTable
ALTER TABLE "users" ADD COLUMN "role_selected_at" TIMESTAMP(3);

-- Backfill existing users so existing accounts are locked without altering roles
UPDATE "users"
SET "role_selected_at" = "created_at"
WHERE "role_selected_at" IS NULL;

-- CreateTable
CREATE TABLE "role_change_audits" (
    "id" UUID NOT NULL,
    "admin_id" UUID NOT NULL,
    "target_user_id" UUID NOT NULL,
    "old_role" "Role" NOT NULL,
    "new_role" "Role" NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_change_audits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "role_change_audits_target_user_id_created_at_idx" ON "role_change_audits"("target_user_id", "created_at");

-- CreateIndex
CREATE INDEX "role_change_audits_admin_id_created_at_idx" ON "role_change_audits"("admin_id", "created_at");

-- AddForeignKey
ALTER TABLE "role_change_audits" ADD CONSTRAINT "role_change_audits_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_change_audits" ADD CONSTRAINT "role_change_audits_target_user_id_fkey" FOREIGN KEY ("target_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
