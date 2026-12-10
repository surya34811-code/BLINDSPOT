"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  FileSearch,
  Radar,
  Scale,
  Cpu,
  ScrollText,
  Check,
  X,
  ArrowLeft,
} from "lucide-react";
import { Navbar, type NavbarUser } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";

interface AdminOverviewData {
  isAdmin: boolean;
  counts: {
    lostCount: number;
    foundCount: number;
    matchCount: number;
    claimCount: number;
    pendingApprovals: number;
  };
  users: Array<{
    id: string;
    email: string;
    fullName: string;
    accountStatus: string;
    userRoles: Array<{
      id: string;
      approvalStatus: string;
      role: { name: string };
    }>;
  }>;
  pendingRoleRequests: Array<{
    id: string;
    requestedReason: string | null;
    user: { id: string; email: string; fullName: string };
    role: { name: string };
  }>;
  recentLost: Array<{
    id: string;
    itemName: string;
    status: string;
    category: { name: string };
    location: { name: string };
  }>;
  recentFound: Array<{
    id: string;
    itemName: string;
    status: string;
    physicalStorageInfo: string;
    category: { name: string };
    location: { name: string };
  }>;
  matches: Array<{
    id: string;
    compositeScore: number;
    status: string;
    lostReport: { itemName: string };
    foundReport: { itemName: string };
  }>;
  claims: Array<{
    id: string;
    status: string;
    foundReport: { itemName: string };
    claimant: { fullName: string; email: string };
  }>;
  agentExecutions: Array<{
    id: string;
    agentName: string;
    status: string;
    targetEntityType: string;
    errorMessage: string | null;
    latencyMs: number | null;
    startedAt: string;
  }>;
  agentRegistry: Array<{
    name: string;
    role: string;
    implementedNow: string;
  }>;
  auditLogs: Array<{
    id: string;
    action: string;
    actorRole: string | null;
    targetEntityType: string;
    targetEntityId: string;
    createdAt: string;
    actor: { fullName: string; email: string } | null;
  }>;
  aiStatus: {
    notice: string;
  };
}

type AdminTab =
  | "OVERVIEW"
  | "USERS"
  | "REPORTS"
  | "MATCHES"
  | "CLAIMS"
  | "AGENTS"
  | "AUDIT";

