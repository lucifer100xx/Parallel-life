import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAuthContext } from "@/lib/auth";
import { hashIp } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { ok, fail, handleRouteError, getClientIp } from "@/lib/http";

const ReportSchema = z.object({
  reason: z.enum(["inappropriate", "harassment", "private_info", "spam", "other"]),
  details: z.string().trim().max(500).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`report:${ip}`, 10, 60 * 60 * 1000);
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many content reports submitted.", 429);
    }

    const { slug } = await context.params;
    const body = ReportSchema.parse(await request.json());

    const share = await prisma.publicShare.findUnique({ where: { publicSlug: slug } });
    if (!share) throw new Error("NOT_FOUND");

    const auth = await getAuthContext();
    const report = await prisma.contentReport.create({
      data: {
        publicShareId: share.id,
        reporterUserId: auth.user?.id ?? null,
        reporterIpHash: hashIp(ip),
        reason: body.reason,
        details: body.details ?? null,
      },
    });

    return ok({ reportId: report.id, status: report.status }, 201);
  } catch (err) {
    return handleRouteError(err, "POST /api/shares/[slug]/report");
  }
}
