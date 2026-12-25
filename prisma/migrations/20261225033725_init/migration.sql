-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "SimulationMode" AS ENUM ('REWRITE_PAST', 'SIMULATE_FUTURE', 'NEW_LIFE', 'PARALLEL_UNIVERSE');

-- CreateEnum
CREATE TYPE "SettlementType" AS ENUM ('VILLAGE', 'TOWN', 'CITY');

-- CreateEnum
CREATE TYPE "UniverseStatus" AS ENUM ('ACTIVE', 'PAUSED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "PendingEffectStatus" AS ENUM ('PENDING', 'TRIGGERED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "RelationshipRole" AS ENUM ('FAMILY', 'FRIEND', 'MENTOR', 'PARTNER', 'COLLEAGUE', 'COMMUNITY');

-- CreateEnum
CREATE TYPE "RelationshipStatus" AS ENUM ('ACTIVE', 'DISTANT', 'ESTRANGED', 'PASSED');

-- CreateEnum
CREATE TYPE "JournalCategory" AS ENUM ('DAILY', 'CHILDHOOD', 'DECISION', 'REFLECTION', 'MILESTONE', 'DREAM', 'LESSON');

-- CreateEnum
CREATE TYPE "StorageProvider" AS ENUM ('LOCAL', 'S3');

-- CreateEnum
CREATE TYPE "MediaSourceType" AS ENUM ('USER_UPLOAD', 'GENERATED_ART');

-- CreateEnum
CREATE TYPE "ModerationStatus" AS ENUM ('VISIBLE', 'HIDDEN', 'REMOVED');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('OPEN', 'REVIEWED', 'ACTIONED', 'DISMISSED');

-- CreateEnum
CREATE TYPE "AiCallStatus" AS ENUM ('SUCCESS', 'FALLBACK', 'ERROR');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerifiedAt" TIMESTAMP(3),
    "passwordHash" TEXT,
    "name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "locale" TEXT NOT NULL DEFAULT 'en',
    "theme" TEXT NOT NULL DEFAULT 'midnight',
    "aiConsentGranted" BOOLEAN NOT NULL DEFAULT false,
    "aiConsentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accounts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "userAgent" TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_verification_tokens" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_verification_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "guest_sessions" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "theme" TEXT NOT NULL DEFAULT 'midnight',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "migratedToUserId" TEXT,
    "migratedAt" TIMESTAMP(3),
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "guest_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "character_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "guestSessionId" TEXT,
    "name" TEXT NOT NULL,
    "isAnonymous" BOOLEAN NOT NULL DEFAULT false,
    "mode" "SimulationMode" NOT NULL DEFAULT 'NEW_LIFE',
    "presetKey" TEXT,
    "birthYear" INTEGER NOT NULL,
    "startingAge" INTEGER NOT NULL,
    "gender" TEXT,
    "country" TEXT NOT NULL DEFAULT 'Bangladesh',
    "division" TEXT,
    "district" TEXT,
    "settlementType" "SettlementType" NOT NULL DEFAULT 'TOWN',
    "familyBackground" TEXT,
    "financialResources" TEXT NOT NULL DEFAULT 'moderate',
    "educationBackground" TEXT,
    "interests" JSONB NOT NULL DEFAULT '[]',
    "dreams" JSONB NOT NULL DEFAULT '[]',
    "familySupport" TEXT NOT NULL DEFAULT 'supportive',
    "responsibilities" TEXT NOT NULL DEFAULT 'balanced',
    "lifestylePreferences" JSONB NOT NULL DEFAULT '{}',
    "realLifeBaseline" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "character_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "universes" (
    "id" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "userId" TEXT,
    "guestSessionId" TEXT,
    "parentUniverseId" TEXT,
    "branchFromNodeId" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "color" TEXT NOT NULL DEFAULT '#8B5CF6',
    "isOriginal" BOOLEAN NOT NULL DEFAULT true,
    "isRealLife" BOOLEAN NOT NULL DEFAULT false,
    "seed" TEXT NOT NULL,
    "currentAge" INTEGER NOT NULL,
    "currentYear" INTEGER NOT NULL,
    "currentChapter" INTEGER NOT NULL DEFAULT 1,
    "currentLocation" TEXT NOT NULL DEFAULT 'Dhaka, Bangladesh',
    "status" "UniverseStatus" NOT NULL DEFAULT 'ACTIVE',
    "rulesVersion" TEXT NOT NULL DEFAULT '1.0.0',
    "archetypeKey" TEXT,
    "customArchetypeTitle" TEXT,
    "hideArchetype" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "universes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "timeline_nodes" (
    "id" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "parentNodeId" TEXT,
    "sequenceIndex" INTEGER NOT NULL,
    "age" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "chapter" INTEGER NOT NULL,
    "eventId" TEXT,
    "eventVersion" INTEGER,
    "eventTitleEn" TEXT NOT NULL,
    "eventTitleBn" TEXT NOT NULL,
    "narrativeEn" TEXT NOT NULL,
    "narrativeBn" TEXT NOT NULL,
    "choiceId" TEXT,
    "choiceLabelEn" TEXT,
    "choiceLabelBn" TEXT,
    "outcomeEn" TEXT,
    "outcomeBn" TEXT,
    "location" TEXT NOT NULL,
    "illustrationKey" TEXT,
    "isTurningPoint" BOOLEAN NOT NULL DEFAULT false,
    "isSavePoint" BOOLEAN NOT NULL DEFAULT false,
    "savePointLabel" TEXT,
    "stateSnapshot" JSONB NOT NULL,
    "effectsApplied" JSONB NOT NULL DEFAULT '{}',
    "butterflyReasonEn" TEXT,
    "butterflyReasonBn" TEXT,
    "idempotencyKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "timeline_nodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "life_states" (
    "id" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "educationExperience" INTEGER NOT NULL DEFAULT 15,
    "technicalExperience" INTEGER NOT NULL DEFAULT 10,
    "creativeDevelopment" INTEGER NOT NULL DEFAULT 15,
    "careerExperience" INTEGER NOT NULL DEFAULT 5,
    "financialResources" INTEGER NOT NULL DEFAULT 35,
    "availableTime" INTEGER NOT NULL DEFAULT 75,
    "socialConnections" INTEGER NOT NULL DEFAULT 40,
    "familyResponsibilities" INTEGER NOT NULL DEFAULT 25,
    "personalFreedom" INTEGER NOT NULL DEFAULT 55,
    "personalSatisfaction" INTEGER NOT NULL DEFAULT 55,
    "monthlyIncomeBdt" INTEGER NOT NULL DEFAULT 0,
    "monthlyExpenseBdt" INTEGER NOT NULL DEFAULT 0,
    "savingsBdt" INTEGER NOT NULL DEFAULT 0,
    "skills" JSONB NOT NULL DEFAULT '[]',
    "flags" JSONB NOT NULL DEFAULT '{}',
    "completedEventIds" JSONB NOT NULL DEFAULT '[]',
    "chosenEventChoices" JSONB NOT NULL DEFAULT '{}',
    "customAttributes" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "life_states_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "decisions" (
    "id" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "timelineNodeId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "choiceId" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "chapter" INTEGER NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "decisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_definitions" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "chapter" INTEGER NOT NULL,
    "minAge" INTEGER NOT NULL,
    "maxAge" INTEGER NOT NULL,
    "periodStartYear" INTEGER NOT NULL DEFAULT 1960,
    "periodEndYear" INTEGER NOT NULL DEFAULT 2065,
    "category" TEXT NOT NULL,
    "emotionalTone" TEXT NOT NULL,
    "illustrationKey" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleBn" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "descriptionBn" TEXT NOT NULL,
    "locationConstraints" JSONB NOT NULL DEFAULT '{}',
    "eligibilityConditions" JSONB NOT NULL DEFAULT '{}',
    "prerequisites" JSONB NOT NULL DEFAULT '[]',
    "tags" JSONB NOT NULL DEFAULT '[]',
    "choices" JSONB NOT NULL,
    "uncertaintyModel" JSONB,
    "status" "EventStatus" NOT NULL DEFAULT 'PUBLISHED',
    "currentVersion" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_definitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_versions" (
    "id" TEXT NOT NULL,
    "eventDefinitionId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "payload" JSONB NOT NULL,
    "changeNote" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "event_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pending_effects" (
    "id" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "sourceNodeId" TEXT,
    "triggerAge" INTEGER NOT NULL,
    "triggerChapter" INTEGER,
    "triggerTag" TEXT,
    "effectType" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "reasonEn" TEXT NOT NULL,
    "reasonBn" TEXT NOT NULL,
    "status" "PendingEffectStatus" NOT NULL DEFAULT 'PENDING',
    "triggeredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pending_effects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "relationships" (
    "id" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "RelationshipRole" NOT NULL,
    "closeness" INTEGER NOT NULL DEFAULT 60,
    "status" "RelationshipStatus" NOT NULL DEFAULT 'ACTIVE',
    "metAtAge" INTEGER NOT NULL DEFAULT 0,
    "notesEn" TEXT,
    "notesBn" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "relationships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "milestones" (
    "id" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "timelineNodeId" TEXT,
    "age" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "chapter" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleBn" TEXT NOT NULL,
    "summaryEn" TEXT NOT NULL,
    "summaryBn" TEXT NOT NULL,
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "milestones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journals" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "characterId" TEXT,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "entryDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "category" "JournalCategory" NOT NULL DEFAULT 'DAILY',
    "tags" JSONB NOT NULL DEFAULT '[]',
    "mood" TEXT,
    "isPrivate" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "journals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "guestSessionId" TEXT,
    "universeId" TEXT,
    "journalId" TEXT,
    "storageKey" TEXT NOT NULL,
    "storageProvider" "StorageProvider" NOT NULL DEFAULT 'LOCAL',
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "originalFilename" TEXT NOT NULL,
    "altText" TEXT NOT NULL,
    "sourceType" "MediaSourceType" NOT NULL DEFAULT 'USER_UPLOAD',
    "museumSection" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "simulation_settings" (
    "id" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "timeHorizonYears" INTEGER,
    "careerFocus" TEXT,
    "educationGoal" TEXT,
    "relocateAbroad" BOOLEAN NOT NULL DEFAULT false,
    "riskTolerance" TEXT NOT NULL DEFAULT 'balanced',
    "monthlySavingsRatePct" INTEGER NOT NULL DEFAULT 15,
    "parameters" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "simulation_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recap_templates" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameBn" TEXT NOT NULL,
    "styleCategory" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "descriptionBn" TEXT NOT NULL,
    "config" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recap_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recaps" (
    "id" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "userId" TEXT,
    "guestSessionId" TEXT,
    "templateSlug" TEXT NOT NULL,
    "headline" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "archetypeTitle" TEXT,
    "hideName" BOOLEAN NOT NULL DEFAULT false,
    "anonymousMode" BOOLEAN NOT NULL DEFAULT false,
    "hidePrivateDetails" BOOLEAN NOT NULL DEFAULT true,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "themeStyle" TEXT NOT NULL DEFAULT 'cinematic_dark',
    "selectedMilestoneIds" JSONB NOT NULL DEFAULT '[]',
    "customColors" JSONB,
    "portraitAssetId" TEXT,
    "snapshotData" JSONB NOT NULL,
    "futureLetterEn" TEXT,
    "futureLetterBn" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recaps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public_shares" (
    "id" TEXT NOT NULL,
    "publicSlug" TEXT NOT NULL,
    "recapId" TEXT NOT NULL,
    "userId" TEXT,
    "guestSessionId" TEXT,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "category" TEXT NOT NULL DEFAULT 'alternate_life',
    "sanitizedPayload" JSONB NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "moderationStatus" "ModerationStatus" NOT NULL DEFAULT 'VISIBLE',
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unpublishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "public_shares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "challenges" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "creatorUserId" TEXT,
    "creatorGuestId" TEXT,
    "titleEn" TEXT NOT NULL,
    "titleBn" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "descriptionBn" TEXT NOT NULL,
    "anonymizedProfile" JSONB NOT NULL,
    "startingUniverseSeed" TEXT NOT NULL,
    "startingAge" INTEGER NOT NULL,
    "startingChapter" INTEGER NOT NULL,
    "mode" "SimulationMode" NOT NULL DEFAULT 'NEW_LIFE',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "participantCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "challenges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "challenge_participations" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "participantLabel" TEXT NOT NULL,
    "summaryPayload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "challenge_participations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_reports" (
    "id" TEXT NOT NULL,
    "publicShareId" TEXT NOT NULL,
    "reporterUserId" TEXT,
    "reporterIpHash" TEXT,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'OPEN',
    "resolvedById" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "resolutionNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_usage" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "guestSessionId" TEXT,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "feature" TEXT NOT NULL,
    "promptTokens" INTEGER NOT NULL DEFAULT 0,
    "completionTokens" INTEGER NOT NULL DEFAULT 0,
    "estimatedCostUsd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "latencyMs" INTEGER NOT NULL DEFAULT 0,
    "status" "AiCallStatus" NOT NULL DEFAULT 'SUCCESS',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_usage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feature_flags" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB,
    "updatedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "feature_flags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "actorUserId" TEXT,
    "action" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT,
    "metadata" JSONB,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_status_idx" ON "users"("role", "status");

-- CreateIndex
CREATE INDEX "accounts_userId_idx" ON "accounts"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_provider_providerAccountId_key" ON "accounts"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_tokenHash_key" ON "sessions"("tokenHash");

-- CreateIndex
CREATE INDEX "sessions_userId_idx" ON "sessions"("userId");

-- CreateIndex
CREATE INDEX "sessions_expiresAt_idx" ON "sessions"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_tokenHash_key" ON "password_reset_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "password_reset_tokens_userId_idx" ON "password_reset_tokens"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "email_verification_tokens_tokenHash_key" ON "email_verification_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "email_verification_tokens_userId_idx" ON "email_verification_tokens"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "guest_sessions_tokenHash_key" ON "guest_sessions"("tokenHash");

-- CreateIndex
CREATE INDEX "guest_sessions_expiresAt_idx" ON "guest_sessions"("expiresAt");

-- CreateIndex
CREATE INDEX "guest_sessions_migratedToUserId_idx" ON "guest_sessions"("migratedToUserId");

-- CreateIndex
CREATE INDEX "character_profiles_userId_idx" ON "character_profiles"("userId");

-- CreateIndex
CREATE INDEX "character_profiles_guestSessionId_idx" ON "character_profiles"("guestSessionId");

-- CreateIndex
CREATE INDEX "universes_userId_idx" ON "universes"("userId");

-- CreateIndex
CREATE INDEX "universes_guestSessionId_idx" ON "universes"("guestSessionId");

-- CreateIndex
CREATE INDEX "universes_characterId_idx" ON "universes"("characterId");

-- CreateIndex
CREATE INDEX "universes_parentUniverseId_idx" ON "universes"("parentUniverseId");

-- CreateIndex
CREATE INDEX "timeline_nodes_universeId_sequenceIndex_idx" ON "timeline_nodes"("universeId", "sequenceIndex");

-- CreateIndex
CREATE INDEX "timeline_nodes_parentNodeId_idx" ON "timeline_nodes"("parentNodeId");

-- CreateIndex
CREATE UNIQUE INDEX "timeline_nodes_universeId_idempotencyKey_key" ON "timeline_nodes"("universeId", "idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "life_states_universeId_key" ON "life_states"("universeId");

-- CreateIndex
CREATE INDEX "decisions_universeId_age_idx" ON "decisions"("universeId", "age");

-- CreateIndex
CREATE UNIQUE INDEX "decisions_universeId_idempotencyKey_key" ON "decisions"("universeId", "idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "event_definitions_code_key" ON "event_definitions"("code");

-- CreateIndex
CREATE INDEX "event_definitions_chapter_status_idx" ON "event_definitions"("chapter", "status");

-- CreateIndex
CREATE INDEX "event_definitions_minAge_maxAge_status_idx" ON "event_definitions"("minAge", "maxAge", "status");

-- CreateIndex
CREATE INDEX "event_definitions_category_idx" ON "event_definitions"("category");

-- CreateIndex
CREATE UNIQUE INDEX "event_versions_eventDefinitionId_version_key" ON "event_versions"("eventDefinitionId", "version");

-- CreateIndex
CREATE INDEX "pending_effects_universeId_status_triggerAge_idx" ON "pending_effects"("universeId", "status", "triggerAge");

-- CreateIndex
CREATE INDEX "relationships_universeId_idx" ON "relationships"("universeId");

-- CreateIndex
CREATE INDEX "milestones_universeId_age_idx" ON "milestones"("universeId", "age");

-- CreateIndex
CREATE INDEX "journals_userId_entryDate_idx" ON "journals"("userId", "entryDate");

-- CreateIndex
CREATE INDEX "journals_userId_category_idx" ON "journals"("userId", "category");

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_storageKey_key" ON "media_assets"("storageKey");

-- CreateIndex
CREATE INDEX "media_assets_userId_idx" ON "media_assets"("userId");

-- CreateIndex
CREATE INDEX "media_assets_guestSessionId_idx" ON "media_assets"("guestSessionId");

-- CreateIndex
CREATE INDEX "media_assets_universeId_idx" ON "media_assets"("universeId");

-- CreateIndex
CREATE UNIQUE INDEX "simulation_settings_universeId_key" ON "simulation_settings"("universeId");

-- CreateIndex
CREATE UNIQUE INDEX "recap_templates_slug_key" ON "recap_templates"("slug");

-- CreateIndex
CREATE INDEX "recap_templates_isActive_sortOrder_idx" ON "recap_templates"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "recaps_userId_idx" ON "recaps"("userId");

-- CreateIndex
CREATE INDEX "recaps_guestSessionId_idx" ON "recaps"("guestSessionId");

-- CreateIndex
CREATE INDEX "recaps_universeId_idx" ON "recaps"("universeId");

-- CreateIndex
CREATE UNIQUE INDEX "public_shares_publicSlug_key" ON "public_shares"("publicSlug");

-- CreateIndex
CREATE INDEX "public_shares_isPublished_moderationStatus_publishedAt_idx" ON "public_shares"("isPublished", "moderationStatus", "publishedAt");

-- CreateIndex
CREATE INDEX "public_shares_category_idx" ON "public_shares"("category");

-- CreateIndex
CREATE UNIQUE INDEX "challenges_slug_key" ON "challenges"("slug");

-- CreateIndex
CREATE INDEX "challenges_isActive_createdAt_idx" ON "challenges"("isActive", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "challenge_participations_challengeId_universeId_key" ON "challenge_participations"("challengeId", "universeId");

-- CreateIndex
CREATE INDEX "content_reports_status_createdAt_idx" ON "content_reports"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ai_usage_userId_createdAt_idx" ON "ai_usage"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ai_usage_guestSessionId_createdAt_idx" ON "ai_usage"("guestSessionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "feature_flags_key_key" ON "feature_flags"("key");

-- CreateIndex
CREATE INDEX "audit_logs_action_createdAt_idx" ON "audit_logs"("action", "createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_actorUserId_idx" ON "audit_logs"("actorUserId");

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_verification_tokens" ADD CONSTRAINT "email_verification_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "guest_sessions" ADD CONSTRAINT "guest_sessions_migratedToUserId_fkey" FOREIGN KEY ("migratedToUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "character_profiles" ADD CONSTRAINT "character_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "character_profiles" ADD CONSTRAINT "character_profiles_guestSessionId_fkey" FOREIGN KEY ("guestSessionId") REFERENCES "guest_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "universes" ADD CONSTRAINT "universes_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "character_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "universes" ADD CONSTRAINT "universes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "universes" ADD CONSTRAINT "universes_guestSessionId_fkey" FOREIGN KEY ("guestSessionId") REFERENCES "guest_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "universes" ADD CONSTRAINT "universes_parentUniverseId_fkey" FOREIGN KEY ("parentUniverseId") REFERENCES "universes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timeline_nodes" ADD CONSTRAINT "timeline_nodes_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timeline_nodes" ADD CONSTRAINT "timeline_nodes_parentNodeId_fkey" FOREIGN KEY ("parentNodeId") REFERENCES "timeline_nodes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "life_states" ADD CONSTRAINT "life_states_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decisions" ADD CONSTRAINT "decisions_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decisions" ADD CONSTRAINT "decisions_timelineNodeId_fkey" FOREIGN KEY ("timelineNodeId") REFERENCES "timeline_nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_versions" ADD CONSTRAINT "event_versions_eventDefinitionId_fkey" FOREIGN KEY ("eventDefinitionId") REFERENCES "event_definitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_versions" ADD CONSTRAINT "event_versions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pending_effects" ADD CONSTRAINT "pending_effects_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pending_effects" ADD CONSTRAINT "pending_effects_sourceNodeId_fkey" FOREIGN KEY ("sourceNodeId") REFERENCES "timeline_nodes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "relationships" ADD CONSTRAINT "relationships_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "milestones" ADD CONSTRAINT "milestones_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "milestones" ADD CONSTRAINT "milestones_timelineNodeId_fkey" FOREIGN KEY ("timelineNodeId") REFERENCES "timeline_nodes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journals" ADD CONSTRAINT "journals_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journals" ADD CONSTRAINT "journals_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "character_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_guestSessionId_fkey" FOREIGN KEY ("guestSessionId") REFERENCES "guest_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "journals"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "simulation_settings" ADD CONSTRAINT "simulation_settings_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recaps" ADD CONSTRAINT "recaps_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recaps" ADD CONSTRAINT "recaps_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recaps" ADD CONSTRAINT "recaps_guestSessionId_fkey" FOREIGN KEY ("guestSessionId") REFERENCES "guest_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public_shares" ADD CONSTRAINT "public_shares_recapId_fkey" FOREIGN KEY ("recapId") REFERENCES "recaps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public_shares" ADD CONSTRAINT "public_shares_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public_shares" ADD CONSTRAINT "public_shares_guestSessionId_fkey" FOREIGN KEY ("guestSessionId") REFERENCES "guest_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_creatorUserId_fkey" FOREIGN KEY ("creatorUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_creatorGuestId_fkey" FOREIGN KEY ("creatorGuestId") REFERENCES "guest_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_participations" ADD CONSTRAINT "challenge_participations_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_participations" ADD CONSTRAINT "challenge_participations_universeId_fkey" FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_reports" ADD CONSTRAINT "content_reports_publicShareId_fkey" FOREIGN KEY ("publicShareId") REFERENCES "public_shares"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_reports" ADD CONSTRAINT "content_reports_reporterUserId_fkey" FOREIGN KEY ("reporterUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_reports" ADD CONSTRAINT "content_reports_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_usage" ADD CONSTRAINT "ai_usage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_usage" ADD CONSTRAINT "ai_usage_guestSessionId_fkey" FOREIGN KEY ("guestSessionId") REFERENCES "guest_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feature_flags" ADD CONSTRAINT "feature_flags_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
