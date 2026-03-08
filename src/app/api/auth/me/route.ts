import { getSession } from "@/lib/auth";
import { success, unauthorized } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();

  return success({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    incubator: user.incubator ? {
      id: user.incubator.id,
      orgName: user.incubator.orgName,
      trialEndsAt: user.incubator.trialEndsAt,
      isSubscribed: user.incubator.isSubscribed,
    } : null,
    startup: user.startup ? {
      id: user.startup.id,
      companyName: user.startup.companyName,
      incubatorId: user.startup.incubatorId,
      isIndependent: user.startup.isIndependent,
      trialEndsAt: user.startup.trialEndsAt,
      isSubscribed: user.startup.isSubscribed,
    } : null,
  });
}
