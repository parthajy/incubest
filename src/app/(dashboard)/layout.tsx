"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks";
import Sidebar from "@/components/dashboard/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto" />
          <p className="mt-3 text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const orgName =
    user.role === "INCUBATOR"
      ? user.incubator?.orgName || "Incubator"
      : user.startup?.companyName || "Startup";

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        role={user.role as "INCUBATOR" | "STARTUP"}
        userName={user.name}
        orgName={orgName}
        onLogout={logout}
      />
      <main className="ml-64 p-8">{children}</main>
    </div>
  );
}
