import { Startup, MonthlyUpdate, Founder, Document, Milestone } from "@/generated/prisma/client";

type StartupWithRelations = Startup & {
  founders: Founder[];
  monthlyUpdates: MonthlyUpdate[];
  documents: Document[];
  milestones: Milestone[];
};

export interface ReadinessBreakdown {
  score: number;
  level: "green" | "yellow" | "red";
  label: string;
  breakdown: {
    dataCompleteness: number;
    metricsHealth: number;
    engagement: number;
  };
  tips: string[];
}

export function calculateReadinessScore(startup: StartupWithRelations): ReadinessBreakdown {
  let dataCompleteness = 0;
  let metricsHealth = 0;
  let engagement = 0;
  const tips: string[] = [];

  // ─── Data Completeness (max 30) ────────────────────────
  // Profile filled
  if (startup.companyName && startup.sector && startup.stage && startup.businessModel) {
    dataCompleteness += 5;
  } else {
    tips.push("Complete your company profile (sector, stage, business model)");
  }

  if (startup.problemStatement && startup.solution && startup.targetMarket) {
    dataCompleteness += 5;
  } else {
    tips.push("Add your problem statement, solution, and target market");
  }

  // Founders added
  if (startup.founders.length > 0) {
    dataCompleteness += 5;
  } else {
    tips.push("Add founder details");
  }

  // Legal info
  if (startup.incorporationType || startup.cinNumber || startup.gstNumber) {
    dataCompleteness += 5;
  } else {
    tips.push("Add incorporation and legal details");
  }

  // Documents uploaded
  if (startup.documents.length >= 1) {
    dataCompleteness += 5;
  } else {
    tips.push("Upload at least one document (pitch deck, business plan)");
  }

  // Monthly updates current
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  const hasCurrentUpdate = startup.monthlyUpdates.some(
    (u) => u.month === currentMonth && u.year === currentYear
  );
  if (hasCurrentUpdate) {
    dataCompleteness += 5;
  } else {
    tips.push("Submit your monthly update for this month");
  }

  // ─── Metrics Health (max 40) ───────────────────────────
  const updates = startup.monthlyUpdates
    .sort((a, b) => a.year * 100 + a.month - (b.year * 100 + b.month));

  if (updates.length >= 2) {
    const latest = updates[updates.length - 1];
    const previous = updates[updates.length - 2];

    // Revenue growing
    if (latest.revenue && previous.revenue && latest.revenue > previous.revenue) {
      metricsHealth += 15;
    } else if (latest.revenue && latest.revenue > 0) {
      metricsHealth += 7;
    } else {
      tips.push("Focus on generating and growing revenue");
    }

    // Positive unit economics (revenue > burn)
    if (latest.revenue && latest.monthlyBurn && latest.revenue > latest.monthlyBurn) {
      metricsHealth += 10;
    } else if (latest.revenue && latest.monthlyBurn && latest.revenue > latest.monthlyBurn * 0.5) {
      metricsHealth += 5;
    }

    // Runway (6+ months)
    if (latest.cashInBank && latest.monthlyBurn && latest.monthlyBurn > 0) {
      const runway = latest.cashInBank / latest.monthlyBurn;
      if (runway >= 6) {
        metricsHealth += 15;
      } else if (runway >= 3) {
        metricsHealth += 8;
        tips.push("Your runway is less than 6 months — consider fundraising");
      } else {
        metricsHealth += 3;
        tips.push("Critical: Less than 3 months runway remaining");
      }
    }
  } else if (updates.length === 1) {
    const latest = updates[0];
    if (latest.revenue && latest.revenue > 0) metricsHealth += 10;
    if (latest.cashInBank && latest.cashInBank > 0) metricsHealth += 5;
    tips.push("Submit at least 2 monthly updates for better metrics analysis");
  } else {
    tips.push("Start submitting monthly updates to build your metrics history");
  }

  // ─── Engagement (max 30) ──────────────────────────────
  // Number of updates submitted
  if (updates.length >= 3) {
    engagement += 10;
  } else if (updates.length >= 1) {
    engagement += 5;
  }

  // Recent activity (updated profile in last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  if (startup.updatedAt > thirtyDaysAgo) {
    engagement += 10;
  } else {
    tips.push("Keep your profile updated regularly");
  }

  // Milestones set and completed
  if (startup.milestones.length > 0) {
    engagement += 5;
    const completed = startup.milestones.filter((m) => m.isCompleted).length;
    if (completed > 0) {
      engagement += 5;
    }
  } else {
    tips.push("Set milestones to track your progress");
  }

  // ─── Calculate final score ────────────────────────────
  const score = dataCompleteness + metricsHealth + engagement;

  let level: "green" | "yellow" | "red";
  let label: string;

  if (score >= 70) {
    level = "green";
    label = "Investor Ready";
  } else if (score >= 40) {
    level = "yellow";
    label = "Needs Improvement";
  } else {
    level = "red";
    label = "Early Stage";
  }

  return {
    score,
    level,
    label,
    breakdown: { dataCompleteness, metricsHealth, engagement },
    tips: tips.slice(0, 5),
  };
}
