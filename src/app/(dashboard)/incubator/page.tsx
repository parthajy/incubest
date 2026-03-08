"use client";

import { useState } from "react";
import { useApi, formatCurrency, formatNumber } from "@/lib/hooks";
import { StatCard } from "@/components/ui/Card";
import Card from "@/components/ui/Card";
import Badge, { ReadinessBadge } from "@/components/ui/Badge";
import Link from "next/link";

interface StartupSummary {
  id: string;
  companyName: string;
  sector: string | null;
  stage: string;
  businessModel: string | null;
  city: string | null;
  state: string | null;
  cohortName: string | null;
  founderName: string;
  founderEmail: string;
  latestRevenue: number;
  latestCustomers: number;
  latestEmployees: number;
  cashInBank: number;
  monthlyBurn: number;
  runway: number | null;
  revenueGrowth: number | null;
  fundingRaised: number;
  readinessScore: number;
  readinessLevel: "green" | "yellow" | "red";
  readinessLabel: string;
  hasCurrentUpdate: boolean;
  updatesCount: number;
  foundersCount: number;
  teamSize: number;
  totalMilestones: number;
  completedMilestones: number;
  totalCompliance: number;
  completedCompliance: number;
  activePipelineDeals: number;
  lastUpdated: string;
  joinedAt: string;
}

interface AlertStartup extends StartupSummary {
  alertReasons: string[];
}

interface DashboardData {
  overview: {
    totalStartups: number;
    totalRevenue: number;
    totalEmployees: number;
    totalFundingRaised: number;
    totalCustomers: number;
    totalCashInBank: number;
    totalMonthlyBurn: number;
    portfolioRunway: number | null;
    avgReadiness: number;
    updateSubmissionRate: number;
    updatedCount: number;
  };
  distributions: {
    sectors: Record<string, number>;
    stages: Record<string, number>;
    cities: Record<string, number>;
    states: Record<string, number>;
    businessModels: Record<string, number>;
    fundingTypes: Record<string, number>;
    byYear: Record<string, number>;
    readiness: { green: number; yellow: number; red: number };
  };
  trends: {
    labels: string[];
    revenue: number[];
    employees: number[];
    customers: number[];
  };
  portfolio: {
    totalMilestones: number;
    completedMilestones: number;
    milestoneRate: number;
    totalCompliance: number;
    completedCompliance: number;
    complianceRate: number;
    investorPipeline: Record<string, number>;
    totalPipelineAmount: number;
  };
  cohorts: { id: string; name: string; startDate: string | null; endDate: string | null; startupCount: number }[];
  alerts: AlertStartup[];
  topPerformers: StartupSummary[];
  recentActivity: { startupName: string; month: number; year: number; submittedAt: string; revenue: number }[];
  startups: StartupSummary[];
  incubator: {
    orgName: string;
    trialEndsAt: string;
    isSubscribed: boolean;
    maxStartups: number;
  };
}

