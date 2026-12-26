-- CreateEnum
CREATE TYPE "RegistrationState" AS ENUM ('HELD', 'CONFIRMED', 'CANCELED', 'REVIEW');
CREATE TYPE "PlacementState" AS ENUM ('SUBMITTED', 'BOOKED', 'COMPLETED');

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN "liveClassId" TEXT, ALTER COLUMN "courseId" DROP NOT NULL;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_one_product" CHECK (("courseId" IS NULL) <> ("liveClassId" IS NULL));

-- CreateTable
CREATE TABLE "LiveClass" (
    "id" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "startsAt" TIMESTAMP(3) NOT NULL,
    "durationMin" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL,
    "priceRial" BIGINT NOT NULL DEFAULT 0,
    "meetingUrl" TEXT,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    CONSTRAINT "LiveClass_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ClassRegistration" (
    "id" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "state" "RegistrationState" NOT NULL DEFAULT 'HELD',
    "holdExpiresAt" TIMESTAMP(3),
    CONSTRAINT "ClassRegistration_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "InterviewSlot" (
    "id" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "meetingUrl" TEXT,
    CONSTRAINT "InterviewSlot_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PlacementRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "writingText" TEXT NOT NULL,
    "slotId" TEXT,
    "state" "PlacementState" NOT NULL DEFAULT 'SUBMITTED',
    "level" "Level",
    "recommendedSlug" TEXT,
    "teacherNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PlacementRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LiveClass_startsAt_idx" ON "LiveClass"("startsAt");
CREATE UNIQUE INDEX "ClassRegistration_classId_userId_key" ON "ClassRegistration"("classId", "userId");
CREATE UNIQUE INDEX "InterviewSlot_teacherId_startsAt_key" ON "InterviewSlot"("teacherId", "startsAt");
CREATE UNIQUE INDEX "PlacementRequest_slotId_key" ON "PlacementRequest"("slotId");
CREATE INDEX "PlacementRequest_userId_idx" ON "PlacementRequest"("userId");

-- AddForeignKey
ALTER TABLE "OrderItem" DROP CONSTRAINT "OrderItem_courseId_fkey";
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_liveClassId_fkey" FOREIGN KEY ("liveClassId") REFERENCES "LiveClass"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LiveClass" ADD CONSTRAINT "LiveClass_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "TeacherProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ClassRegistration" ADD CONSTRAINT "ClassRegistration_classId_fkey" FOREIGN KEY ("classId") REFERENCES "LiveClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ClassRegistration" ADD CONSTRAINT "ClassRegistration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "InterviewSlot" ADD CONSTRAINT "InterviewSlot_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "TeacherProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PlacementRequest" ADD CONSTRAINT "PlacementRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PlacementRequest" ADD CONSTRAINT "PlacementRequest_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "InterviewSlot"("id") ON DELETE SET NULL ON UPDATE CASCADE;
