"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Filter, ArrowLeft, Radar, FilePlus2, PackageSearch } from "lucide-react";
import { Navbar, type NavbarUser } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";

interface ReportItem {
  id: string;
  kind: "LOST" | "FOUND";
  itemName: string;
  description: string;
  brand: string | null;
  color: string | null;
  status: string;
  createdAt: string;
  category: { id: string; name: string };
  location: { id: string; name: string };
}

interface MetaOption {
  id: string;
  name: string;
}

const STATUS_OPTIONS = [
  "",
  "ACTIVE",
  "MATCHING",
  "PENDING_VERIFICATION",
  "CLAIM_PENDING",
  "RECOVERED",
  "CLOSED",
];

export function ReportsManagerClient({
  user,
  initialTab,
}: {
  user: NavbarUser;
  initialTab: "LOST" | "FOUND" | "MATCHES";
}) {
  const [tab, setTab] = useState<"LOST" | "FOUND" | "MATCHES">(initialTab);
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [categories, setCategories] = useState<MetaOption[]>([]);
  const [lostReports, setLostReports] = useState<ReportItem[]>([]);
  const [foundReports, setFoundReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/meta")
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) setCategories(data.categories ?? []);
      })
      .catch(() => {});
  }, []);

  const fetchMyReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (categoryId) params.set("categoryId", categoryId);
      if (statusFilter) params.set("status", statusFilter);

      const res = await fetch(`/api/reports/mine?${params.toString()}`);
      const json = await res.json();
      if (json.ok) {
        setLostReports(json.lostReports ?? []);
        setFoundReports(json.foundReports ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [query, categoryId, statusFilter]);

  useEffect(() => {
    fetchMyReports();
  }, [fetchMyReports]);

  const activeList = tab === "LOST" ? lostReports : foundReports;
  const totalPages = Math.max(1, Math.ceil(activeList.length / pageSize));
  const paginated = activeList.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="min-h-screen bg-transparent text-[#789575]">
      <Navbar user={user} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#789575] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#789575] sm:text-3xl">
              Report Management
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/report/lost"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#789575] px-4 py-2 text-xs font-bold text-[#E5E8CE]"
            >
              <FilePlus2 className="h-4 w-4" />
              New Lost Report
            </Link>
            <Link
              href="/report/found"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#789575] bg-[#E5E8CE]/85 px-4 py-2 text-xs font-bold text-[#789575]"
            >
              <PackageSearch className="h-4 w-4" />
              New Found Report
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-[#789575]/25 pb-3">
          <button
            type="button"
            onClick={() => {
              setTab("LOST");
              setPage(1);
            }}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === "LOST"
                ? "bg-[#789575] text-[#E5E8CE]"
                : "text-[#789575] hover:bg-[#789575]/15"
            }`}
          >
            My Lost Reports ({lostReports.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("FOUND");
              setPage(1);
            }}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === "FOUND"
                ? "bg-[#789575] text-[#E5E8CE]"
                : "text-[#789575] hover:bg-[#789575]/15"
            }`}
          >
            My Found Reports ({foundReports.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("MATCHES")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === "MATCHES"
                ? "bg-[#789575] text-[#E5E8CE]"
                : "text-[#789575] hover:bg-[#789575]/15"
            }`}
          >
            <Radar className="h-3.5 w-3.5" />
            Potential Matches
          </button>
        </div>

        {tab === "MATCHES" ? (
          <div className="glass-card mt-6 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#789575]">
              AI Detective Potential Matches
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#789575]/85">
              No AI providers (`AI_VISION_PROVIDER`, `AI_TEXT_PROVIDER`,
              `AI_EMBEDDING_PROVIDER`) are currently configured in `.env`. Automated
              multimodal match discovery is in foundation mode and intentionally does not
              generate synthetic or fake matches.
            </p>
            <p className="mt-3 text-xs text-[#789575]/75">
              Submitted reports are safely stored in PostgreSQL and queued for staff review
              or future AI matching activation.
            </p>
          </div>
        ) : (
          <>
            {/* Search & Filters */}
            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#789575]/70" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search item name, brand, color, description..."
                  className="w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 py-2.5 pr-4 pl-10 text-xs text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="relative">
                <Filter className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#789575]/70" />
                <select
                  aria-label="Filter by category"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 py-2.5 pr-3 pl-9 text-xs text-[#789575] focus:border-[#789575] focus:outline-none sm:text-sm"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3 py-2.5 text-xs text-[#789575] focus:border-[#789575] focus:outline-none sm:text-sm"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st || "ALL"} value={st}>
                      {st ? st.replaceAll("_", " ") : "All Statuses"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Report List */}
            <div className="mt-6 space-y-3">
              {loading && <p className="text-sm text-[#789575]/75">Loading reports...</p>}
              {!loading && paginated.length === 0 && (
                <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#789575]/80">
                  No matching {tab.toLowerCase()} reports found.
                </div>
              )}
              {paginated.map((rep) => (
                <Link
                  key={rep.id}
                  href={`/dashboard/reports/${rep.id}`}
                  className="glass-card flex flex-col justify-between gap-3 rounded-2xl p-5 transition hover:border-[#789575] sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                          rep.kind === "LOST"
                            ? "bg-[#789575] text-[#E5E8CE]"
                            : "border border-[#789575] bg-[#E5E8CE] text-[#789575]"
                        }`}
                      >
                        {rep.kind}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#789575]">
                        {rep.itemName}
                      </h3>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-[#789575]/85">
                      {rep.description}
                    </p>
                    <p className="mt-1.5 text-[11px] text-[#789575]/75">
                      {rep.category.name} • {rep.location.name} •{" "}
                      {new Date(rep.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={rep.status} />
                    <span className="text-xs font-bold text-[#789575]">Details →</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between text-xs text-[#789575]/85">
                <span>
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border border-[#789575]/50 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-[#789575]/50 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
