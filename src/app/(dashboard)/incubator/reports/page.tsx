"use client";

import { useApi, formatCurrency } from "@/lib/hooks";
import Card, { StatCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

interface ReportData {
  reportTitle: string;
  generatedAt: string;
  summary: {
    totalStartups: number;
    totalRevenue: number;
    totalEmployees: number;
    totalFunding: number;
    totalCustomers: number;
    avgReadinessScore: number;
  };
  distributions: {
    sectors: Record<string, number>;
    stages: Record<string, number>;
    readiness: { green: number; yellow: number; red: number };
  };
  startups: {
    companyName: string;
    sector: string;
    stage: string;
    founder: string;
    revenue: number;
    customers: number;
    employees: number;
    fundingRaised: number;
    readinessScore: number;
    readinessLabel: string;
  }[];
}

export default function ReportsPage() {
  const { data, loading } = useApi<ReportData>("/api/incubator/reports?type=cohort");

  function downloadJSON() {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cohort-report-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>;
  }

  if (!data) {
    return <div className="text-center text-gray-400 py-20">Failed to load report</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cohort Report</h1>
          <p className="mt-1 text-sm text-gray-500">Generated {new Date(data.generatedAt).toLocaleString("en-IN")}</p>
        </div>
        <Button onClick={downloadJSON} variant="outline">Download JSON</Button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Startups" value={data.summary.totalStartups} />
        <StatCard label="Total Revenue" value={formatCurrency(data.summary.totalRevenue)} />
        <StatCard label="Employees" value={data.summary.totalEmployees} />
        <StatCard label="Funding Raised" value={formatCurrency(data.summary.totalFunding)} />
        <StatCard label="Customers" value={data.summary.totalCustomers} />
        <StatCard label="Avg Readiness" value={data.summary.avgReadinessScore} />
      </div>

      {/* Distributions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Sector Distribution</h3>
          <div className="space-y-2">
            {Object.entries(data.distributions.sectors).map(([sector, count]) => (
              <div key={sector} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{sector}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-gray-100 rounded-full h-2">
                    <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${(count / data.summary.totalStartups) * 100}%` }} />
                  </div>
                  <span className="text-gray-900 font-medium w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Stage Distribution</h3>
          <div className="space-y-2">
            {Object.entries(data.distributions.stages).map(([stage, count]) => (
              <div key={stage} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{stage.replace("_", " ")}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-gray-100 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(count / data.summary.totalStartups) * 100}%` }} />
                  </div>
                  <span className="text-gray-900 font-medium w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Startup table */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Startup Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                <th className="px-6 py-3">Company</th>
                <th className="px-6 py-3">Founder</th>
                <th className="px-6 py-3">Sector</th>
                <th className="px-6 py-3">Stage</th>
                <th className="px-6 py-3 text-right">Revenue</th>
                <th className="px-6 py-3 text-right">Customers</th>
                <th className="px-6 py-3 text-right">Team</th>
                <th className="px-6 py-3 text-right">Funding</th>
                <th className="px-6 py-3 text-right">Readiness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.startups.map((s, i) => (
                <tr key={i}>
                  <td className="px-6 py-3 font-medium text-gray-900">{s.companyName}</td>
                  <td className="px-6 py-3 text-gray-600">{s.founder}</td>
                  <td className="px-6 py-3 text-gray-600">{s.sector || "—"}</td>
                  <td className="px-6 py-3 text-gray-600">{s.stage.replace("_", " ")}</td>
                  <td className="px-6 py-3 text-right">{formatCurrency(s.revenue)}</td>
                  <td className="px-6 py-3 text-right">{s.customers}</td>
                  <td className="px-6 py-3 text-right">{s.employees}</td>
                  <td className="px-6 py-3 text-right">{formatCurrency(s.fundingRaised)}</td>
                  <td className="px-6 py-3 text-right font-medium">{s.readinessScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
