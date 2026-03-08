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
      complianceItems: true,
      investorPipeline: true,
      cohort: { select: { id: true, name: true } },
      user: { select: { name: true, email: true, createdAt: true } },
    },
  });

  // Get cohorts
  const cohorts = await prisma.cohort.findMany({
    where: { incubatorId },
    include: { _count: { select: { startups: true } } },
    orderBy: { startDate: "desc" },
  });

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // ── Aggregate metrics ──
  let totalRevenue = 0;
  let totalEmployees = 0;
  let totalFundingRaised = 0;
  let totalCustomers = 0;
  let totalCashInBank = 0;
  let totalMonthlyBurn = 0;

  // ── Distribution maps ──
  const sectorMap: Record<string, number> = {};
  const stageMap: Record<string, number> = {};
  const cityMap: Record<string, number> = {};
  const stateMap: Record<string, number> = {};
  const businessModelMap: Record<string, number> = {};
  const fundingTypeMap: Record<string, number> = {};
  const yearMap: Record<number, number> = {};
  const readinessMap = { green: 0, yellow: 0, red: 0 };

  // ── Revenue trend (last 6 months aggregate across portfolio) ──
  const monthLabels: string[] = [];
  const revenueTrend: number[] = [];
  const employeeTrend: number[] = [];
  const customerTrend: number[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(currentYear, currentMonth - 1 - i, 1);
    const m = d.getMonth() + 1;
    const y = d.getFullYear();
    monthLabels.push(`${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m-1]} ${String(y).slice(2)}`);

    let mRev = 0, mEmp = 0, mCust = 0;
    startups.forEach((s) => {
      const update = s.monthlyUpdates.find((u) => u.month === m && u.year === y);
      if (update) {
        mRev += update.revenue || 0;
        mEmp += update.totalEmployees || 0;
        mCust += update.totalCustomers || 0;
      }
    });
    revenueTrend.push(mRev);
    employeeTrend.push(mEmp);
    customerTrend.push(mCust);
  }

  // ── Per-startup processing ──
  const alertStartups: any[] = []; // startups needing attention
  const topPerformers: any[] = [];

  const startupSummaries = startups.map((s) => {
    const latestUpdate = s.monthlyUpdates[0];
    const readiness = calculateReadinessScore(s);

    // Aggregate latest numbers
    if (latestUpdate) {
      totalRevenue += latestUpdate.revenue || 0;
      totalEmployees += latestUpdate.totalEmployees || 0;
      totalCustomers += latestUpdate.totalCustomers || 0;
      totalCashInBank += latestUpdate.cashInBank || 0;
      totalMonthlyBurn += latestUpdate.monthlyBurn || 0;
    }

    const fundingTotal = s.fundingRounds.reduce((sum, f) => sum + f.amount, 0);
    totalFundingRaised += fundingTotal;

    // Distributions
    const sector = s.sector || "Unknown";
    sectorMap[sector] = (sectorMap[sector] || 0) + 1;
    stageMap[s.stage] = (stageMap[s.stage] || 0) + 1;
    if (s.city) cityMap[s.city] = (cityMap[s.city] || 0) + 1;
    if (s.state) stateMap[s.state] = (stateMap[s.state] || 0) + 1;
    if (s.businessModel) businessModelMap[s.businessModel] = (businessModelMap[s.businessModel] || 0) + 1;
    readinessMap[readiness.level as keyof typeof readinessMap]++;

    // Year distribution (when they joined)
    const joinYear = new Date(s.createdAt).getFullYear();
    yearMap[joinYear] = (yearMap[joinYear] || 0) + 1;

    // Funding type distribution
    s.fundingRounds.forEach((f) => {
      fundingTypeMap[f.type] = (fundingTypeMap[f.type] || 0) + 1;
    });

    const hasCurrentUpdate = s.monthlyUpdates.some(
      (u) => u.month === currentMonth && u.year === currentYear
    );

    // Runway calculation
    const runway = latestUpdate?.monthlyBurn && latestUpdate.monthlyBurn > 0
      ? Math.round((latestUpdate.cashInBank || 0) / latestUpdate.monthlyBurn)
      : null;

    // MoM revenue growth
    let revenueGrowth: number | null = null;
    if (s.monthlyUpdates.length >= 2) {
      const prev = s.monthlyUpdates[1];
      const curr = s.monthlyUpdates[0];
      if (prev?.revenue && prev.revenue > 0 && curr?.revenue) {
        revenueGrowth = Math.round(((curr.revenue - prev.revenue) / prev.revenue) * 100);
      }
    }

    // Milestones
    const totalMilestones = s.milestones.length;
    const completedMilestones = s.milestones.filter((m) => m.isCompleted).length;

    // Compliance
    const totalCompliance = s.complianceItems.length;
    const completedCompliance = s.complianceItems.filter((c) => c.isCompleted).length;

    // Investor pipeline
    const activePipelineDeals = s.investorPipeline.filter(
      (p) => !["CLOSED", "REJECTED"].includes(p.stage)
    ).length;

    const summary = {
      id: s.id,
      companyName: s.companyName,
      sector: s.sector,
      stage: s.stage,
      businessModel: s.businessModel,
      city: s.city,
      state: s.state,
      cohortName: s.cohort?.name || null,
      founderName: s.user.name,
      founderEmail: s.user.email,
      foundedDate: s.foundedDate,
      incorporationType: s.incorporationType,
      latestRevenue: latestUpdate?.revenue || 0,
      latestCustomers: latestUpdate?.totalCustomers || 0,
      latestEmployees: latestUpdate?.totalEmployees || 0,
      cashInBank: latestUpdate?.cashInBank || 0,
      monthlyBurn: latestUpdate?.monthlyBurn || 0,
      runway,
      revenueGrowth,
      fundingRaised: fundingTotal,
      readinessScore: readiness.score,
      readinessLevel: readiness.level,
      readinessLabel: readiness.label,
      hasCurrentUpdate,
      updatesCount: s.monthlyUpdates.length,
      foundersCount: s.founders.length,
      teamSize: s.teamMembers.length,
      totalMilestones,
      completedMilestones,
      totalCompliance,
      completedCompliance,
      activePipelineDeals,
      lastUpdated: s.updatedAt,
      joinedAt: s.createdAt,
    };

    // Flag startups needing attention
    if (!hasCurrentUpdate || (runway !== null && runway < 3) || readiness.level === "red") {
      const reasons: string[] = [];
      if (!hasCurrentUpdate) reasons.push("No update this month");
      if (runway !== null && runway < 3) reasons.push(`${runway}mo runway`);
      if (readiness.level === "red") reasons.push("Low readiness");
      if (revenueGrowth !== null && revenueGrowth < -20) reasons.push("Revenue declining");
      alertStartups.push({ ...summary, alertReasons: reasons });
    }

    topPerformers.push(summary);

    return summary;
  });

  // Sort top performers by revenue desc, take top 5
  topPerformers.sort((a, b) => b.latestRevenue - a.latestRevenue);
  const top5 = topPerformers.slice(0, 5);

  // Update submission rate
  const updatedCount = startupSummaries.filter((s) => s.hasCurrentUpdate).length;

  // Portfolio runway (aggregate)
  const portfolioRunway = totalMonthlyBurn > 0 ? Math.round(totalCashInBank / totalMonthlyBurn) : null;

  // Average readiness score
  const avgReadiness = startupSummaries.length > 0
    ? Math.round(startupSummaries.reduce((sum, s) => sum + s.readinessScore, 0) / startupSummaries.length)
    : 0;

  // Milestone completion across portfolio
  const totalMilestones = startups.reduce((sum, s) => sum + s.milestones.length, 0);
  const completedMilestones = startups.reduce((sum, s) => sum + s.milestones.filter((m) => m.isCompleted).length, 0);

  // Compliance across portfolio
  const totalCompliance = startups.reduce((sum, s) => sum + s.complianceItems.length, 0);
  const completedCompliance = startups.reduce((sum, s) => sum + s.complianceItems.filter((c) => c.isCompleted).length, 0);

  // Recent activity — last 10 monthly updates submitted across portfolio
  const allUpdates: { startupName: string; month: number; year: number; submittedAt: Date; revenue: number }[] = [];
  startups.forEach((s) => {
    s.monthlyUpdates.forEach((u) => {
      allUpdates.push({
        startupName: s.companyName,
        month: u.month,
        year: u.year,
        submittedAt: u.submittedAt,
        revenue: u.revenue || 0,
      });
    });
  });
  allUpdates.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  const recentActivity = allUpdates.slice(0, 10);

  // Investor pipeline summary
  const pipelineStages: Record<string, number> = {};
  let totalPipelineAmount = 0;
  startups.forEach((s) => {
    s.investorPipeline.forEach((p) => {
      pipelineStages[p.stage] = (pipelineStages[p.stage] || 0) + 1;
      if (p.amount && !["CLOSED", "REJECTED"].includes(p.stage)) {
        totalPipelineAmount += p.amount;
      }
    });
  });

  return success({
    overview: {
      totalStartups: startups.length,
      totalRevenue,
      totalEmployees,
      totalFundingRaised,
      totalCustomers,
      totalCashInBank,
      totalMonthlyBurn,
      portfolioRunway,
      avgReadiness,
      updateSubmissionRate: startups.length > 0 ? Math.round((updatedCount / startups.length) * 100) : 0,
      updatedCount,
    },
    distributions: {
      sectors: sectorMap,
      stages: stageMap,
      cities: cityMap,
      states: stateMap,
      businessModels: businessModelMap,
      fundingTypes: fundingTypeMap,
      byYear: yearMap,
      readiness: readinessMap,
    },
    trends: {
      labels: monthLabels,
      revenue: revenueTrend,
      employees: employeeTrend,
      customers: customerTrend,
    },
    portfolio: {
      totalMilestones,
      completedMilestones,
      milestoneRate: totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0,
      totalCompliance,
      completedCompliance,
      complianceRate: totalCompliance > 0 ? Math.round((completedCompliance / totalCompliance) * 100) : 0,
      investorPipeline: pipelineStages,
      totalPipelineAmount,
    },
    cohorts: cohorts.map((c) => ({
      id: c.id,
      name: c.name,
      startDate: c.startDate,
      endDate: c.endDate,
      startupCount: c._count.startups,
    })),
    alerts: alertStartups.slice(0, 10),
    topPerformers: top5,
    recentActivity,
    startups: startupSummaries,
    incubator: {
      orgName: user.incubator.orgName,
      trialEndsAt: user.incubator.trialEndsAt,
      isSubscribed: user.incubator.isSubscribed,
      maxStartups: user.incubator.maxStartups,
    },
  });
}
