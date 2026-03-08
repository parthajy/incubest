"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";

export default function MilestonesPage() {
  const { data: milestones, loading, refetch } = useApi<any[]>("/api/startup/milestones");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", targetDate: "" });

  async function addMilestone(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/startup/milestones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ title: "", description: "", targetDate: "" });
    setShowModal(false);
    setSaving(false);
    refetch();
  }

  async function toggleMilestone(id: string, isCompleted: boolean) {
    await fetch("/api/startup/milestones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isCompleted: !isCompleted }),
    });
    refetch();
  }

  const pending = (milestones || []).filter((m) => !m.isCompleted);
  const completed = (milestones || []).filter((m) => m.isCompleted);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Milestones</h1>
          <p className="mt-1 text-sm text-gray-500">{completed.length} of {(milestones || []).length} completed</p>
        </div>
        <Button onClick={() => setShowModal(true)}>Add Milestone</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>
      ) : (
        <>
          {pending.length > 0 && (
            <Card>
              <h3 className="font-semibold text-gray-900 mb-4">Pending</h3>
              <div className="space-y-3">
                {pending.map((m) => (
                  <div key={m.id} className="flex items-start gap-3 group">
                    <button
                      onClick={() => toggleMilestone(m.id, m.isCompleted)}
                      className="mt-0.5 w-5 h-5 rounded-full border-2 border-gray-300 hover:border-green-500 flex-shrink-0 transition-colors"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{m.title}</p>
                      {m.description && <p className="text-xs text-gray-500 mt-0.5">{m.description}</p>}
                    </div>
                    {m.targetDate && (
                      <span className="text-xs text-gray-400">{new Date(m.targetDate).toLocaleDateString("en-IN")}</span>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {completed.length > 0 && (
            <Card>
              <h3 className="font-semibold text-gray-900 mb-4">Completed</h3>
              <div className="space-y-3">
                {completed.map((m) => (
                  <div key={m.id} className="flex items-start gap-3">
                    <button
                      onClick={() => toggleMilestone(m.id, m.isCompleted)}
                      className="mt-0.5 w-5 h-5 rounded-full bg-green-500 border-2 border-green-500 flex items-center justify-center flex-shrink-0"
                    >
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    </button>
                    <div className="flex-1">
                      <p className="text-sm text-gray-400 line-through">{m.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {(!milestones || milestones.length === 0) && (
            <Card>
              <div className="text-center py-12 text-gray-400">
                <p>No milestones set yet.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => setShowModal(true)}>Add your first milestone</Button>
              </div>
            </Card>
          )}
        </>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Milestone">
        <form onSubmit={addMilestone} className="space-y-4">
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., Launch MVP" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <Input label="Target Date" type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
          <Button type="submit" loading={saving}>Add Milestone</Button>
        </form>
      </Modal>
    </div>
  );
}
