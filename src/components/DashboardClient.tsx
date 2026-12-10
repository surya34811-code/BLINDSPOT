"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  Cpu,
  FilePlus2,
  FolderSearch,
  PackageSearch,
  Radar,
  ShieldCheck,
  Sparkles,
  Activity,
} from "lucide-react";
import { Navbar, type NavbarUser } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";

interface DashboardPayload {
  user: NavbarUser;
  stats: {
    totalLostReports: number;
    totalFoundReports: number;
    potentialMatches: number;
    recoveredItems: number;
  };
  recentReports: Array<{
    id: string;
    kind: "LOST" | "FOUND";
    itemName: string;
    status: string;
    createdAt: string;
    category: { name: string };
    location: { name: string };
  }>;
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    readAt: string | null;
    createdAt: string;
  }>;
  recentActivity: Array<{
    id: string;
    action: string;
    targetEntityType: string;
    createdAt: string;
  }>;
  aiStatus: {
    visionAnalysis: string;
    textAnalysis: string;
    embeddings: string;
    deterministicSignals: string;
    notice: string;
  };
}

export function DashboardClient({ initialUser }: { initialUser: NavbarUser }) {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    try {
      const res = await fetch("/api/dashboard");
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Failed to load dashboard");
      } else {
        setData(json);
      }
    } catch {
      setError("Network error loading dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function markAllNotificationsRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    await loadDashboard();
  }

  const isPrivileged = initialUser.roles.some(
    (r) => r === "ADMIN" || r === "SECURITY_STAFF"
  );

  return (
    <div className="min-h-screen bg-transparent text-[#789575]">
      <Navbar user={initialUser} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <section className="glass-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="font-mono text-xs font-bold tracking-wider text-[#789575]/80 uppercase">
                Campus Member Workspace
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#789575] sm:text-3xl">
                Welcome back, {initialUser.fullName}
              </h1>
              <p className="mt-1.5 text-sm text-[#789575]/85">
                Signed in as{" "}
                <span className="font-bold text-[#789575]">{initialUser.email}</span> • Role:{" "}
                <span className="font-bold text-[#789575]">
                  {initialUser.roles.join(", ").replaceAll("_", " ")}
                </span>
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-3">
              <Link
                href="/report/lost"
                className="inline-flex items-center gap-2 rounded-xl bg-[#789575] px-4 py-2.5 text-xs font-bold text-[#E5E8CE] transition hover:opacity-90 sm:text-sm"
              >
                <FilePlus2 className="h-4 w-4" />
                Report Lost Item
              </Link>
              <Link
                href="/report/found"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#789575] bg-[#E5E8CE]/85 px-4 py-2.5 text-xs font-bold text-[#789575] transition hover:bg-[#789575]/10 sm:text-sm"
              >
                <PackageSearch className="h-4 w-4" />
                Report Found Item
              </Link>
              <Link
                href="/dashboard/reports"
                className="inline-flex items-center gap-2 rounded-xl border border-[#789575]/50 bg-[#E5E8CE]/85 px-4 py-2.5 text-xs font-semibold text-[#789575] transition hover:bg-[#789575]/10 sm:text-sm"
              >
                <FolderSearch className="h-4 w-4" />
                View My Reports
              </Link>
              <Link
                href="/dashboard/reports?view=matches"
                className="inline-flex items-center gap-2 rounded-xl border border-[#789575]/50 bg-[#E5E8CE]/85 px-4 py-2.5 text-xs font-semibold text-[#789575] transition hover:bg-[#789575]/10 sm:text-sm"
              >
                <Radar className="h-4 w-4" />
                Explore Potential Matches
              </Link>
              {isPrivileged && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#789575] bg-[#789575]/15 px-4 py-2.5 text-xs font-bold text-[#789575] transition hover:bg-[#789575] hover:text-[#E5E8CE] sm:text-sm"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin &amp; Staff Console
                </Link>
              )}
            </div>
          </div>

          {data?.aiStatus && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-dashed border-[#789575]/55 bg-[#789575]/10 px-4 py-3 text-xs text-[#789575]">
              <Cpu className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <span className="font-bold">AI Foundation Status:</span>{" "}
                {data.aiStatus.notice} Deterministic proximity scoring and manual report
                management are active.
              </div>
            </div>
          )}
        </section>

        {error && (
          <div className="mt-6 rounded-xl border border-[#789575] bg-[#789575] p-4 text-sm font-medium text-[#E5E8CE]">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-semibold text-[#789575]/80">Total Lost Reports</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#789575]">
              {loading ? "—" : (data?.stats.totalLostReports ?? 0)}
            </p>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-semibold text-[#789575]/80">Total Found Reports</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#789575]">
              {loading ? "—" : (data?.stats.totalFoundReports ?? 0)}
            </p>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-semibold text-[#789575]/80">Potential Matches</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#789575]">
              {loading ? "—" : (data?.stats.potentialMatches ?? 0)}
            </p>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-semibold text-[#789575]/80">Recovered Items</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#789575]">
              {loading ? "—" : (data?.stats.recoveredItems ?? 0)}
            </p>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Recent Reports */}
          <section className="glass-card rounded-2xl p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#789575]">
                <Sparkles className="h-4 w-4" />
                Recent Reports
              </h2>
              <Link
                href="/dashboard/reports"
                className="text-xs font-bold text-[#789575] hover:underline"
              >
                Manage All →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {loading && <p className="text-sm text-[#789575]/75">Loading reports...</p>}
              {!loading && (data?.recentReports.length ?? 0) === 0 && (
                <p className="rounded-xl border border-[#789575]/30 bg-[#E5E8CE]/80 p-4 text-sm text-[#789575]/80">
                  No reports submitted yet. Use &ldquo;Report Lost Item&rdquo; or
                  &ldquo;Report Found Item&rdquo; above to get started.
                </p>
              )}
              {data?.recentReports.map((rep) => (
                <Link
                  key={rep.id}
                  href={`/dashboard/reports/${rep.id}`}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-[#789575]/35 bg-[#E5E8CE]/80 p-4 transition hover:border-[#789575] sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          rep.kind === "LOST"
                            ? "bg-[#789575] text-[#E5E8CE]"
                            : "border border-[#789575] bg-[#E5E8CE] text-[#789575]"
                        }`}
                      >
                        {rep.kind}
                      </span>
                      <p className="text-sm font-bold text-[#789575]">{rep.itemName}</p>
                    </div>
                    <p className="mt-1 text-xs text-[#789575]/80">
                      {rep.category.name} • {rep.location.name}
                    </p>
                  </div>
                  <StatusBadge status={rep.status} />
                </Link>
              ))}
            </div>
          </section>

          {/* Notifications & Recent Activity */}
          <div className="space-y-6 lg:col-span-5">
            <section className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#789575]">
                  <Bell className="h-4 w-4" />
                  Notifications
                </h2>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-xs font-semibold text-[#789575]/85 hover:underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {!loading && (data?.notifications.length ?? 0) === 0 && (
                  <p className="text-xs text-[#789575]/75">No notifications yet.</p>
                )}
                {data?.notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3.5 text-xs ${
                      n.readAt
                        ? "border-[#789575]/25 bg-[#E5E8CE]/60 text-[#789575]/75"
                        : "border-[#789575] bg-[#789575]/10 text-[#789575]"
                    }`}
                  >
                    <p className="font-bold text-[#789575]">{n.title}</p>
                    <p className="mt-1 leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-card rounded-2xl p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#789575]">
                <Activity className="h-4 w-4" />
                Recent Activity
              </h2>
              <div className="mt-4 space-y-2.5">
                {!loading && (data?.recentActivity.length ?? 0) === 0 && (
                  <p className="text-xs text-[#789575]/75">No recorded activity yet.</p>
                )}
                {data?.recentActivity.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between rounded-lg border border-[#789575]/30 bg-[#E5E8CE]/75 px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 font-semibold text-[#789575]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {act.action.replaceAll("_", " ")}
                    </span>
                    <span className="font-mono text-[11px] text-[#789575]/75">
                      {new Date(act.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
