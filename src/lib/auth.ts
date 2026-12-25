import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { generateOpaqueToken, hashIp, hashToken } from "@/lib/crypto";
import type { GuestSession, User } from "@prisma/client";

export const USER_SESSION_COOKIE = "pl_session";
export const GUEST_SESSION_COOKIE = "pl_guest";

const USER_SESSION_DAYS = 30;
const GUEST_SESSION_DAYS = Number(process.env.GUEST_SESSION_TTL_DAYS || 14);
export const GUEST_MAX_UNIVERSES = Number(process.env.GUEST_MAX_UNIVERSES || 3);

export type SafeUser = Pick<
  User,
  | "id"
  | "email"
  | "name"
  | "role"
  | "status"
  | "locale"
  | "theme"
  | "emailVerifiedAt"
  | "aiConsentGranted"
  | "aiConsentAt"
  | "createdAt"
>;

export interface AuthContext {
  user: SafeUser | null;
  guestSession: GuestSession | null;
  actorType: "USER" | "GUEST" | "NONE";
}

function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  };
}

export async function getAuthContext(): Promise<AuthContext> {
  const cookieStore = await cookies();
  const now = new Date();

  const sessionToken = cookieStore.get(USER_SESSION_COOKIE)?.value;
  if (sessionToken) {
    const tokenHash = hashToken(sessionToken);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            status: true,
            locale: true,
            theme: true,
            emailVerifiedAt: true,
            aiConsentGranted: true,
            aiConsentAt: true,
            createdAt: true,
          },
        },
      },
    });
    if (session && session.expiresAt > now && session.user.status === "ACTIVE") {
      return { user: session.user, guestSession: null, actorType: "USER" };
    }
  }

  const guestToken = cookieStore.get(GUEST_SESSION_COOKIE)?.value;
  if (guestToken) {
    const tokenHash = hashToken(guestToken);
    const guest = await prisma.guestSession.findUnique({
      where: { tokenHash },
    });
    if (guest && guest.expiresAt > now && !guest.migratedToUserId) {
      return { user: null, guestSession: guest, actorType: "GUEST" };
    }
  }

  return { user: null, guestSession: null, actorType: "NONE" };
}

export async function createUserSession(
  userId: string,
  meta?: { userAgent?: string | null; ipAddress?: string | null }
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateOpaqueToken(32);
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + USER_SESSION_DAYS * 86_400_000);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
      userAgent: meta?.userAgent?.slice(0, 250) ?? null,
      ipAddress: meta?.ipAddress ? hashIp(meta.ipAddress) : null,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(USER_SESSION_COOKIE, token, cookieOptions(expiresAt));
  return { token, expiresAt };
}

export async function destroyUserSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  cookieStore.delete(USER_SESSION_COOKIE);
}

export async function createOrReuseGuestSession(
  ipAddress?: string | null,
  locale = "en",
  theme = "midnight"
): Promise<GuestSession> {
  const ctx = await getAuthContext();
  if (ctx.guestSession) {
    return ctx.guestSession;
  }

  const token = generateOpaqueToken(32);
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + GUEST_SESSION_DAYS * 86_400_000);

  const guest = await prisma.guestSession.create({
    data: {
      tokenHash,
      locale,
      theme,
      expiresAt,
      ipHash: hashIp(ipAddress),
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(GUEST_SESSION_COOKIE, token, cookieOptions(expiresAt));
  return guest;
}

export async function migrateGuestSessionToUser(
  guestSessionId: string,
  userId: string
): Promise<{ migratedCharacters: number; migratedUniverses: number; migratedRecaps: number }> {
  const result = await prisma.$transaction(async (tx) => {
    const guest = await tx.guestSession.findUnique({ where: { id: guestSessionId } });
    if (!guest || guest.migratedToUserId) {
      return { migratedCharacters: 0, migratedUniverses: 0, migratedRecaps: 0 };
    }

    const chars = await tx.characterProfile.updateMany({
      where: { guestSessionId, userId: null },
      data: { userId, guestSessionId: null },
    });
    const univs = await tx.universe.updateMany({
      where: { guestSessionId, userId: null },
      data: { userId, guestSessionId: null },
    });
    const recaps = await tx.recap.updateMany({
      where: { guestSessionId, userId: null },
      data: { userId, guestSessionId: null },
    });
    await tx.mediaAsset.updateMany({
      where: { guestSessionId, userId: null },
      data: { userId, guestSessionId: null },
    });
    await tx.publicShare.updateMany({
      where: { guestSessionId, userId: null },
      data: { userId, guestSessionId: null },
    });
    await tx.challenge.updateMany({
      where: { creatorGuestId: guestSessionId, creatorUserId: null },
      data: { creatorUserId: userId, creatorGuestId: null },
    });
    await tx.aiUsage.updateMany({
      where: { guestSessionId, userId: null },
      data: { userId, guestSessionId: null },
    });

    await tx.guestSession.update({
      where: { id: guestSessionId },
      data: { migratedToUserId: userId, migratedAt: new Date() },
    });

    return {
      migratedCharacters: chars.count,
      migratedUniverses: univs.count,
      migratedRecaps: recaps.count,
    };
  });

  const cookieStore = await cookies();
  cookieStore.delete(GUEST_SESSION_COOKIE);
  return result;
}

export async function getActiveGuestFromCookie(): Promise<GuestSession | null> {
  const cookieStore = await cookies();
  const guestToken = cookieStore.get(GUEST_SESSION_COOKIE)?.value;
  if (!guestToken) return null;
  const guest = await prisma.guestSession.findUnique({
    where: { tokenHash: hashToken(guestToken) },
  });
  if (!guest || guest.expiresAt <= new Date() || guest.migratedToUserId) return null;
  return guest;
}

export async function requireActor(): Promise<
  | { type: "USER"; user: SafeUser; userId: string; guestSessionId: null }
  | { type: "GUEST"; guestSession: GuestSession; userId: null; guestSessionId: string }
> {
  const ctx = await getAuthContext();
  if (ctx.user) {
    return { type: "USER", user: ctx.user, userId: ctx.user.id, guestSessionId: null };
  }
  if (ctx.guestSession) {
    return {
      type: "GUEST",
      guestSession: ctx.guestSession,
      userId: null,
      guestSessionId: ctx.guestSession.id,
    };
  }
  throw new Error("UNAUTHORIZED");
}

export async function requireUser(): Promise<SafeUser> {
  const ctx = await getAuthContext();
  if (!ctx.user) throw new Error("UNAUTHORIZED");
  return ctx.user;
}

export async function requireAdmin(): Promise<SafeUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}

export function buildOwnerFilter(actor: { userId: string | null; guestSessionId: string | null }) {
  if (actor.userId) return { userId: actor.userId };
  if (actor.guestSessionId) return { guestSessionId: actor.guestSessionId };
  throw new Error("UNAUTHORIZED");
}

export function isOwnedByActor(
  record: { userId?: string | null; guestSessionId?: string | null },
  actor: { userId: string | null; guestSessionId: string | null }
): boolean {
  if (actor.userId && record.userId === actor.userId) return true;
  if (actor.guestSessionId && record.guestSessionId === actor.guestSessionId) return true;
  return false;
}
