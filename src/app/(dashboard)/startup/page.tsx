"use client";

import { useApi, formatCurrency } from "@/lib/hooks";
import { StatCard } from "@/components/ui/Card";
import Card from "@/components/ui/Card";
import Link from "next/link";

export default function StartupDashboard() {
  const { data: profile } = useApi<any>("/api/startup/profile");
  const { data: updates } = useApi<any[]>("/api/startup/monthly-update");
  const { data: milestones } = useApi<any[]>("/api/startup/milestones");

  const latest = updates && updates.length > 0 ? updates[0] : null;
  const runway = latest?.cashInBank && latest?.monthlyBurn && latest.monthlyBurn > 0
    ? Math.round(latest.cashInBank / latest.monthlyBurn)
    : null;

  // Simple bar chart data (last 6 months revenue)
  const chartData = (updates || []).slice(0, 6).reverse();
  const maxRevenue = Math.max(...chartData.map((u: any) => u.revenue || 0), 1);

  const pendingMilestones = (milestones || []).filter((m: any) => !m.isCompleted).slice(0, 5);

  // Profile completeness tips
  const tips: string[] = [];
  if (profile) {
    if (!profile.sector) tips.push("Add your sector");
    if (!profile.problemStatement) tips.push("Describe your problem statement");
    if (!profile.solution) tips.push("Describe your solution");
    if (!profile.targetMarket) tips.push("Define your target market");
    if (!profile.founders || profile.founders.length === 0) tips.push("Add founder details");
    if (!latest) tips.push("Submit your first monthly update");
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{profile?.companyName || "Dashboard"}</h1>
        <p className="mt-1 text-sm text-gray-500">
          {profile?.incubator ? `Part of ${profile.incubator.orgName}` : "Independent startup"}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Revenue" value={formatCurrency(latest?.revenue || 0)} subtitle="this month" />
        <StatCard label="Cash in Bank" value={formatCurrency(latest?.cashInBank || 0)} />
        <StatCard label="Monthly Burn" value={formatCurrency(latest?.monthlyBurn || 0)} />
        <StatCard label="Runway" value={runway ? `${runway} mo` : "—"} />
        <StatCard label="Customers" value={latest?.totalCustomers || 0} />
        <StatCard label="Team Size" value={latest?.totalEmployees || 0} />
      </div>

      {/* Revenue trend */}
      {chartData.length > 0 && (
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Revenue Trend</h3>
          <div className="flex items-end gap-2 h-32">
            {chartData.map((u: any, i: number) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-indigo-500 rounded-t"
                  style={{ height: `${Math.max(((u.revenue || 0) / maxRevenue) * 100, 4)}%` }}
                />
                <span className="text-[10px] text-gray-400">{u.month}/{u.year.toString().slice(-2)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Tips */}
        {tips.length > 0 && (
          <Card>
            <h3 className="font-semibold text-gray-900 mb-3">Complete Your Profile</h3>
            <ul className="space-y-2">
              {tips.map((tip, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  {tip}
                </li>
              ))}
            </ul>
            <Link href="/startup/profile" className="mt-3 inline-block text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              Edit profile →
            </Link>
          </Card>
        )}

        {/* Milestones */}
        <Card>
          <h3 className="font-semibold text-gray-900 mb-3">Pending Milestones</h3>
          {pendingMilestones.length === 0 ? (
            <p className="text-sm text-gray-400">No milestones set. <Link href="/startup/milestones" className="text-indigo-600 hover:underline">Add milestones</Link></p>
          ) : (
            <ul className="space-y-2">
              {pendingMilestones.map((m: any) => (
                <li key={m.id} className="flex items-center gap-2 text-sm text-gray-700">
                  <span className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0" />
                  {m.title}
                  {m.targetDate && <span className="text-xs text-gray-400 ml-auto">{new Date(m.targetDate).toLocaleDateString("en-IN")}</span>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <Link href="/startup/metrics" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
          Submit Monthly Update
        </Link>
        <Link href="/startup/profile" className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">
          Edit Profile
        </Link>
      </div>
    </div>
  );
}
