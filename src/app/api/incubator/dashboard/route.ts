import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, unauthorized, forbidden } from "@/lib/api";
import { calculateReadinessScore } from "@/lib/readiness";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "INCUBATOR" || !user.incubator) return forbidden();

  const incubatorId = user.incubator.id;

  // Get all startups with their relations
  const startups = await prisma.startup.findMany({
    where: { incubatorId },
    include: {
      founders: true,
      teamMembers: true,
      monthlyUpdates: { orderBy: [{ year: "desc" }, { month: "desc" }] },
      fundingRounds: true,
      documents: true,
      milestones: true,
      user: { select: { name: true, email: true } },
    },
  });

  // Calculate aggregate metrics
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  let totalRevenue = 0;
  let totalEmployees = 0;
  let totalFundingRaised = 0;
  let totalCustomers = 0;

  const startupSummaries = startups.map((s) => {
    const latestUpdate = s.monthlyUpdates[0];
    const readiness = calculateReadinessScore(s);

    if (latestUpdate) {
      totalRevenue += latestUpdate.revenue || 0;
      totalEmployees += latestUpdate.totalEmployees || 0;
      totalCustomers += latestUpdate.totalCustomers || 0;
    }

    const fundingTotal = s.fundingRounds.reduce((sum, f) => sum + f.amount, 0);
    totalFundingRaised += fundingTotal;

    const hasCurrentUpdate = s.monthlyUpdates.some(
      (u) => u.month === currentMonth && u.year === currentYear
    );

    return {
      id: s.id,
      companyName: s.companyName,
      sector: s.sector,
      stage: s.stage,
      city: s.city,
      founderName: s.user.name,
      founderEmail: s.user.email,
      latestRevenue: latestUpdate?.revenue || 0,
      latestCustomers: latestUpdate?.totalCustomers || 0,
      latestEmployees: latestUpdate?.totalEmployees || 0,
      cashInBank: latestUpdate?.cashInBank || 0,
      monthlyBurn: latestUpdate?.monthlyBurn || 0,
      fundingRaised: fundingTotal,
      readinessScore: readiness.score,
      readinessLevel: readiness.level,
      readinessLabel: readiness.label,
      hasCurrentUpdate,
      updatesCount: s.monthlyUpdates.length,
      lastUpdated: s.updatedAt,
    };
  });

  // Sector distribution
  const sectorMap: Record<string, number> = {};
  startups.forEach((s) => {
    const sector = s.sector || "Unknown";
    sectorMap[sector] = (sectorMap[sector] || 0) + 1;
  });

  // Stage distribution
  const stageMap: Record<string, number> = {};
  startups.forEach((s) => {
    stageMap[s.stage] = (stageMap[s.stage] || 0) + 1;
  });

  // Readiness distribution
  const readinessMap = { green: 0, yellow: 0, red: 0 };
  startupSummaries.forEach((s) => {
    readinessMap[s.readinessLevel]++;
  });

  // Update submission rate
  const updatedCount = startupSummaries.filter((s) => s.hasCurrentUpdate).length;

  return success({
    overview: {
      totalStartups: startups.length,
      totalRevenue,
      totalEmployees,
      totalFundingRaised,
      totalCustomers,
      updateSubmissionRate: startups.length > 0 ? Math.round((updatedCount / startups.length) * 100) : 0,
    },
    distributions: {
      sectors: sectorMap,
      stages: stageMap,
      readiness: readinessMap,
    },
    startups: startupSummaries,
    incubator: {
      orgName: user.incubator.orgName,
      trialEndsAt: user.incubator.trialEndsAt,
      isSubscribed: user.incubator.isSubscribed,
      maxStartups: user.incubator.maxStartups,
    },
  });
}
