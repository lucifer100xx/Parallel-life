import { z } from "zod";
import { understandNaturalUserInput } from "@/lib/nlu-service";
import { checkRateLimit } from "@/lib/rate-limit";
import { ok, fail, handleRouteError, getClientIp } from "@/lib/http";

const ParseSchema = z.object({
  field: z
    .enum(["upbringing", "dream", "current", "alternate_decision", "custom_choice", "full"])
    .default("full"),
  text: z.string().trim().min(1).max(500),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`nlu:${ip}`, 90, 60 * 1000);
    if (!rl.allowed) {
      return fail("RATE_LIMITED", "Too many language understanding requests. Please wait a moment.", 429);
    }
    const body = ParseSchema.parse(await request.json());
    const parsed = await understandNaturalUserInput(body.field, body.text);
    return ok({ parsed });
  } catch (err) {
    return handleRouteError(err, "POST /api/nlu/parse");
  }
}
