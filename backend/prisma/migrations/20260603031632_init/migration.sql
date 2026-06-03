-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "handle" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CFProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "handle" TEXT NOT NULL,
    "rating" INTEGER,
    "maxRating" INTEGER,
    "rank" TEXT,
    "maxRank" TEXT,
    "avatar" TEXT,
    "country" TEXT,
    "organization" TEXT,
    "contribution" INTEGER NOT NULL DEFAULT 0,
    "registrationTime" TIMESTAMP(3),
    "lastOnlineTime" TIMESTAMP(3),
    "totalSolved" INTEGER NOT NULL DEFAULT 0,
    "totalSubmissions" INTEGER NOT NULL DEFAULT 0,
    "contestCount" INTEGER NOT NULL DEFAULT 0,
    "acceptanceRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cachedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CFProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" TEXT NOT NULL,
    "cfId" BIGINT NOT NULL,
    "profileId" TEXT NOT NULL,
    "contestId" INTEGER,
    "problemIndex" TEXT,
    "problemName" TEXT NOT NULL,
    "problemRating" INTEGER,
    "tags" TEXT[],
    "verdict" TEXT NOT NULL,
    "language" TEXT,
    "timeConsumed" INTEGER,
    "memoryConsumed" INTEGER,
    "submittedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContestHistory" (
    "id" TEXT NOT NULL,
    "cfId" INTEGER NOT NULL,
    "profileId" TEXT NOT NULL,
    "contestName" TEXT NOT NULL,
    "rank" INTEGER,
    "oldRating" INTEGER,
    "newRating" INTEGER,
    "ratingChange" INTEGER,
    "unrated" BOOLEAN NOT NULL DEFAULT false,
    "participatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContestHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TagStat" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "solved" INTEGER NOT NULL DEFAULT 0,
    "attempted" INTEGER NOT NULL DEFAULT 0,
    "avgRating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "successRate" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "TagStat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RatingStat" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "ratingBucket" INTEGER NOT NULL,
    "solved" INTEGER NOT NULL DEFAULT 0,
    "attempted" INTEGER NOT NULL DEFAULT 0,
    "successRate" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "RatingStat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AIReport" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "handle" TEXT NOT NULL,
    "targetRating" INTEGER NOT NULL,
    "currentRating" INTEGER NOT NULL,
    "provider" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "weaknesses" JSONB NOT NULL,
    "roadmap" JSONB NOT NULL,
    "dailyPlan" JSONB NOT NULL,
    "milestones" JSONB NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AIReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProblemRecommendation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "handle" TEXT NOT NULL,
    "problemId" TEXT NOT NULL,
    "problemName" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "tags" TEXT[],
    "url" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "solved" BOOLEAN NOT NULL DEFAULT false,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProblemRecommendation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_handle_key" ON "User"("handle");

-- CreateIndex
CREATE UNIQUE INDEX "CFProfile_userId_key" ON "CFProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "CFProfile_handle_key" ON "CFProfile"("handle");

-- CreateIndex
CREATE INDEX "CFProfile_handle_idx" ON "CFProfile"("handle");

-- CreateIndex
CREATE UNIQUE INDEX "Submission_cfId_key" ON "Submission"("cfId");

-- CreateIndex
CREATE INDEX "Submission_profileId_submittedAt_idx" ON "Submission"("profileId", "submittedAt");

-- CreateIndex
CREATE INDEX "Submission_profileId_verdict_idx" ON "Submission"("profileId", "verdict");

-- CreateIndex
CREATE INDEX "Submission_profileId_problemRating_idx" ON "Submission"("profileId", "problemRating");

-- CreateIndex
CREATE INDEX "ContestHistory_profileId_participatedAt_idx" ON "ContestHistory"("profileId", "participatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ContestHistory_profileId_cfId_key" ON "ContestHistory"("profileId", "cfId");

-- CreateIndex
CREATE UNIQUE INDEX "TagStat_profileId_tag_key" ON "TagStat"("profileId", "tag");

-- CreateIndex
CREATE UNIQUE INDEX "RatingStat_profileId_ratingBucket_key" ON "RatingStat"("profileId", "ratingBucket");

-- CreateIndex
CREATE INDEX "AIReport_userId_generatedAt_idx" ON "AIReport"("userId", "generatedAt");

-- CreateIndex
CREATE INDEX "AIReport_handle_targetRating_idx" ON "AIReport"("handle", "targetRating");

-- CreateIndex
CREATE INDEX "ProblemRecommendation_userId_solved_idx" ON "ProblemRecommendation"("userId", "solved");

-- AddForeignKey
ALTER TABLE "CFProfile" ADD CONSTRAINT "CFProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CFProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContestHistory" ADD CONSTRAINT "ContestHistory_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CFProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TagStat" ADD CONSTRAINT "TagStat_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CFProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RatingStat" ADD CONSTRAINT "RatingStat_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CFProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIReport" ADD CONSTRAINT "AIReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProblemRecommendation" ADD CONSTRAINT "ProblemRecommendation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
