import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, unauthorized, forbidden } from "@/lib/api";
import { calculateReadinessScore } from "@/lib/readiness";

export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "INCUBATOR" || !user.incubator) return forbidden();

  const { searchParams } = new URL(req.url);
  const startupId = searchParams.get("id");

  if (startupId) {
    // Single startup deep dive
    const startup = await prisma.startup.findFirst({
      where: { id: startupId, incubatorId: user.incubator.id },
      include: {
        user: { select: { name: true, email: true } },
        founders: true,
        teamMembers: true,
        monthlyUpdates: { orderBy: [{ year: "desc" }, { month: "desc" }] },
        fundingRounds: { orderBy: { date: "desc" } },
        investorPipeline: true,
        milestones: { orderBy: { targetDate: "asc" } },
        documents: { orderBy: { createdAt: "desc" } },
        complianceItems: true,
      },
    });

    if (!startup) return forbidden();

    const readiness = calculateReadinessScore(startup);

    return success({ ...startup, readiness });
  }

  // List all startups
  const startups = await prisma.startup.findMany({
    where: { incubatorId: user.incubator.id },
    include: {
      user: { select: { name: true, email: true } },
      founders: true,
      monthlyUpdates: { orderBy: [{ year: "desc" }, { month: "desc" }], take: 3 },
      fundingRounds: true,
      documents: true,
      milestones: true,
    },
    orderBy: { companyName: "asc" },
  });

  const withReadiness = startups.map((s) => ({
    ...s,
    readiness: calculateReadinessScore(s),
  }));

  return success(withReadiness);
}
