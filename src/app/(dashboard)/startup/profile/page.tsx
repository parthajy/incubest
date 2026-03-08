"use client";

import { useState, useEffect } from "react";
import { useApi } from "@/lib/hooks";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

const stages = [
  { value: "IDEA", label: "Idea" },
  { value: "MVP", label: "MVP" },
  { value: "EARLY_TRACTION", label: "Early Traction" },
  { value: "GROWTH", label: "Growth" },
  { value: "SCALING", label: "Scaling" },
];

const businessModels = [
  { value: "B2B", label: "B2B" },
  { value: "B2C", label: "B2C" },
  { value: "B2B2C", label: "B2B2C" },
  { value: "D2C", label: "D2C" },
  { value: "MARKETPLACE", label: "Marketplace" },
  { value: "SAAS", label: "SaaS" },
  { value: "HARDWARE", label: "Hardware" },
  { value: "OTHER", label: "Other" },
];

const incorporationTypes = [
  { value: "Pvt Ltd", label: "Private Limited" },
  { value: "LLP", label: "LLP" },
  { value: "Partnership", label: "Partnership" },
  { value: "Sole Proprietorship", label: "Sole Proprietorship" },
  { value: "Other", label: "Other" },
];

export default function ProfilePage() {
  const { data: profile, loading } = useApi<any>("/api/startup/profile");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    companyName: "", sector: "", stage: "", businessModel: "",
    foundedDate: "", website: "", city: "", state: "",
    problemStatement: "", solution: "", targetMarket: "", usp: "",
    incorporationType: "", incorporationDate: "",
    cinNumber: "", gstNumber: "", dpiitNumber: "", panNumber: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        companyName: profile.companyName || "",
        sector: profile.sector || "",
        stage: profile.stage || "",
        businessModel: profile.businessModel || "",
        foundedDate: profile.foundedDate ? profile.foundedDate.split("T")[0] : "",
        website: profile.website || "",
        city: profile.city || "",
        state: profile.state || "",
        problemStatement: profile.problemStatement || "",
        solution: profile.solution || "",
        targetMarket: profile.targetMarket || "",
        usp: profile.usp || "",
        incorporationType: profile.incorporationType || "",
        incorporationDate: profile.incorporationDate ? profile.incorporationDate.split("T")[0] : "",
        cinNumber: profile.cinNumber || "",
        gstNumber: profile.gstNumber || "",
        dpiitNumber: profile.dpiitNumber || "",
        panNumber: profile.panNumber || "",
      });
    }
  }, [profile]);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const res = await fetch("/api/startup/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (data.ok) {
      setMessage("Profile saved successfully!");
    } else {
      setMessage(data.error || "Failed to save");
    }
    setSaving(false);
  }

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" /></div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Company Profile</h1>
        <p className="mt-1 text-sm text-gray-500">Keep your profile updated for better readiness scores</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Basic Information</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Company Name" required value={form.companyName} onChange={(e) => update("companyName", e.target.value)} />
            <Input label="Sector" value={form.sector} onChange={(e) => update("sector", e.target.value)} placeholder="e.g., FinTech, EdTech, HealthTech" />
            <Select label="Stage" options={stages} value={form.stage} onChange={(e) => update("stage", e.target.value)} />
            <Select label="Business Model" options={businessModels} value={form.businessModel} onChange={(e) => update("businessModel", e.target.value)} />
            <Input label="Founded Date" type="date" value={form.foundedDate} onChange={(e) => update("foundedDate", e.target.value)} />
            <Input label="Website" value={form.website} onChange={(e) => update("website", e.target.value)} placeholder="https://" />
            <Input label="City" value={form.city} onChange={(e) => update("city", e.target.value)} />
            <Input label="State" value={form.state} onChange={(e) => update("state", e.target.value)} />
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Business Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Problem Statement</label>
              <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.problemStatement} onChange={(e) => update("problemStatement", e.target.value)} placeholder="What problem are you solving?" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Solution</label>
              <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.solution} onChange={(e) => update("solution", e.target.value)} placeholder="How are you solving it?" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Market</label>
              <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.targetMarket} onChange={(e) => update("targetMarket", e.target.value)} placeholder="Who are your customers?" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unique Selling Proposition</label>
              <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none" rows={3} value={form.usp} onChange={(e) => update("usp", e.target.value)} placeholder="What makes you different?" />
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Legal & Compliance</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Select label="Incorporation Type" options={incorporationTypes} value={form.incorporationType} onChange={(e) => update("incorporationType", e.target.value)} />
            <Input label="Incorporation Date" type="date" value={form.incorporationDate} onChange={(e) => update("incorporationDate", e.target.value)} />
            <Input label="CIN Number" value={form.cinNumber} onChange={(e) => update("cinNumber", e.target.value)} />
            <Input label="GST Number" value={form.gstNumber} onChange={(e) => update("gstNumber", e.target.value)} />
            <Input label="DPIIT Number" value={form.dpiitNumber} onChange={(e) => update("dpiitNumber", e.target.value)} />
            <Input label="PAN Number" value={form.panNumber} onChange={(e) => update("panNumber", e.target.value)} />
          </div>
        </Card>

        {message && (
          <div className={`text-sm rounded-lg px-4 py-3 ${message.includes("success") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
            {message}
          </div>
        )}

        <Button type="submit" loading={saving} size="lg">
          Save Profile
        </Button>
      </form>
    </div>
  );
}
