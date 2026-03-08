"use client";

import { useState } from "react";
import { useApi, formatCurrency } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";

const stages = [
  { value: "IDENTIFIED", label: "Identified" },
  { value: "REACHED_OUT", label: "Reached Out" },
  { value: "MEETING_SCHEDULED", label: "Meeting Scheduled" },
  { value: "MEETING_DONE", label: "Meeting Done" },
  { value: "TERM_SHEET", label: "Term Sheet" },
  { value: "DUE_DILIGENCE", label: "Due Diligence" },
  { value: "CLOSED", label: "Closed" },
  { value: "REJECTED", label: "Rejected" },
];

const stageBadgeColor: Record<string, "gray" | "blue" | "yellow" | "green" | "red" | "indigo"> = {
  IDENTIFIED: "gray",
  REACHED_OUT: "blue",
  MEETING_SCHEDULED: "yellow",
  MEETING_DONE: "yellow",
  TERM_SHEET: "indigo",
  DUE_DILIGENCE: "indigo",
  CLOSED: "green",
  REJECTED: "red",
};

export default function InvestorPipelinePage() {
  const { data: pipeline, loading, refetch } = useApi<any[]>("/api/startup/investor-pipeline");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    investorName: "", investorType: "", contactEmail: "", stage: "IDENTIFIED",
    amount: "", notes: "", lastContactAt: "", nextFollowUp: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/startup/investor-pipeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ investorName: "", investorType: "", contactEmail: "", stage: "IDENTIFIED", amount: "", notes: "", lastContactAt: "", nextFollowUp: "" });
    setShowModal(false);
    setSaving(false);
    refetch();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Investor Pipeline</h1>
          <p className="mt-1 text-sm text-gray-500">Track your investor conversations</p>
        </div>
        <Button onClick={() => setShowModal(true)}>Add Investor</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>
      ) : !pipeline || pipeline.length === 0 ? (
        <Card>
          <div className="text-center py-12 text-gray-400">
            <p>No investors in your pipeline yet.</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => setShowModal(true)}>Add your first investor</Button>
          </div>
        </Card>
      ) : (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                  <th className="px-6 py-3">Investor</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Stage</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                  <th className="px-6 py-3">Last Contact</th>
                  <th className="px-6 py-3">Follow Up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pipeline.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3">
                      <p className="font-medium text-gray-900">{p.investorName}</p>
                      {p.contactEmail && <p className="text-xs text-gray-400">{p.contactEmail}</p>}
                    </td>
                    <td className="px-6 py-3 text-gray-600">{p.investorType || "—"}</td>
                    <td className="px-6 py-3">
                      <Badge variant={stageBadgeColor[p.stage] || "gray"}>{p.stage.replace(/_/g, " ")}</Badge>
                    </td>
                    <td className="px-6 py-3 text-right">{p.amount ? formatCurrency(p.amount) : "—"}</td>
                    <td className="px-6 py-3 text-gray-500">{p.lastContactAt ? new Date(p.lastContactAt).toLocaleDateString("en-IN") : "—"}</td>
                    <td className="px-6 py-3 text-gray-500">{p.nextFollowUp ? new Date(p.nextFollowUp).toLocaleDateString("en-IN") : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Investor" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Investor Name" required value={form.investorName} onChange={(e) => setForm({ ...form, investorName: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Type" placeholder="Angel, VC, etc." value={form.investorType} onChange={(e) => setForm({ ...form, investorType: e.target.value })} />
            <Input label="Contact Email" type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Stage" options={stages} value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} />
            <Input label="Expected Amount (₹)" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Last Contact" type="date" value={form.lastContactAt} onChange={(e) => setForm({ ...form, lastContactAt: e.target.value })} />
            <Input label="Next Follow-up" type="date" value={form.nextFollowUp} onChange={(e) => setForm({ ...form, nextFollowUp: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <Button type="submit" loading={saving}>Add Investor</Button>
        </form>
      </Modal>
    </div>
  );
}
