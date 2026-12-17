-- Teacher tools: student groups, homework, private lesson notes, per-exercise activity.
-- Only adds (one nullable column + three tables); the running site keeps working while it is applied.
ALTER TABLE "ClassMember" ADD COLUMN "groupName" TEXT;

CREATE TABLE "Homework" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "target" INTEGER NOT NULL DEFAULT 1,
    "progress" INTEGER NOT NULL DEFAULT 0,
    "dueDay" DATE,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "doneAt" TIMESTAMP(3),
    CONSTRAINT "Homework_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LessonNote" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LessonNote_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ExerciseDay" (
    "id" TEXT NOT NULL,
    "childProfileId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "stars" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "ExerciseDay_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Homework_memberId_doneAt_idx" ON "Homework"("memberId", "doneAt");
CREATE INDEX "LessonNote_memberId_day_idx" ON "LessonNote"("memberId", "day");
CREATE INDEX "ExerciseDay_childProfileId_day_idx" ON "ExerciseDay"("childProfileId", "day");
CREATE UNIQUE INDEX "ExerciseDay_childProfileId_path_day_key" ON "ExerciseDay"("childProfileId", "path", "day");

ALTER TABLE "Homework" ADD CONSTRAINT "Homework_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "ClassMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonNote" ADD CONSTRAINT "LessonNote_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "ClassMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ExerciseDay" ADD CONSTRAINT "ExerciseDay_childProfileId_fkey" FOREIGN KEY ("childProfileId") REFERENCES "ChildProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
