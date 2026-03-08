import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, unauthorized, forbidden, error } from "@/lib/api";
import { calculateReadinessScore } from "@/lib/readiness";

export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "INCUBATOR" || !user.incubator) return forbidden();

  const { searchParams } = new URL(req.url);
  const reportType = searchParams.get("type") || "cohort";

  const startups = await prisma.startup.findMany({
    where: { incubatorId: user.incubator.id },
    include: {
      user: { select: { name: true, email: true } },
      founders: true,
      teamMembers: true,
      monthlyUpdates: { orderBy: [{ year: "desc" }, { month: "desc" }] },
      fundingRounds: true,
      documents: true,
      milestones: true,
    },
  });

  if (reportType === "cohort") {
    // Cohort summary report
    const totalRevenue = startups.reduce((sum, s) => {
      const latest = s.monthlyUpdates[0];
      return sum + (latest?.revenue || 0);
    }, 0);

    const totalEmployees = startups.reduce((sum, s) => {
      const latest = s.monthlyUpdates[0];
      return sum + (latest?.totalEmployees || 0);
    }, 0);

    const totalFunding = startups.reduce((sum, s) => {
      return sum + s.fundingRounds.reduce((fsum, f) => fsum + f.amount, 0);
    }, 0);

    const totalCustomers = startups.reduce((sum, s) => {
      const latest = s.monthlyUpdates[0];
      return sum + (latest?.totalCustomers || 0);
    }, 0);

    const sectorBreakdown: Record<string, number> = {};
    const stageBreakdown: Record<string, number> = {};
    const readinessBreakdown = { green: 0, yellow: 0, red: 0 };

    const startupDetails = startups.map((s) => {
      const readiness = calculateReadinessScore(s);
      const sector = s.sector || "Unknown";
      sectorBreakdown[sector] = (sectorBreakdown[sector] || 0) + 1;
      stageBreakdown[s.stage] = (stageBreakdown[s.stage] || 0) + 1;
      readinessBreakdown[readiness.level]++;

      const latest = s.monthlyUpdates[0];
      return {
        companyName: s.companyName,
        sector: s.sector,
        stage: s.stage,
        founder: s.user.name,
        revenue: latest?.revenue || 0,
        customers: latest?.totalCustomers || 0,
        employees: latest?.totalEmployees || 0,
        fundingRaised: s.fundingRounds.reduce((sum, f) => sum + f.amount, 0),
        readinessScore: readiness.score,
        readinessLabel: readiness.label,
      };
    });

    return success({
      reportTitle: `Cohort Report - ${user.incubator.orgName}`,
      generatedAt: new Date().toISOString(),
      summary: {
        totalStartups: startups.length,
        totalRevenue,
        totalEmployees,
        totalFunding,
        totalCustomers,
        avgReadinessScore: startups.length > 0
          ? Math.round(startupDetails.reduce((s, d) => s + d.readinessScore, 0) / startups.length)
          : 0,
      },
      distributions: {
        sectors: sectorBreakdown,
        stages: stageBreakdown,
        readiness: readinessBreakdown,
      },
      startups: startupDetails,
    });
  }

  return error("Unknown report type");
}
