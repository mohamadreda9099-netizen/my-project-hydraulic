-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('admin', 'staff');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "role" "user_role" NOT NULL DEFAULT 'staff';
