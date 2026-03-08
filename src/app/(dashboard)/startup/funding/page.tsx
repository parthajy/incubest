"use client";

import { useState } from "react";
import { useApi, formatCurrency } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";

const fundingTypes = [
  { value: "PRE_SEED", label: "Pre-Seed" },
  { value: "SEED", label: "Seed" },
  { value: "SERIES_A", label: "Series A" },
  { value: "SERIES_B", label: "Series B" },
  { value: "ANGEL", label: "Angel" },
  { value: "GRANT", label: "Grant" },
  { value: "DEBT", label: "Debt" },
  { value: "BOOTSTRAPPED", label: "Bootstrapped" },
];

export default function FundingPage() {
  const { data: rounds, loading, refetch } = useApi<any[]>("/api/startup/funding");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ type: "", amount: "", currency: "INR", date: "", investors: "", notes: "" });

  async function addRound(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/startup/funding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ type: "", amount: "", currency: "INR", date: "", investors: "", notes: "" });
    setShowModal(false);
    setSaving(false);
    refetch();
  }

  const totalFunding = (rounds || []).reduce((s, r) => s + r.amount, 0);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Funding</h1>
          <p className="mt-1 text-sm text-gray-500">Total raised: {formatCurrency(totalFunding)}</p>
        </div>
        <Button onClick={() => setShowModal(true)}>Add Round</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>
      ) : !rounds || rounds.length === 0 ? (
        <Card>
          <div className="text-center py-12 text-gray-400">
            <p>No funding rounds recorded yet.</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => setShowModal(true)}>Add your first round</Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4">
          {rounds.map((r) => (
            <Card key={r.id}>
              <div className="flex items-center justify-between">
                <div>
                  <Badge variant="indigo">{r.type.replace("_", " ")}</Badge>
                  <p className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(r.amount)}</p>
                  {r.investors && <p className="text-sm text-gray-500 mt-1">{r.investors}</p>}
                  {r.notes && <p className="text-sm text-gray-400 mt-1">{r.notes}</p>}
                </div>
                {r.date && (
                  <p className="text-sm text-gray-400">{new Date(r.date).toLocaleDateString("en-IN")}</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Funding Round">
        <form onSubmit={addRound} className="space-y-4">
          <Select label="Type" required options={fundingTypes} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
          <Input label="Amount (₹)" type="number" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <Input label="Investors" placeholder="Comma-separated names" value={form.investors} onChange={(e) => setForm({ ...form, investors: e.target.value })} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <Button type="submit" loading={saving}>Add Round</Button>
        </form>
      </Modal>
    </div>
  );
}
