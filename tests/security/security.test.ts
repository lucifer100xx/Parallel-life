import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/crypto";
import { createCharacterWithUniverse, getOwnedUniverseWithDetails } from "@/lib/simulation-service";
import { validateImageUpload } from "@/lib/storage";
import { checkRateLimit, resetRateLimitsForTest } from "@/lib/rate-limit";

describe("Security & Privacy Controls", () => {
  const userIds: string[] = [];

  afterAll(async () => {
    if (userIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }
    await prisma.$disconnect();
  });

  it("blocks cross-user IDOR access to another user's universe", async () => {
    const userA = await prisma.user.create({
      data: {
        email: `sec_a_${Date.now()}@parallellife.test`,
        name: "User A",
        passwordHash: await hashPassword("PasswordA!123"),
      },
    });
    const userB = await prisma.user.create({
      data: {
        email: `sec_b_${Date.now()}@parallellife.test`,
        name: "User B",
        passwordHash: await hashPassword("PasswordB!123"),
      },
    });
    userIds.push(userA.id, userB.id);

    const created = await createCharacterWithUniverse(
      {
        name: "Private Character A",
        mode: "NEW_LIFE",
        birthYear: 1999,
        startingAge: 10,
        division: "Sylhet",
        district: "Sylhet",
        settlementType: "CITY",
        financialResources: "moderate",
        familySupport: "warm",
        responsibilities: "balanced",
        interests: ["writing"],
        dreams: ["author"],
      },
      { userId: userA.id, guestSessionId: null }
    );

    // Owner succeeds
    const own = await getOwnedUniverseWithDetails(created.universe.id, {
      userId: userA.id,
      guestSessionId: null,
    });
    expect(own.id).toBe(created.universe.id);

    // Cross-user access throws FORBIDDEN
    await expect(
      getOwnedUniverseWithDetails(created.universe.id, {
        userId: userB.id,
        guestSessionId: null,
      })
    ).rejects.toThrow("FORBIDDEN");
  });

  it("rejects spoofed/malicious file uploads and oversized files", () => {
    // Fake PNG containing script payload
    const fakePng = Buffer.from("<script>alert('xss')</script>not a real png image");
    const res1 = validateImageUpload(fakePng, "image/png");
    expect(res1.valid).toBe(false);

    // Disallowed SVG MIME
    const svg = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>");
    const res2 = validateImageUpload(svg, "image/svg+xml");
    expect(res2.valid).toBe(false);

    // Valid PNG magic header succeeds
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const res3 = validateImageUpload(validPng, "image/png");
    expect(res3.valid).toBe(true);
    expect(res3.detectedMime).toBe("image/png");

    // Oversized file (> 5MB) rejected
    const huge = Buffer.alloc(6 * 1024 * 1024);
    huge[0] = 0xff;
    huge[1] = 0xd8;
    huge[2] = 0xff;
    const res4 = validateImageUpload(huge, "image/jpeg");
    expect(res4.valid).toBe(false);
  });

  it("enforces sliding-window rate limits", () => {
    resetRateLimitsForTest();
    expect(checkRateLimit("login:1.2.3.4", 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit("login:1.2.3.4", 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit("login:1.2.3.4", 3, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit("login:1.2.3.4", 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});
