"use client";

import { useState, useEffect } from "react";
import { useApi, formatCurrency } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function MetricsPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const { data: updates, loading, refetch } = useApi<any[]>("/api/startup/monthly-update");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    revenue: "", newCustomers: "", churnedCustomers: "", totalCustomers: "",
    price: "", cashInBank: "", monthlyBurn: "", expenses: "",
    totalEmployees: "", newHires: "", departures: "",
    activeUsers: "", totalUsers: "",
    keyWins: "", keyChallenges: "", nextMonthGoals: "", helpNeeded: "",
  });

  // Pre-fill if update exists for selected month
  useEffect(() => {
    if (!updates) return;
    const existing = updates.find((u) => u.month === month && u.year === year);
    if (existing) {
      setForm({
        revenue: existing.revenue?.toString() || "",
        newCustomers: existing.newCustomers?.toString() || "",
        churnedCustomers: existing.churnedCustomers?.toString() || "",
        totalCustomers: existing.totalCustomers?.toString() || "",
        price: existing.price?.toString() || "",
        cashInBank: existing.cashInBank?.toString() || "",
        monthlyBurn: existing.monthlyBurn?.toString() || "",
        expenses: existing.expenses?.toString() || "",
        totalEmployees: existing.totalEmployees?.toString() || "",
        newHires: existing.newHires?.toString() || "",
        departures: existing.departures?.toString() || "",
        activeUsers: existing.activeUsers?.toString() || "",
        totalUsers: existing.totalUsers?.toString() || "",
        keyWins: existing.keyWins || "",
        keyChallenges: existing.keyChallenges || "",
        nextMonthGoals: existing.nextMonthGoals || "",
        helpNeeded: existing.helpNeeded || "",
      });
    } else {
      setForm({
        revenue: "", newCustomers: "", churnedCustomers: "", totalCustomers: "",
        price: "", cashInBank: "", monthlyBurn: "", expenses: "",
        totalEmployees: "", newHires: "", departures: "",
        activeUsers: "", totalUsers: "",
        keyWins: "", keyChallenges: "", nextMonthGoals: "", helpNeeded: "",
      });
    }
  }, [month, year, updates]);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const res = await fetch("/api/startup/monthly-update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ month, year, ...form }),
    });

    const data = await res.json();
    if (data.ok) {
      setMessage("Monthly update saved successfully!");
      refetch();
    } else {
      setMessage(data.error || "Failed to save");
    }
    setSaving(false);
  }

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Monthly Update</h1>
        <p className="mt-1 text-sm text-gray-500">Submit your metrics for the month</p>
      </div>

      {/* Month selector */}
      <div className="flex gap-3 items-center">
        <select className="text-sm border border-gray-300 rounded-lg px-3 py-2" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
        <select className="text-sm border border-gray-300 rounded-lg px-3 py-2" value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {[2024, 2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Revenue & Customers</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Input label="Revenue (₹)" type="number" value={form.revenue} onChange={(e) => update("revenue", e.target.value)} placeholder="0" />
            <Input label="New Customers" type="number" value={form.newCustomers} onChange={(e) => update("newCustomers", e.target.value)} placeholder="0" />
            <Input label="Churned Customers" type="number" value={form.churnedCustomers} onChange={(e) => update("churnedCustomers", e.target.value)} placeholder="0" />
            <Input label="Total Customers" type="number" value={form.totalCustomers} onChange={(e) => update("totalCustomers", e.target.value)} placeholder="0" />
            <Input label="Avg Price / Customer (₹)" type="number" value={form.price} onChange={(e) => update("price", e.target.value)} placeholder="0" />
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Financials</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <Input label="Cash in Bank (₹)" type="number" value={form.cashInBank} onChange={(e) => update("cashInBank", e.target.value)} placeholder="0" />
            <Input label="Monthly Burn (₹)" type="number" value={form.monthlyBurn} onChange={(e) => update("monthlyBurn", e.target.value)} placeholder="0" />
            <Input label="Total Expenses (₹)" type="number" value={form.expenses} onChange={(e) => update("expenses", e.target.value)} placeholder="0" />
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Team</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <Input label="Total Employees" type="number" value={form.totalEmployees} onChange={(e) => update("totalEmployees", e.target.value)} placeholder="0" />
            <Input label="New Hires" type="number" value={form.newHires} onChange={(e) => update("newHires", e.target.value)} placeholder="0" />
            <Input label="Departures" type="number" value={form.departures} onChange={(e) => update("departures", e.target.value)} placeholder="0" />
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Product</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Active Users" type="number" value={form.activeUsers} onChange={(e) => update("activeUsers", e.target.value)} placeholder="0" />
            <Input label="Total Users" type="number" value={form.totalUsers} onChange={(e) => update("totalUsers", e.target.value)} placeholder="0" />
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Narrative</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Key Wins</label>
              <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.keyWins} onChange={(e) => update("keyWins", e.target.value)} placeholder="What went well this month?" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Key Challenges</label>
              <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.keyChallenges} onChange={(e) => update("keyChallenges", e.target.value)} placeholder="What challenges did you face?" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Next Month Goals</label>
              <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.nextMonthGoals} onChange={(e) => update("nextMonthGoals", e.target.value)} placeholder="What do you plan to achieve next month?" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Help Needed</label>
              <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.helpNeeded} onChange={(e) => update("helpNeeded", e.target.value)} placeholder="How can the incubator help?" />
            </div>
          </div>
        </Card>

        {message && (
          <div className={`text-sm rounded-lg px-4 py-3 ${message.includes("success") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
            {message}
          </div>
        )}

        <Button type="submit" loading={saving} size="lg">
          Save Monthly Update
        </Button>
      </form>

      {/* History */}
      {updates && updates.length > 0 && (
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Update History</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                <th className="px-6 py-2">Period</th>
                <th className="px-6 py-2 text-right">Revenue</th>
                <th className="px-6 py-2 text-right">Customers</th>
                <th className="px-6 py-2 text-right">Employees</th>
                <th className="px-6 py-2 text-right">Cash</th>
                <th className="px-6 py-2 text-right">Burn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {updates.map((u: any) => (
                <tr key={u.id} className="cursor-pointer hover:bg-gray-50" onClick={() => { setMonth(u.month); setYear(u.year); }}>
                  <td className="px-6 py-2">{months[u.month - 1]} {u.year}</td>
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
    </div>
  );
}
