"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApi, formatCurrency } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import Badge, { ReadinessBadge } from "@/components/ui/Badge";
import Link from "next/link";

function StartupDetail({ id }: { id: string }) {
  const { data: startup, loading } = useApi<any>(`/api/incubator/startups?id=${id}`);

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>;
  }

  if (!startup) {
    return <div className="text-center text-gray-400 py-20">Startup not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/incubator/startups" className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{startup.companyName}</h1>
          <p className="text-sm text-gray-500">{startup.user?.name} &middot; {startup.user?.email}</p>
        </div>
        <div className="ml-auto">
          <ReadinessBadge level={startup.readiness.level} score={startup.readiness.score} />
        </div>
      </div>

      {/* Readiness breakdown */}
      <Card>
        <h3 className="font-semibold text-gray-900 mb-3">Readiness Breakdown</h3>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div><p className="text-xs text-gray-500">Data Completeness</p><p className="text-lg font-bold">{startup.readiness.breakdown.dataCompleteness}/30</p></div>
          <div><p className="text-xs text-gray-500">Metrics Health</p><p className="text-lg font-bold">{startup.readiness.breakdown.metricsHealth}/40</p></div>
          <div><p className="text-xs text-gray-500">Engagement</p><p className="text-lg font-bold">{startup.readiness.breakdown.engagement}/30</p></div>
        </div>
        {startup.readiness.tips.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-xs font-medium text-amber-800 mb-1">Improvement Tips:</p>
            <ul className="text-xs text-amber-700 space-y-1">
              {startup.readiness.tips.map((tip: string, i: number) => <li key={i}>- {tip}</li>)}
            </ul>
          </div>
        )}
      </Card>

      {/* Profile */}
      <Card>
        <h3 className="font-semibold text-gray-900 mb-3">Company Profile</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><p className="text-gray-500">Sector</p><p className="font-medium">{startup.sector || "—"}</p></div>
          <div><p className="text-gray-500">Stage</p><p className="font-medium">{startup.stage?.replace("_", " ") || "—"}</p></div>
          <div><p className="text-gray-500">Business Model</p><p className="font-medium">{startup.businessModel || "—"}</p></div>
          <div><p className="text-gray-500">City</p><p className="font-medium">{startup.city || "—"}</p></div>
          <div><p className="text-gray-500">Problem</p><p className="font-medium">{startup.problemStatement || "—"}</p></div>
          <div><p className="text-gray-500">Solution</p><p className="font-medium">{startup.solution || "—"}</p></div>
          <div><p className="text-gray-500">Target Market</p><p className="font-medium">{startup.targetMarket || "—"}</p></div>
          <div><p className="text-gray-500">USP</p><p className="font-medium">{startup.usp || "—"}</p></div>
        </div>
      </Card>

      {/* Founders */}
      {startup.founders?.length > 0 && (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-3">Founders</h3>
          <div className="space-y-2">
            {startup.founders.map((f: any) => (
              <div key={f.id} className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium">{f.name?.charAt(0)}</div>
                <div>
                  <p className="font-medium">{f.name}</p>
                  <p className="text-gray-400 text-xs">{f.role} {f.email ? `· ${f.email}` : ""}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Monthly Updates */}
      {startup.monthlyUpdates?.length > 0 && (
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Monthly Updates ({startup.monthlyUpdates.length})</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                <th className="px-6 py-2">Period</th>
                <th className="px-6 py-2 text-right">Revenue</th>
                <th className="px-6 py-2 text-right">Customers</th>
                <th className="px-6 py-2 text-right">Employees</th>
                <th className="px-6 py-2 text-right">Cash in Bank</th>
                <th className="px-6 py-2 text-right">Burn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {startup.monthlyUpdates.map((u: any) => (
                <tr key={u.id}>
                  <td className="px-6 py-2">{u.month}/{u.year}</td>
                  <td className="px-6 py-2 text-right">{formatCurrency(u.revenue || 0)}</td>
                  <td className="px-6 py-2 text-right">{u.totalCustomers || 0}</td>
                  <td className="px-6 py-2 text-right">{u.totalEmployees || 0}</td>
                  <td className="px-6 py-2 text-right">{formatCurrency(u.cashInBank || 0)}</td>
                  <td className="px-6 py-2 text-right">{formatCurrency(u.monthlyBurn || 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Funding */}
      {startup.fundingRounds?.length > 0 && (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-3">Funding Rounds</h3>
          <div className="space-y-2">
            {startup.fundingRounds.map((f: any) => (
              <div key={f.id} className="flex items-center justify-between text-sm border-b border-gray-50 pb-2">
                <div>
                  <Badge variant="indigo">{f.type.replace("_", " ")}</Badge>
                  <span className="ml-2 text-gray-500">{f.investors || ""}</span>
                </div>
                <span className="font-medium">{formatCurrency(f.amount)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Milestones */}
      {startup.milestones?.length > 0 && (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-3">Milestones</h3>
          <div className="space-y-2">
            {startup.milestones.map((m: any) => (
              <div key={m.id} className="flex items-center gap-3 text-sm">
                <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${m.isCompleted ? "bg-green-500 border-green-500 text-white" : "border-gray-300"}`}>
                  {m.isCompleted && <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                </span>
                <span className={m.isCompleted ? "line-through text-gray-400" : "text-gray-700"}>{m.title}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function StartupsContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  if (id) {
    return <StartupDetail id={id} />;
  }

  return <StartupList />;
}

function StartupList() {
  const { data: startups, loading } = useApi<any[]>("/api/incubator/startups");
  const [sectorFilter, setSectorFilter] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [readinessFilter, setReadinessFilter] = useState("");

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>;
  }

  const filtered = (startups || []).filter((s) => {
    if (sectorFilter && s.sector !== sectorFilter) return false;
    if (stageFilter && s.stage !== stageFilter) return false;
    if (readinessFilter && s.readiness?.level !== readinessFilter) return false;
    return true;
  });

  const sectors = [...new Set((startups || []).map((s) => s.sector).filter(Boolean))];
  const stages = [...new Set((startups || []).map((s) => s.stage))];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Startups</h1>
        <p className="mt-1 text-sm text-gray-500">All startups in your incubator</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <select className="text-sm border border-gray-300 rounded-lg px-3 py-2" value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)}>
          <option value="">All Sectors</option>
          {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="text-sm border border-gray-300 rounded-lg px-3 py-2" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
          <option value="">All Stages</option>
          {stages.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <select className="text-sm border border-gray-300 rounded-lg px-3 py-2" value={readinessFilter} onChange={(e) => setReadinessFilter(e.target.value)}>
          <option value="">All Readiness</option>
          <option value="green">Investor Ready</option>
          <option value="yellow">Needs Improvement</option>
          <option value="red">Early Stage</option>
        </select>
      </div>

      {/* List */}
      <div className="grid gap-4">
        {filtered.map((s) => (
          <Link key={s.id} href={`/incubator/startups?id=${s.id}`}>
            <Card className="hover:border-indigo-200 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{s.companyName}</h3>
                  <p className="text-sm text-gray-500">{s.user?.name} &middot; {s.sector || "No sector"} &middot; {s.stage?.replace("_", " ")}</p>
                </div>
                <ReadinessBadge level={s.readiness?.level || "red"} score={s.readiness?.score || 0} />
              </div>
            </Card>
          </Link>
        ))}
        {filtered.length === 0 && (
          <div className="text-center text-gray-400 py-12">No startups match your filters</div>
        )}
      </div>
    </div>
  );
}

export default function StartupsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>}>
      <StartupsContent />
    </Suspense>
  );
}
