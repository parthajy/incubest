import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, unauthorized, forbidden } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  const documents = await prisma.document.findMany({
    where: { startupId: user.startup.id },
    orderBy: { createdAt: "desc" },
  });

  return success(documents);
}
