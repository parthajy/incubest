"use client";

import { useApi, formatCurrency, formatNumber } from "@/lib/hooks";
import { StatCard } from "@/components/ui/Card";
import { ReadinessBadge } from "@/components/ui/Badge";
import Link from "next/link";

interface DashboardData {
  overview: {
    totalStartups: number;
    totalRevenue: number;
    totalEmployees: number;
    totalFundingRaised: number;
    totalCustomers: number;
    updateSubmissionRate: number;
  };
  distributions: {
    sectors: Record<string, number>;
    stages: Record<string, number>;
    readiness: { green: number; yellow: number; red: number };
  };
  startups: {
    id: string;
    companyName: string;
    sector: string;
    stage: string;
    founderName: string;
    latestRevenue: number;
    latestCustomers: number;
    latestEmployees: number;
    fundingRaised: number;
    readinessScore: number;
    readinessLevel: "green" | "yellow" | "red";
    hasCurrentUpdate: boolean;
  }[];
  incubator: {
    orgName: string;
    trialEndsAt: string;
    isSubscribed: boolean;
  };
}

export default function IncubatorDashboard() {
  const { data, loading, error } = useApi<DashboardData>("/api/incubator/dashboard");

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

  const { overview, distributions, startups, incubator } = data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{incubator.orgName}</h1>
        <p className="mt-1 text-sm text-gray-500">Portfolio overview</p>
      </div>

      {/* Trial banner */}
      {!incubator.isSubscribed && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
          Free trial ends on {new Date(incubator.trialEndsAt).toLocaleDateString("en-IN")}. Subscribe to continue access.
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Startups" value={overview.totalStartups} />
        <StatCard label="Portfolio Revenue" value={formatCurrency(overview.totalRevenue)} subtitle="monthly" />
        <StatCard label="Employees" value={formatNumber(overview.totalEmployees)} />
        <StatCard label="Funding Raised" value={formatCurrency(overview.totalFundingRaised)} />
        <StatCard label="Customers" value={formatNumber(overview.totalCustomers)} />
        <StatCard label="Update Rate" value={`${overview.updateSubmissionRate}%`} subtitle="this month" />
      </div>

      {/* Readiness distribution */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-sm font-medium text-gray-500 mb-4">Readiness Distribution</h3>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-sm text-gray-700">Investor Ready: <strong>{distributions.readiness.green}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="text-sm text-gray-700">Needs Improvement: <strong>{distributions.readiness.yellow}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-sm text-gray-700">Early Stage: <strong>{distributions.readiness.red}</strong></span>
          </div>
        </div>
        {/* Bar */}
        <div className="mt-3 flex h-3 rounded-full overflow-hidden bg-gray-100">
          {overview.totalStartups > 0 && (
            <>
              <div className="bg-green-500" style={{ width: `${(distributions.readiness.green / overview.totalStartups) * 100}%` }} />
              <div className="bg-yellow-400" style={{ width: `${(distributions.readiness.yellow / overview.totalStartups) * 100}%` }} />
              <div className="bg-red-500" style={{ width: `${(distributions.readiness.red / overview.totalStartups) * 100}%` }} />
            </>
          )}
        </div>
      </div>

      {/* Startup table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">All Startups</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">Company</th>
                <th className="px-6 py-3">Sector</th>
                <th className="px-6 py-3">Stage</th>
                <th className="px-6 py-3 text-right">Revenue</th>
                <th className="px-6 py-3 text-right">Customers</th>
                <th className="px-6 py-3 text-right">Team</th>
                <th className="px-6 py-3">Readiness</th>
                <th className="px-6 py-3 text-center">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {startups.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                    No startups yet. <Link href="/incubator/invitations" className="text-indigo-600 hover:underline">Invite startups</Link> to get started.
                  </td>
                </tr>
              ) : (
                startups.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 cursor-pointer">
                    <td className="px-6 py-4">
                      <Link href={`/incubator/startups?id=${s.id}`} className="font-medium text-gray-900 hover:text-indigo-600">
                        {s.companyName}
                      </Link>
                      <p className="text-xs text-gray-400">{s.founderName}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{s.sector || "—"}</td>
                    <td className="px-6 py-4 text-gray-600">{s.stage.replace("_", " ")}</td>
                    <td className="px-6 py-4 text-right text-gray-900">{formatCurrency(s.latestRevenue)}</td>
                    <td className="px-6 py-4 text-right text-gray-600">{s.latestCustomers}</td>
                    <td className="px-6 py-4 text-right text-gray-600">{s.latestEmployees}</td>
                    <td className="px-6 py-4">
                      <ReadinessBadge level={s.readinessLevel} score={s.readinessScore} />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block w-2.5 h-2.5 rounded-full ${s.hasCurrentUpdate ? "bg-green-500" : "bg-red-400"}`} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
