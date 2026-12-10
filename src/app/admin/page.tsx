import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser, isStaffOrAdmin } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (!isStaffOrAdmin(user)) {
    return (
      <div className="min-h-screen bg-transparent text-[#789575]">
        <Navbar user={user} />
        <main className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="glass-card rounded-2xl p-8">
            <ShieldAlert className="mx-auto h-10 w-10 text-[#789575]" />
            <h1 className="mt-4 font-display text-2xl font-bold text-[#789575]">
              Access Restricted
            </h1>
            <p className="mt-2 text-sm text-[#789575]/85">
              Administrator or approved Lost &amp; Found/Security Staff privileges are
              required to view this console.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-block rounded-xl bg-[#789575] px-5 py-2.5 text-sm font-bold text-[#E5E8CE] hover:opacity-90"
            >
              Return to Dashboard
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return <AdminDashboardClient user={user} />;
}
