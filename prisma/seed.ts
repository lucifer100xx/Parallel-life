import { PrismaClient } from "@prisma/client";
import { ALL_STORY_EVENTS } from "../src/domain/events";
import { validateEventCatalog } from "../src/domain/events/schema";
import { RECAP_TEMPLATES } from "../src/domain/recap/templates";
import { hashPassword } from "../src/lib/crypto";

const prisma = new PrismaClient();

async function main() {
  const validation = validateEventCatalog(ALL_STORY_EVENTS);
  if (!validation.valid) {
    throw new Error(
      `Event catalog validation failed with ${validation.errors.length} errors: ${validation.errors[0]?.code} - ${validation.errors[0]?.message}`
    );
  }

  console.log(`Seeding ${ALL_STORY_EVENTS.length} validated bilingual events...`);

  for (const ev of ALL_STORY_EVENTS) {
    const upserted = await prisma.eventDefinition.upsert({
      where: { code: ev.code },
      update: {
        chapter: ev.chapter,
        minAge: ev.minAge,
        maxAge: ev.maxAge,
        periodStartYear: ev.periodStartYear,
        periodEndYear: ev.periodEndYear,
        category: ev.category,
        emotionalTone: ev.emotionalTone,
        illustrationKey: ev.illustrationKey,
        titleEn: ev.titleEn,
        titleBn: ev.titleBn,
        descriptionEn: ev.descriptionEn,
        descriptionBn: ev.descriptionBn,
        locationConstraints: ev.locationConstraints,
        eligibilityConditions: ev.eligibilityConditions,
        prerequisites: ev.prerequisites,
        tags: ev.tags,
        choices: ev.choices,
        uncertaintyModel: ev.uncertaintyModel ?? undefined,
        status: "PUBLISHED",
      },
      create: {
        code: ev.code,
        chapter: ev.chapter,
        minAge: ev.minAge,
        maxAge: ev.maxAge,
        periodStartYear: ev.periodStartYear,
        periodEndYear: ev.periodEndYear,
        category: ev.category,
        emotionalTone: ev.emotionalTone,
        illustrationKey: ev.illustrationKey,
        titleEn: ev.titleEn,
        titleBn: ev.titleBn,
        descriptionEn: ev.descriptionEn,
        descriptionBn: ev.descriptionBn,
        locationConstraints: ev.locationConstraints,
        eligibilityConditions: ev.eligibilityConditions,
        prerequisites: ev.prerequisites,
        tags: ev.tags,
        choices: ev.choices,
        uncertaintyModel: ev.uncertaintyModel ?? undefined,
        status: "PUBLISHED",
        currentVersion: 1,
      },
    });

    await prisma.eventVersion.upsert({
      where: {
        eventDefinitionId_version: {
          eventDefinitionId: upserted.id,
          version: 1,
        },
      },
      update: {},
      create: {
        eventDefinitionId: upserted.id,
        version: 1,
        payload: ev,
        changeNote: "Initial curated Bangladeshi bilingual catalog",
      },
    });
  }

  console.log(`Seeding ${RECAP_TEMPLATES.length} Share Studio recap templates...`);
  for (let idx = 0; idx < RECAP_TEMPLATES.length; idx++) {
    const tpl = RECAP_TEMPLATES[idx];
    await prisma.recapTemplate.upsert({
      where: { slug: tpl.slug },
      update: {
        nameEn: tpl.nameEn,
        nameBn: tpl.nameBn,
        styleCategory: tpl.styleCategory,
        descriptionEn: tpl.descriptionEn,
        descriptionBn: tpl.descriptionBn,
        config: tpl.config,
        sortOrder: idx + 1,
        isActive: true,
      },
      create: {
        slug: tpl.slug,
        nameEn: tpl.nameEn,
        nameBn: tpl.nameBn,
        styleCategory: tpl.styleCategory,
        descriptionEn: tpl.descriptionEn,
        descriptionBn: tpl.descriptionBn,
        config: tpl.config,
        sortOrder: idx + 1,
        isActive: true,
      },
    });
  }

  const defaultFlags = [
    {
      key: "ai_story_assistant",
      name: "Optional AI Story Assistant",
      description: "Allows consent-gated AI reflections and letters when an external provider is configured.",
      enabled: true,
    },
    {
      key: "public_gallery",
      name: "Public Explore Gallery",
      description: "Enables opt-in published recaps to appear in the Explore gallery.",
      enabled: true,
    },
    {
      key: "friend_challenges",
      name: "Friend Challenges",
      description: "Allows users to invite friends to start from an anonymized parallel scenario.",
      enabled: true,
    },
    {
      key: "guest_mode",
      name: "Guest Simulation Mode",
      description: "Allows visitors to start simulations immediately without registration.",
      enabled: true,
    },
  ];

  for (const flag of defaultFlags) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      update: {},
      create: flag,
    });
  }

  const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL || "admin@parallellife.local";
  const adminPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD || "ParallelAdmin!2026";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await hashPassword(adminPassword);
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: "ParallelLife Admin",
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
      },
    });
    console.log(`Created bootstrap admin account: ${adminEmail}`);
  }

  console.log("Database seeding complete.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
