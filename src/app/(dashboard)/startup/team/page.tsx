"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";

export default function TeamPage() {
  const { data, loading, refetch } = useApi<{ founders: any[]; members: any[] }>("/api/startup/team");
  const [showFounderModal, setShowFounderModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [founderForm, setFounderForm] = useState({ name: "", email: "", phone: "", role: "", linkedIn: "", bio: "" });
  const [memberForm, setMemberForm] = useState({ name: "", email: "", role: "", department: "", joinDate: "", salary: "", equity: "" });

  async function addFounder(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/startup/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "founder", ...founderForm }),
    });
    setFounderForm({ name: "", email: "", phone: "", role: "", linkedIn: "", bio: "" });
    setShowFounderModal(false);
    setSaving(false);
    refetch();
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/startup/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "member", ...memberForm }),
    });
    setMemberForm({ name: "", email: "", role: "", department: "", joinDate: "", salary: "", equity: "" });
    setShowMemberModal(false);
    setSaving(false);
    refetch();
  }

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Team</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your founders and team members</p>
      </div>

      {/* Founders */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Founders</h3>
          <Button size="sm" onClick={() => setShowFounderModal(true)}>Add Founder</Button>
        </div>
        {(!data?.founders || data.founders.length === 0) ? (
          <p className="text-sm text-gray-400">No founders added yet</p>
        ) : (
          <div className="space-y-3">
            {data.founders.map((f) => (
              <div key={f.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold">
                  {f.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{f.name}</p>
                  <p className="text-xs text-gray-500">{f.role} {f.email ? `· ${f.email}` : ""}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Team Members */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Team Members</h3>
          <Button size="sm" onClick={() => setShowMemberModal(true)}>Add Member</Button>
        </div>
        {(!data?.members || data.members.length === 0) ? (
          <p className="text-sm text-gray-400">No team members added yet</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-gray-500 uppercase">
                <th className="pb-2">Name</th>
                <th className="pb-2">Role</th>
                <th className="pb-2">Department</th>
                <th className="pb-2">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.members.map((m) => (
                <tr key={m.id}>
                  <td className="py-2 font-medium text-gray-900">{m.name}</td>
                  <td className="py-2 text-gray-600">{m.role || "—"}</td>
                  <td className="py-2 text-gray-600">{m.department || "—"}</td>
                  <td className="py-2 text-gray-500">{m.joinDate ? new Date(m.joinDate).toLocaleDateString("en-IN") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* Founder Modal */}
      <Modal isOpen={showFounderModal} onClose={() => setShowFounderModal(false)} title="Add Founder">
        <form onSubmit={addFounder} className="space-y-4">
          <Input label="Name" required value={founderForm.name} onChange={(e) => setFounderForm({ ...founderForm, name: e.target.value })} />
          <Input label="Email" type="email" value={founderForm.email} onChange={(e) => setFounderForm({ ...founderForm, email: e.target.value })} />
          <Input label="Phone" value={founderForm.phone} onChange={(e) => setFounderForm({ ...founderForm, phone: e.target.value })} />
          <Input label="Role" placeholder="CEO, CTO, etc." value={founderForm.role} onChange={(e) => setFounderForm({ ...founderForm, role: e.target.value })} />
          <Input label="LinkedIn URL" value={founderForm.linkedIn} onChange={(e) => setFounderForm({ ...founderForm, linkedIn: e.target.value })} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
            <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={founderForm.bio} onChange={(e) => setFounderForm({ ...founderForm, bio: e.target.value })} />
          </div>
          <Button type="submit" loading={saving}>Add Founder</Button>
        </form>
      </Modal>

      {/* Member Modal */}
      <Modal isOpen={showMemberModal} onClose={() => setShowMemberModal(false)} title="Add Team Member">
        <form onSubmit={addMember} className="space-y-4">
          <Input label="Name" required value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} />
          <Input label="Email" type="email" value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} />
          <Input label="Role" value={memberForm.role} onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })} />
          <Input label="Department" value={memberForm.department} onChange={(e) => setMemberForm({ ...memberForm, department: e.target.value })} />
          <Input label="Join Date" type="date" value={memberForm.joinDate} onChange={(e) => setMemberForm({ ...memberForm, joinDate: e.target.value })} />
          <Input label="Monthly Salary (₹)" type="number" value={memberForm.salary} onChange={(e) => setMemberForm({ ...memberForm, salary: e.target.value })} />
          <Input label="Equity (%)" type="number" step="0.01" value={memberForm.equity} onChange={(e) => setMemberForm({ ...memberForm, equity: e.target.value })} />
          <Button type="submit" loading={saving}>Add Member</Button>
        </form>
      </Modal>
    </div>
  );
}