// ── Simple bar chart component (CSS only) ──
function BarChart({ data, color = "indigo" }: { data: { label: string; value: number }[]; color?: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-500",
    green: "bg-green-500",
    blue: "bg-blue-500",
    amber: "bg-amber-500",
  };
  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3">
          <span className="text-xs text-gray-500 w-16 text-right truncate" title={d.label}>{d.label}</span>
          <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
            <div
              className={`${colorMap[color] || colorMap.indigo} h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2`}
              style={{ width: `${Math.max((d.value / max) * 100, d.value > 0 ? 8 : 0)}%` }}
            >
              {d.value > 0 && <span className="text-[10px] font-medium text-white">{d.value}</span>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Trend line chart (CSS bars) ──
function TrendChart({ labels, values, color = "indigo", formatFn }: {
  labels: string[];
  values: number[];
  color?: string;
  formatFn?: (v: number) => string;
}) {
  const max = Math.max(...values, 1);
  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-500",
    green: "bg-green-500",
    blue: "bg-blue-500",
    amber: "bg-amber-500",
  };
  return (
    <div className="flex items-end gap-1 h-32">
      {values.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-[10px] text-gray-500 font-medium">
            {formatFn ? formatFn(v) : v}
          </span>
          <div className="w-full bg-gray-100 rounded-t relative" style={{ height: "100px" }}>
            <div
              className={`${colorMap[color] || colorMap.indigo} absolute bottom-0 w-full rounded-t transition-all duration-500`}
              style={{ height: `${Math.max((v / max) * 100, v > 0 ? 4 : 0)}%` }}
            />
          </div>
          <span className="text-[9px] text-gray-400 truncate w-full text-center">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

// ── Horizontal distribution component ──
function HorizontalDistribution({ items, total }: { items: { label: string; value: number; color: string }[]; total: number }) {
  if (total === 0) return <div className="text-sm text-gray-400">No data</div>;
  return (
    <div>
      <div className="flex h-4 rounded-full overflow-hidden bg-gray-100">
        {items.map((item) => (
          <div
            key={item.label}
            className={`${item.color} transition-all duration-500`}
            style={{ width: `${(item.value / total) * 100}%` }}
            title={`${item.label}: ${item.value}`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3 mt-2">
        {items.filter((i) => i.value > 0).map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
            <span className="text-xs text-gray-600">{item.label}: <strong>{item.value}</strong></span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Progress ring ──
function ProgressRing({ value, label, size = 80 }: { value: number; label: string; size?: number }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  const color = value >= 70 ? "#22c55e" : value >= 40 ? "#eab308" : "#ef4444";
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f3f4f6" strokeWidth="6" />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            className="transition-all duration-700" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-gray-900">{value}%</span>
        </div>
      </div>
      <span className="text-xs text-gray-500 text-center">{label}</span>
    </div>
  );
}

// ── Mini stat component ──
function MiniStat({ label, value, subtitle, color }: {
  label: string;
  value: string | number;
  subtitle?: string;
  color?: "green" | "amber" | "red";
}) {
  const colorClasses = color
    ? color === "green" ? "text-green-700 bg-green-50 border-green-200"
      : color === "amber" ? "text-amber-700 bg-amber-50 border-amber-200"
      : "text-red-700 bg-red-50 border-red-200"
    : "text-gray-900 bg-white border-gray-200";
  return (
    <div className={`rounded-lg border px-3 py-2.5 ${colorClasses}`}>
      <p className="text-[10px] font-medium uppercase tracking-wider opacity-60">{label}</p>
      <p className="text-lg font-bold mt-0.5">{value}</p>
      {subtitle && <p className="text-[10px] opacity-50">{subtitle}</p>}
    </div>
  );
}

const stageLabels: Record<string, string> = {
  IDEA: "Idea",
  MVP: "MVP",
  EARLY_TRACTION: "Early Traction",
  GROWTH: "Growth",
  SCALING: "Scaling",
};

const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function IncubatorDashboard() {
  const { data, loading, error } = useApi<DashboardData>("/api/incubator/dashboard");
  const [tableSort, setTableSort] = useState<"revenue" | "readiness" | "runway" | "name">("revenue");
  const [tableFilter, setTableFilter] = useState("");

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
        Failed to load dashboard: {error}
      </div>
    );
  }

  const { overview, distributions, trends, portfolio, cohorts, alerts, topPerformers, recentActivity, startups, incubator } = data;

  // Sort & filter startups for table
  const filteredStartups = startups
    .filter((s) => {
      if (!tableFilter) return true;
      const q = tableFilter.toLowerCase();
      return s.companyName.toLowerCase().includes(q)
        || (s.sector || "").toLowerCase().includes(q)
        || (s.city || "").toLowerCase().includes(q)
        || s.founderName.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (tableSort === "revenue") return b.latestRevenue - a.latestRevenue;
      if (tableSort === "readiness") return b.readinessScore - a.readinessScore;
      if (tableSort === "runway") return (b.runway ?? 999) - (a.runway ?? 999);
      return a.companyName.localeCompare(b.companyName);
    });

  // Stage distribution colors
  const stageColors: Record<string, string> = {
    IDEA: "bg-gray-400",
    MVP: "bg-blue-400",
    EARLY_TRACTION: "bg-indigo-500",
    GROWTH: "bg-green-500",
    SCALING: "bg-emerald-600",
  };

  const stageItems = Object.entries(distributions.stages).map(([k, v]) => ({
    label: stageLabels[k] || k,
    value: v,
    color: stageColors[k] || "bg-gray-400",
  }));

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{incubator.orgName}</h1>
          <p className="mt-1 text-sm text-gray-500">
            Portfolio of {overview.totalStartups} startups &middot; {overview.updatedCount} updated this month
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/incubator/invitations" className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
            Invite Startups
          </Link>
          <Link href="/incubator/reports" className="px-4 py-2 text-sm font-medium bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            Reports
          </Link>
        </div>
      </div>

      {/* Trial banner */}
      {!incubator.isSubscribed && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
          Free trial ends on {new Date(incubator.trialEndsAt).toLocaleDateString("en-IN")}. Subscribe to continue access.
          <span className="ml-1 text-amber-600 font-medium">({incubator.maxStartups} startup slots)</span>
        </div>
      )}

      {/* ── Key Metrics ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard label="Portfolio Revenue" value={formatCurrency(overview.totalRevenue)} subtitle="monthly aggregate" />
        <StatCard label="Total Funding" value={formatCurrency(overview.totalFundingRaised)} subtitle="raised to date" />
        <StatCard label="Employees" value={formatNumber(overview.totalEmployees)} subtitle="across portfolio" />
        <StatCard label="Customers" value={formatNumber(overview.totalCustomers)} subtitle="across portfolio" />
        <StatCard
          label="Portfolio Runway"
          value={overview.portfolioRunway !== null ? `${overview.portfolioRunway} mo` : "N/A"}
          subtitle={overview.totalMonthlyBurn > 0 ? `${formatCurrency(overview.totalMonthlyBurn)}/mo burn` : "no burn data"}
        />
      </div>

      {/* ── Second row: smaller stats ── */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        <MiniStat label="Startups" value={overview.totalStartups} />
        <MiniStat label="Update Rate" value={`${overview.updateSubmissionRate}%`} color={overview.updateSubmissionRate >= 70 ? "green" : overview.updateSubmissionRate >= 40 ? "amber" : "red"} />
        <MiniStat label="Avg Readiness" value={overview.avgReadiness} color={overview.avgReadiness >= 60 ? "green" : overview.avgReadiness >= 30 ? "amber" : "red"} />
        <MiniStat label="Milestones" value={`${portfolio.milestoneRate}%`} subtitle={`${portfolio.completedMilestones}/${portfolio.totalMilestones}`} />
        <MiniStat label="Compliance" value={`${portfolio.complianceRate}%`} subtitle={`${portfolio.completedCompliance}/${portfolio.totalCompliance}`} />
        <MiniStat label="Cash in Bank" value={formatCurrency(overview.totalCashInBank)} />
      </div>

      {/* ── Alerts ── */}
      {alerts.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <h3 className="font-semibold text-gray-900">Attention Needed ({alerts.length})</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {alerts.slice(0, 5).map((a) => (
              <div key={a.id} className="py-3 flex items-center justify-between">
                <div>
                  <Link href={`/incubator/startups?id=${a.id}`} className="font-medium text-gray-900 hover:text-indigo-600 text-sm">
                    {a.companyName}
                  </Link>
                  <p className="text-xs text-gray-400">{a.founderName} &middot; {a.sector || "No sector"}</p>
                </div>
                <div className="flex gap-1.5 flex-wrap justify-end">
                  {a.alertReasons.map((r) => (
                    <Badge key={r} variant="red" size="sm">{r}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Trends Row ── */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Revenue Trend (6 months)</h3>
          <TrendChart labels={trends.labels} values={trends.revenue} color="indigo" formatFn={(v) => formatCurrency(v)} />
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Employee Growth (6 months)</h3>
          <TrendChart labels={trends.labels} values={trends.employees} color="green" />
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Customer Growth (6 months)</h3>
          <TrendChart labels={trends.labels} values={trends.customers} color="blue" />
        </Card>
      </div>

      {/* ── Stage & Readiness Distribution ── */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Stage Distribution</h3>
          <HorizontalDistribution items={stageItems} total={overview.totalStartups} />
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Readiness Health</h3>
          <HorizontalDistribution
            items={[
              { label: "Investor Ready", value: distributions.readiness.green, color: "bg-green-500" },
              { label: "Needs Work", value: distributions.readiness.yellow, color: "bg-yellow-400" },
              { label: "Early Stage", value: distributions.readiness.red, color: "bg-red-500" },
            ]}
            total={overview.totalStartups}
          />
          <div className="mt-4 flex justify-around">
            <ProgressRing value={portfolio.milestoneRate} label="Milestones" />
            <ProgressRing value={portfolio.complianceRate} label="Compliance" />
            <ProgressRing value={overview.updateSubmissionRate} label="Updates" />
          </div>
        </Card>
      </div>

      {/* ── Distributions: Sectors, Cities, Business Models, Year ── */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-3">By Sector</h3>
          <BarChart
            data={Object.entries(distributions.sectors)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 8)
              .map(([k, v]) => ({ label: k, value: v }))}
            color="indigo"
          />
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-3">By City</h3>
          <BarChart
            data={Object.entries(distributions.cities)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 8)
              .map(([k, v]) => ({ label: k, value: v }))}
            color="blue"
          />
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-3">Business Model</h3>
          <BarChart
            data={Object.entries(distributions.businessModels)
              .sort(([, a], [, b]) => b - a)
              .map(([k, v]) => ({ label: k, value: v }))}
            color="green"
          />
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-3">Startups by Year</h3>
          <BarChart
            data={Object.entries(distributions.byYear)
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([k, v]) => ({ label: k, value: v }))}
            color="amber"
          />
        </Card>
      </div>

      {/* ── Top Performers & Cohorts Row ── */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Top Performers */}
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Top Performers</h3>
          <div className="space-y-3">
            {topPerformers.length === 0 ? (
              <p className="text-sm text-gray-400">No revenue data yet</p>
            ) : (
              topPerformers.map((s, i) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    i === 0 ? "bg-yellow-100 text-yellow-700" : i === 1 ? "bg-gray-100 text-gray-600" : i === 2 ? "bg-amber-100 text-amber-700" : "bg-gray-50 text-gray-500"
                  }`}>{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <Link href={`/incubator/startups?id=${s.id}`} className="text-sm font-medium text-gray-900 hover:text-indigo-600 truncate block">
                      {s.companyName}
                    </Link>
                    <p className="text-xs text-gray-400">{s.sector || "—"} &middot; {stageLabels[s.stage] || s.stage}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{formatCurrency(s.latestRevenue)}</p>
                    {s.revenueGrowth !== null && (
                      <p className={`text-xs ${s.revenueGrowth >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {s.revenueGrowth >= 0 ? "+" : ""}{s.revenueGrowth}% MoM
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Cohorts + Recent Activity */}
        <div className="space-y-4">
          {cohorts.length > 0 && (
            <Card>
              <h3 className="font-semibold text-gray-900 mb-3">Cohorts</h3>
              <div className="space-y-2">
                {cohorts.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{c.name}</p>
                      {c.startDate && (
                        <p className="text-xs text-gray-400">
                          {new Date(c.startDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                          {c.endDate && ` - ${new Date(c.endDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`}
                        </p>
                      )}
                    </div>
                    <Badge variant="indigo">{c.startupCount} startups</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <h3 className="font-semibold text-gray-900 mb-3">Recent Activity</h3>
            {recentActivity.length === 0 ? (
              <p className="text-sm text-gray-400">No updates submitted yet</p>
            ) : (
              <div className="space-y-2">
                {recentActivity.slice(0, 5).map((a, i) => (
                  <div key={i} className="flex items-center justify-between py-1.5">
                    <div>
                      <p className="text-sm text-gray-700">{a.startupName}</p>
                      <p className="text-xs text-gray-400">
                        {monthNames[a.month - 1]} {a.year} update
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{formatCurrency(a.revenue)}</p>
                      <p className="text-[10px] text-gray-400">{new Date(a.submittedAt).toLocaleDateString("en-IN")}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* ── Funding & Pipeline Summary ── */}
      {(Object.keys(distributions.fundingTypes).length > 0 || Object.keys(portfolio.investorPipeline).length > 0) && (
        <div className="grid md:grid-cols-2 gap-4">
          {Object.keys(distributions.fundingTypes).length > 0 && (
            <Card>
              <h3 className="text-sm font-medium text-gray-500 mb-3">Funding Rounds by Type</h3>
              <BarChart
                data={Object.entries(distributions.fundingTypes)
                  .sort(([, a], [, b]) => b - a)
                  .map(([k, v]) => ({ label: k.replace("_", " "), value: v }))}
                color="green"
              />
            </Card>
          )}
          {Object.keys(portfolio.investorPipeline).length > 0 && (
            <Card>
              <h3 className="text-sm font-medium text-gray-500 mb-3">
                Investor Pipeline
                {portfolio.totalPipelineAmount > 0 && (
                  <span className="ml-2 text-indigo-600 font-semibold">({formatCurrency(portfolio.totalPipelineAmount)} in pipeline)</span>
                )}
              </h3>
              <BarChart
                data={Object.entries(portfolio.investorPipeline)
                  .map(([k, v]) => ({ label: k.replace("_", " "), value: v }))}
                color="indigo"
              />
            </Card>
          )}
        </div>
      )}

      {/* ── Full Startup Table ── */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h3 className="font-semibold text-gray-900">All Startups ({filteredStartups.length})</h3>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search startups..."
              value={tableFilter}
              onChange={(e) => setTableFilter(e.target.value)}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none w-48"
            />
            <select
              value={tableSort}
              onChange={(e) => setTableSort(e.target.value as typeof tableSort)}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="revenue">Sort: Revenue</option>
              <option value="readiness">Sort: Readiness</option>
              <option value="runway">Sort: Runway</option>
              <option value="name">Sort: Name</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">Company</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3 text-right">Revenue</th>
                <th className="px-4 py-3 text-right">Growth</th>
                <th className="px-4 py-3 text-right">Customers</th>
                <th className="px-4 py-3 text-right">Team</th>
                <th className="px-4 py-3 text-right">Funding</th>
                <th className="px-4 py-3 text-right">Runway</th>
                <th className="px-4 py-3">Readiness</th>
                <th className="px-4 py-3 text-center">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStartups.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-gray-400">
                    {startups.length === 0 ? (
                      <>No startups yet. <Link href="/incubator/invitations" className="text-indigo-600 hover:underline">Invite startups</Link> to get started.</>
                    ) : (
                      "No startups match your search."
                    )}
                  </td>
                </tr>
              ) : (
                filteredStartups.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3">
                      <Link href={`/incubator/startups?id=${s.id}`} className="font-medium text-gray-900 hover:text-indigo-600">
                        {s.companyName}
                      </Link>
                      <p className="text-xs text-gray-400">
                        {s.founderName}
                        {s.city && <> &middot; {s.city}</>}
                        {s.cohortName && <> &middot; {s.cohortName}</>}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={s.stage === "SCALING" || s.stage === "GROWTH" ? "green" : s.stage === "EARLY_TRACTION" ? "blue" : "gray"} size="sm">
                        {stageLabels[s.stage] || s.stage}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">{formatCurrency(s.latestRevenue)}</td>
                    <td className="px-4 py-3 text-right">
                      {s.revenueGrowth !== null ? (
                        <span className={`text-xs font-medium ${s.revenueGrowth >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {s.revenueGrowth >= 0 ? "+" : ""}{s.revenueGrowth}%
                        </span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">{s.latestCustomers}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{s.latestEmployees}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{formatCurrency(s.fundingRaised)}</td>
                    <td className="px-4 py-3 text-right">
                      {s.runway !== null ? (
                        <span className={`text-xs font-medium ${s.runway < 3 ? "text-red-600" : s.runway < 6 ? "text-amber-600" : "text-green-600"}`}>
                          {s.runway} mo
                        </span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <ReadinessBadge level={s.readinessLevel} score={s.readinessScore} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block w-2.5 h-2.5 rounded-full ${s.hasCurrentUpdate ? "bg-green-500" : "bg-red-400"}`}
                        title={s.hasCurrentUpdate ? "Updated this month" : "No update this month"}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