export function AdminDashboardClient({ user }: { user: NavbarUser }) {
  const [tab, setTab] = useState<AdminTab>("OVERVIEW");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Unable to load admin console.");
      } else {
        setData(json);
      }
    } catch {
      setError("Network error loading admin console.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function decideRole(userRoleId: string, decision: "APPROVED" | "REJECTED") {
    const res = await fetch("/api/admin/roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userRoleId, decision }),
    });
    if (res.ok) {
      await loadOverview();
    }
  }

  const tabs: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "OVERVIEW", label: "Overview", icon: ShieldCheck },
    { id: "USERS", label: "User Management", icon: Users },
    { id: "REPORTS", label: "Report Management", icon: FileSearch },
    { id: "MATCHES", label: "Match Monitoring", icon: Radar },
    { id: "CLAIMS", label: "Claims Management", icon: Scale },
    { id: "AGENTS", label: "Agent Monitoring", icon: Cpu },
    { id: "AUDIT", label: "Activity Logs", icon: ScrollText },
  ];

  return (
    <div className="min-h-screen bg-transparent text-[#789575]">
      <Navbar user={user} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#789575] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to User Dashboard
            </Link>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#789575] sm:text-3xl">
              Administration &amp; Security Operations
            </h1>
            <p className="mt-1 text-xs text-[#789575]/80">
              Role-gated institutional oversight • Active role:{" "}
              <span className="font-bold text-[#789575]">{user.roles.join(", ")}</span>
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-[#789575]/25 pb-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? "bg-[#789575] text-[#E5E8CE]"
                    : "text-[#789575] hover:bg-[#789575]/15"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {loading && <p className="mt-8 text-sm text-[#789575]/75">Loading admin console...</p>}
        {error && (
          <div className="mt-6 rounded-xl border border-[#789575] bg-[#789575] p-4 text-sm font-medium text-[#E5E8CE]">
            {error}
          </div>
        )}

        {data && !loading && (
          <div className="mt-6 space-y-6">
            {tab === "OVERVIEW" && (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs font-semibold text-[#789575]/80">Lost Reports</p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#789575]">
                      {data.counts.lostCount}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs font-semibold text-[#789575]/80">Found Reports</p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#789575]">
                      {data.counts.foundCount}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs font-semibold text-[#789575]/80">Potential Matches</p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#789575]">
                      {data.counts.matchCount}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs font-semibold text-[#789575]/80">Claims</p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#789575]">
                      {data.counts.claimCount}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs font-semibold text-[#789575]/80">
                      Pending Role Approvals
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#789575]">
                      {data.counts.pendingApprovals}
                    </p>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <h2 className="font-display text-lg font-bold text-[#789575]">
                    Foundation Status Notice
                  </h2>
                  <p className="mt-2 text-sm text-[#789575]">{data.aiStatus.notice}</p>
                  <p className="mt-2 text-xs text-[#789575]/80">
                    Implemented now: RBAC enforcement, staff role approvals, report intake &amp;
                    storage privacy, agent telemetry, and audit logs. Upcoming Phase 2:
                    autonomous AI matching, verification question generation, and claim handover
                    workflows.
                  </p>
                </div>
              </>
            )}

            {tab === "USERS" && (
              <div className="space-y-6">
                {!data.isAdmin ? (
                  <div className="glass-card rounded-2xl p-6 text-sm font-medium text-[#789575]">
                    User management and staff role approvals require the Administrator role.
                  </div>
                ) : (
                  <>
                    <div className="glass-card rounded-2xl p-6">
                      <h2 className="font-display text-lg font-bold text-[#789575]">
                        Pending Privileged Role Approvals ({data.pendingRoleRequests.length})
                      </h2>
                      <div className="mt-4 space-y-3">
                        {data.pendingRoleRequests.length === 0 && (
                          <p className="text-xs text-[#789575]/75">
                            No pending role requests.
                          </p>
                        )}
                        {data.pendingRoleRequests.map((req) => (
                          <div
                            key={req.id}
                            className="flex flex-col justify-between gap-3 rounded-xl border border-dashed border-[#789575] bg-[#789575]/10 p-4 sm:flex-row sm:items-center"
                          >
                            <div>
                              <p className="text-sm font-bold text-[#789575]">
                                {req.user.fullName}{" "}
                                <span className="text-xs font-medium text-[#789575]/80">
                                  ({req.user.email})
                                </span>
                              </p>
                              <p className="mt-1 text-xs font-semibold text-[#789575]">
                                Requested Role: {req.role.name}
                              </p>
                              {req.requestedReason && (
                                <p className="mt-1 text-xs text-[#789575]/80">
                                  Reason: {req.requestedReason}
                                </p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => decideRole(req.id, "APPROVED")}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#789575] px-3 py-1.5 text-xs font-bold text-[#E5E8CE] hover:opacity-90"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => decideRole(req.id, "REJECTED")}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#789575] bg-[#E5E8CE] px-3 py-1.5 text-xs font-bold text-[#789575] hover:bg-[#789575]/10"
                              >
                                <X className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl p-6">
                      <h2 className="font-display text-lg font-bold text-[#789575]">
                        Registered Campus Accounts
                      </h2>
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-[#789575]/30 text-[#789575]/80">
                            <tr>
                              <th className="py-2 pr-4">Name</th>
                              <th className="py-2 pr-4">Email</th>
                              <th className="py-2 pr-4">Roles</th>
                              <th className="py-2">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#789575]/20">
                            {data.users.map((u) => (
                              <tr key={u.id}>
                                <td className="py-2.5 pr-4 font-bold text-[#789575]">
                                  {u.fullName}
                                </td>
                                <td className="py-2.5 pr-4 text-[#789575]/90">{u.email}</td>
                                <td className="py-2.5 pr-4 font-medium text-[#789575]">
                                  {u.userRoles
                                    .map((r) => `${r.role.name} (${r.approvalStatus})`)
                                    .join(", ")}
                                </td>
                                <td className="py-2.5 text-[#789575]/85">{u.accountStatus}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {tab === "REPORTS" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="font-display text-lg font-bold text-[#789575]">
                    Lost Reports ({data.recentLost.length})
                  </h2>
                  <div className="mt-4 space-y-3">
                    {data.recentLost.map((r) => (
                      <Link
                        key={r.id}
                        href={`/dashboard/reports/${r.id}`}
                        className="flex items-center justify-between rounded-xl border border-[#789575]/35 bg-[#E5E8CE]/80 p-3.5 text-xs hover:border-[#789575]"
                      >
                        <div>
                          <p className="font-bold text-[#789575]">{r.itemName}</p>
                          <p className="mt-0.5 text-[#789575]/80">
                            {r.category.name} • {r.location.name}
                          </p>
                        </div>
                        <StatusBadge status={r.status} />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <h2 className="font-display text-lg font-bold text-[#789575]">
                    Found Reports &amp; Custody ({data.recentFound.length})
                  </h2>
                  <div className="mt-4 space-y-3">
                    {data.recentFound.map((r) => (
                      <Link
                        key={r.id}
                        href={`/dashboard/reports/${r.id}`}
                        className="flex items-center justify-between rounded-xl border border-[#789575]/35 bg-[#E5E8CE]/80 p-3.5 text-xs hover:border-[#789575]"
                      >
                        <div>
                          <p className="font-bold text-[#789575]">{r.itemName}</p>
                          <p className="mt-0.5 font-medium text-[#789575]/85">
                            Storage: {r.physicalStorageInfo}
                          </p>
                        </div>
                        <StatusBadge status={r.status} />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "MATCHES" && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-[#789575]">
                  Match Monitoring
                </h2>
                <p className="mt-2 text-xs text-[#789575]/85">
                  Phase 1 Foundation: AI match scoring providers are unconfigured; no synthetic
                  matches are generated.
                </p>
                <div className="mt-4 text-xs font-semibold text-[#789575]">
                  Active persisted match candidates: {data.matches.length}
                </div>
              </div>
            )}

            {tab === "CLAIMS" && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-[#789575]">
                  Claims Management
                </h2>
                <p className="mt-2 text-xs text-[#789575]/85">
                  Phase 1 Foundation: Database schema and RBAC gates for Claims,
                  VerificationQuestions, and HandoverRecords are provisioned. Interactive
                  claim adjudication workflow is scheduled for Phase 2.
                </p>
                <div className="mt-4 text-xs font-semibold text-[#789575]">
                  Claims in database: {data.claims.length}
                </div>
              </div>
            )}

            {tab === "AGENTS" && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="font-display text-lg font-bold text-[#789575]">
                    Multi-Agent Registry (7 Specialized Boundaries)
                  </h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {data.agentRegistry.map((a) => (
                      <div
                        key={a.name}
                        className="rounded-xl border border-[#789575]/35 bg-[#E5E8CE]/80 p-4 text-xs"
                      >
                        <p className="font-display text-sm font-bold text-[#789575]">
                          {a.name}
                        </p>
                        <p className="mt-1 text-[#789575]/85">{a.role}</p>
                        <p className="mt-2 font-mono text-[11px] font-semibold text-[#789575]">
                          {a.implementedNow}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <h2 className="font-display text-lg font-bold text-[#789575]">
                    Recent Agent Executions
                  </h2>
                  <div className="mt-4 space-y-2.5 text-xs">
                    {data.agentExecutions.map((exec) => (
                      <div
                        key={exec.id}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-[#789575]/35 bg-[#E5E8CE]/80 p-3 sm:flex-row sm:items-center"
                      >
                        <div>
                          <span className="font-bold text-[#789575]">{exec.agentName}</span>{" "}
                          <span className="text-[#789575]/80">
                            ({exec.targetEntityType})
                          </span>
                          {exec.errorMessage && (
                            <p className="mt-1 text-[11px] text-[#789575]/85">
                              {exec.errorMessage}
                            </p>
                          )}
                        </div>
                        <span className="rounded-full bg-[#789575] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#E5E8CE]">
                          {exec.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "AUDIT" && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-[#789575]">
                  System Audit Logs
                </h2>
                <div className="mt-4 space-y-2 text-xs">
                  {data.auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-[#789575]/35 bg-[#E5E8CE]/80 p-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#789575]">
                          {log.action}
                        </span>{" "}
                        <span className="text-[#789575]/85">
                          • {log.targetEntityType} ({log.targetEntityId})
                        </span>
                        <p className="mt-0.5 text-[11px] text-[#789575]/75">
                          Actor: {log.actor?.email ?? "System"} ({log.actorRole ?? "N/A"})
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-[#789575]/75">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
