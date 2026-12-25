import { destroyUserSession } from "@/lib/auth";
import { ok, handleRouteError } from "@/lib/http";

export async function POST() {
  try {
    await destroyUserSession();
    return ok({ loggedOut: true });
  } catch (err) {
    return handleRouteError(err, "POST /api/auth/logout");
  }
}
