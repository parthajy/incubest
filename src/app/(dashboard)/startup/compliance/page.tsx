"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";

const defaultItems = [
  { title: "GST Filing", category: "Tax" },
  { title: "ROC Annual Return", category: "Legal" },
  { title: "Income Tax Return", category: "Tax" },
  { title: "TDS Filing", category: "Tax" },
  { title: "DPIIT Recognition", category: "Regulatory" },
  { title: "Startup India Registration", category: "Regulatory" },
  { title: "PF/ESI Compliance", category: "Legal" },
];

export default function CompliancePage() {
  const { data: items, loading, refetch } = useApi<any[]>("/api/startup/compliance");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", category: "", dueDate: "", notes: "" });

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/startup/compliance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ title: "", category: "", dueDate: "", notes: "" });
    setShowModal(false);
    setSaving(false);
    refetch();
  }

  async function toggleItem(item: any) {
    await fetch("/api/startup/compliance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, isCompleted: !item.isCompleted, title: item.title, category: item.category }),
    });
    refetch();
  }

  async function setupDefaults() {
    setSaving(true);
    for (const item of defaultItems) {
      await fetch("/api/startup/compliance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
    }
    setSaving(false);
    refetch();
  }

  // Group by category
  const grouped: Record<string, any[]> = {};
  (items || []).forEach((item) => {
    const cat = item.category || "Other";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  });

  const completedCount = (items || []).filter((i) => i.isCompleted).length;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Compliance</h1>
          <p className="mt-1 text-sm text-gray-500">{completedCount} of {(items || []).length} items completed</p>
        </div>
        <Button onClick={() => setShowModal(true)}>Add Item</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>
      ) : !items || items.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">No compliance items tracked yet.</p>
            <Button onClick={setupDefaults} loading={saving}>
              Setup Indian Startup Defaults
            </Button>
            <p className="text-xs text-gray-400 mt-2">Adds GST, ROC, ITR, TDS, DPIIT, and more</p>
          </div>
        </Card>
      ) : (
        Object.entries(grouped).map(([category, categoryItems]) => (
          <Card key={category}>
            <h3 className="font-semibold text-gray-900 mb-4">{category}</h3>
            <div className="space-y-3">
              {categoryItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <button
                    onClick={() => toggleItem(item)}
                    className={`w-5 h-5 rounded flex-shrink-0 border-2 flex items-center justify-center transition-colors ${
                      item.isCompleted ? "bg-green-500 border-green-500" : "border-gray-300 hover:border-green-500"
                    }`}
                  >
                    {item.isCompleted && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </button>
                  <span className={`text-sm flex-1 ${item.isCompleted ? "text-gray-400 line-through" : "text-gray-700"}`}>{item.title}</span>
                  {item.dueDate && (
                    <Badge variant={new Date(item.dueDate) < new Date() && !item.isCompleted ? "red" : "gray"} size="sm">
                      {new Date(item.dueDate).toLocaleDateString("en-IN")}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </Card>
        ))
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Compliance Item">
        <form onSubmit={addItem} className="space-y-4">
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., GST Filing Q4" />
          <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Tax, Legal, Regulatory" />
          <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <Button type="submit" loading={saving}>Add Item</Button>
        </form>
      </Modal>
    </div>
  );
}
