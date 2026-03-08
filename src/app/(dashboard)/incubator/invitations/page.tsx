"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

interface Invitation {
  id: string;
  email: string;
  accepted: boolean;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export default function InvitationsPage() {
  const { data: invitations, loading, refetch } = useApi<Invitation[]>("/api/incubator/invitations");
  const [email, setEmail] = useState("");
  const [bulkEmails, setBulkEmails] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [showBulk, setShowBulk] = useState(false);

  async function inviteSingle() {
    if (!email) return;
    setSending(true);
    setMessage("");

    const res = await fetch("/api/incubator/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    if (data.ok) {
      setMessage(`Invited ${email} successfully`);
      setEmail("");
      refetch();
    } else {
      setMessage(data.error || "Failed to invite");
    }
    setSending(false);
  }

  async function inviteBulk() {
    const emails = bulkEmails.split("\n").map((e) => e.trim()).filter(Boolean);
    if (emails.length === 0) return;
    setSending(true);
    setMessage("");

    const res = await fetch("/api/incubator/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emails }),
    });

    const data = await res.json();
    if (data.ok) {
      setMessage(`Invited ${data.data.invited} startups`);
      setBulkEmails("");
      refetch();
    } else {
      setMessage(data.error || "Failed to invite");
    }
    setSending(false);
  }

  async function uploadCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSending(true);
    setMessage("");

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/incubator/invitations", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (data.ok) {
      setMessage(`Invited ${data.data.invited} startups from CSV`);
      refetch();
    } else {
      setMessage(data.error || "Failed to process CSV");
    }
    setSending(false);
    e.target.value = "";
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Invite Startups</h1>
        <p className="mt-1 text-sm text-gray-500">Send invitations to startups to join your incubator</p>
      </div>

      {/* Invite form */}
      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Send Invitation</h3>

        {/* Single email */}
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              placeholder="founder@startup.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && inviteSingle()}
            />
          </div>
          <Button onClick={inviteSingle} loading={sending}>
            Invite
          </Button>
        </div>

        <div className="mt-4 flex gap-3">
          <Button variant="outline" size="sm" onClick={() => setShowBulk(!showBulk)}>
            {showBulk ? "Hide" : "Paste multiple emails"}
          </Button>
          <label className="cursor-pointer">
            <Button variant="outline" size="sm" onClick={() => document.getElementById("csv-upload")?.click()}>
              Upload CSV
            </Button>
            <input id="csv-upload" type="file" accept=".csv" className="hidden" onChange={uploadCSV} />
          </label>
        </div>

        {showBulk && (
          <div className="mt-4 space-y-3">
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              rows={5}
              placeholder="One email per line..."
              value={bulkEmails}
              onChange={(e) => setBulkEmails(e.target.value)}
            />
            <Button onClick={inviteBulk} loading={sending} size="sm">
              Send All Invitations
            </Button>
          </div>
        )}

        {message && (
          <div className={`mt-4 text-sm rounded-lg px-4 py-3 ${message.includes("Failed") || message.includes("error") ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
            {message}
          </div>
        )}
      </Card>

      {/* Invitation list */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">
            Sent Invitations {invitations && `(${invitations.length})`}
          </h3>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full" />
          </div>
        ) : !invitations || invitations.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400 text-sm">
            No invitations sent yet
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Sent</th>
                <th className="px-6 py-3">Expires</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invitations.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-6 py-3 text-gray-900">{inv.email}</td>
                  <td className="px-6 py-3">
                    <Badge variant={inv.accepted ? "green" : "yellow"}>
                      {inv.accepted ? "Accepted" : "Pending"}
                    </Badge>
                  </td>
                  <td className="px-6 py-3 text-gray-500">{new Date(inv.createdAt).toLocaleDateString("en-IN")}</td>
                  <td className="px-6 py-3 text-gray-500">{new Date(inv.expiresAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
