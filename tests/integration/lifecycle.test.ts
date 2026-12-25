import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword, generateOpaqueToken, hashToken } from "@/lib/crypto";
import {
  branchUniverseFromNode,
  createCharacterWithUniverse,
  getNextEventForUniverse,
  submitChoiceForUniverse,
} from "@/lib/simulation-service";
import { sanitizeRecapForPublicShare } from "@/domain/recap/templates";

describe("PostgreSQL Integration Lifecycle", () => {
  const createdUserIds: string[] = [];
  const createdGuestIds: string[] = [];

  beforeAll(async () => {
    await prisma.$queryRaw`SELECT 1`;
  });

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
    }
    if (createdGuestIds.length > 0) {
      await prisma.guestSession.deleteMany({ where: { id: { in: createdGuestIds } } });
    }
    await prisma.$disconnect();
  });

  it("hashes and verifies passwords with scrypt securely", async () => {
    const hash = await hashPassword("DhakaParallel#2026");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("DhakaParallel#2026", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword!", hash)).toBe(false);
  });

  it("creates guest simulation, migrates transactionally to user, handles idempotent choices, and branches independently", async () => {
    // 1. Create Guest Session
    const guest = await prisma.guestSession.create({
      data: {
        tokenHash: hashToken(generateOpaqueToken(24)),
        expiresAt: new Date(Date.now() + 7 * 86400 * 1000),
      },
    });
    createdGuestIds.push(guest.id);

    const guestActor = { userId: null, guestSessionId: guest.id };

    // 2. Create character + universe as guest
    const created = await createCharacterWithUniverse(
      {
        name: "Nadia",
        mode: "NEW_LIFE",
        birthYear: 2001,
        startingAge: 8,
        division: "Dhaka",
        district: "Dhaka",
        settlementType: "CITY",
        financialResources: "moderate",
        familySupport: "warm",
        responsibilities: "balanced",
        interests: ["programming", "books"],
        dreams: ["software_engineering"],
      },
      guestActor
    );

    expect(created.universe.isOriginal).toBe(true);
    expect(created.universe.guestSessionId).toBe(guest.id);

    // 3. Submit a story choice AND replay identical idempotencyKey (prevent duplicate application!)
    const { nextEvent } = await getNextEventForUniverse(created.universe.id, guestActor);
    expect(nextEvent).toBeTruthy();

    const idemKey = `test_idem_${Date.now()}`;
    const first = await submitChoiceForUniverse(
      created.universe.id,
      nextEvent!.code,
      nextEvent!.choices[0].id,
      idemKey,
      guestActor
    );
    expect(first.idempotentReplay).toBe(false);

    const replay = await submitChoiceForUniverse(
      created.universe.id,
      nextEvent!.code,
      nextEvent!.choices[0].id,
      idemKey,
      guestActor
    );
    expect(replay.idempotentReplay).toBe(true);
    expect(replay.node.id).toBe(first.node.id);

    // 4. Register user and migrate guest progress transactionally
    const user = await prisma.user.create({
      data: {
        email: `integration_${Date.now()}@parallellife.test`,
        name: "Nadia Registered",
        passwordHash: await hashPassword("SecurePass123!"),
      },
    });
    createdUserIds.push(user.id);

    await prisma.$transaction(async (tx) => {
      await tx.characterProfile.updateMany({
        where: { guestSessionId: guest.id },
        data: { userId: user.id, guestSessionId: null },
      });
      await tx.universe.updateMany({
        where: { guestSessionId: guest.id },
        data: { userId: user.id, guestSessionId: null },
      });
      await tx.guestSession.update({
        where: { id: guest.id },
        data: { migratedToUserId: user.id, migratedAt: new Date() },
      });
    });

    const userActor = { userId: user.id, guestSessionId: null };
    const migratedUniverse = await prisma.universe.findUnique({ where: { id: created.universe.id } });
    expect(migratedUniverse?.userId).toBe(user.id);
    expect(migratedUniverse?.guestSessionId).toBeNull();

    // 5. Branch an alternate universe from the first choice node & verify complete independence
    const branch = await branchUniverseFromNode(
      created.universe.id,
      first.node.id,
      { name: "Alternate Branch Beta", color: "#14B8A6" },
      userActor
    );
    expect(branch.parentUniverseId).toBe(created.universe.id);

    const nextForBranch = await getNextEventForUniverse(branch.id, userActor);
    if (nextForBranch.nextEvent) {
      await submitChoiceForUniverse(
        branch.id,
        nextForBranch.nextEvent.code,
        nextForBranch.nextEvent.choices[0].id,
        `branch_step_${Date.now()}`,
        userActor
      );
    }

    const parentNodes = await prisma.timelineNode.count({ where: { universeId: created.universe.id } });
    const branchNodes = await prisma.timelineNode.count({ where: { universeId: branch.id } });
    expect(branchNodes).toBeGreaterThan(parentNodes);

    // 6. Publish & Unpublish sanitized public share
    const recap = await prisma.recap.create({
      data: {
        universeId: branch.id,
        userId: user.id,
        templateSlug: "my-parallel-life",
        headline: "My Parallel Life",
        quote: "A meaningful journey.",
        snapshotData: {},
      },
    });
    const share = await prisma.publicShare.create({
      data: {
        publicSlug: `test_${Date.now().toString(36)}`,
        recapId: recap.id,
        userId: user.id,
        title: recap.headline,
        sanitizedPayload: sanitizeRecapForPublicShare({
          characterName: "Nadia",
          hideName: true,
          anonymousMode: true,
          hidePrivateDetails: true,
          universeName: branch.name,
          origin: "Dhaka, Bangladesh",
          currentAge: branch.currentAge,
          currentLocation: branch.currentLocation,
          chaptersCompleted: 2,
          decisionsCount: 2,
          archetypeTitle: "The Dreamer",
          headline: recap.headline,
          quote: recap.quote,
          templateSlug: recap.templateSlug,
          locale: "en",
          milestones: [],
          turningPoints: [],
          reflection: "Fictional reflection",
        }) as never,
        isPublished: true,
      },
    });

    expect(share.isPublished).toBe(true);
    const unpublished = await prisma.publicShare.update({
      where: { id: share.id },
      data: { isPublished: false, unpublishedAt: new Date() },
    });
    expect(unpublished.isPublished).toBe(false);
  });
});
