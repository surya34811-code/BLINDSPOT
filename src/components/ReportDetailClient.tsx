"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Pencil, XCircle, CheckCircle2, ShieldAlert } from "lucide-react";
import { Navbar, type NavbarUser } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";

interface DetailedReport {
  id: string;
  kind: "LOST" | "FOUND";
  itemName: string;
  description: string;
  brand: string | null;
  color: string | null;
  distinguishingCharacteristics?: string;
  physicalStorageInfo?: string;
  lastSeenDetail?: string | null;
  foundDetail?: string | null;
  lostDate?: string;
  foundDate?: string;
  status: string;
  isOwner?: boolean;
  isFinder?: boolean;
  category: { id: string; name: string };
  location: { id: string; name: string; zone: string; building: string };
  imageIds: string[];
  createdAt: string;
}

export function ReportDetailClient({
  user,
  reportId,
}: {
  user: NavbarUser;
  reportId: string;
}) {
  const router = useRouter();
  const [report, setReport] = useState<DetailedReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [itemName, setItemName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isPrivileged = user.roles.some((r) => r === "ADMIN" || r === "SECURITY_STAFF");

  useEffect(() => {
    fetch(`/api/reports/${reportId}`)
      .then((r) => r.json())
      .then((json) => {
        if (!json.ok) {
          setError(json.error ?? "Report not found");
        } else {
          setReport(json.report);
          setItemName(json.report.itemName);
          setDescription(json.report.description);
        }
      })
      .catch(() => setError("Failed to load report details"))
      .finally(() => setLoading(false));
  }, [reportId]);

  const canModify = Boolean(
    report && (report.isOwner || report.isFinder || isPrivileged)
  );

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!report) return;
    setSaving(true);
    setError(null);
    setFeedback(null);

    try {
      const res = await fetch(`/api/reports/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemName, description }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Unable to update report");
      } else {
        setReport(json.report);
        setEditing(false);
        setFeedback("Report updated successfully.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleCloseReport() {
    if (!report) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports/${report.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Unable to close report");
      } else {
        setReport({ ...report, status: "CLOSED" });
        setFeedback("Report marked as CLOSED.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-[#789575]">
      <Navbar user={user} />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Link
          href="/dashboard/reports"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#789575] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Reports
        </Link>

        {loading && <p className="mt-6 text-sm text-[#789575]/75">Loading report...</p>}

        {error && (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-[#789575] bg-[#789575] p-4 text-sm font-medium text-[#E5E8CE]">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {feedback && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#789575] bg-[#789575] p-3 text-xs font-semibold text-[#E5E8CE]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {feedback}
          </div>
        )}

        {report && (
          <div className="glass-card mt-4 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#789575]/25 pb-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="rounded bg-[#789575] px-2 py-0.5 font-mono text-[11px] font-bold text-[#E5E8CE]">
                    {report.kind} REPORT
                  </span>
                  <StatusBadge status={report.status} />
                </div>
                <h1 className="mt-3 font-display text-2xl font-bold text-[#789575]">
                  {report.itemName}
                </h1>
                <p className="mt-1 text-xs text-[#789575]/80">
                  {report.category.name} • {report.location.name} ({report.location.zone} Zone)
                </p>
              </div>

              {canModify && report.status !== "CLOSED" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#789575]/55 bg-[#E5E8CE] px-3.5 py-2 text-xs font-semibold text-[#789575] hover:bg-[#789575]/10"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {editing ? "Cancel Edit" : "Edit"}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleCloseReport}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#789575] px-3.5 py-2 text-xs font-bold text-[#E5E8CE] hover:opacity-90"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Close Report
                  </button>
                </div>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSaveEdit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#789575]">
                    Item Name
                  </label>
                  <input
                    type="text"
                    required
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#789575]">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#789575] px-5 py-2 text-xs font-bold text-[#E5E8CE]"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            ) : (
              <div className="mt-6 space-y-5 text-sm">
                <div>
                  <h2 className="text-xs font-bold tracking-wider text-[#789575]/80 uppercase">
                    Description
                  </h2>
                  <p className="mt-1.5 leading-relaxed text-[#789575]">
                    {report.description}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#789575]/35 bg-[#E5E8CE]/80 p-3.5">
                    <p className="text-[11px] font-semibold text-[#789575]/75">Brand</p>
                    <p className="mt-1 font-bold text-[#789575]">
                      {report.brand || "Not specified"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#789575]/35 bg-[#E5E8CE]/80 p-3.5">
                    <p className="text-[11px] font-semibold text-[#789575]/75">Color</p>
                    <p className="mt-1 font-bold text-[#789575]">
                      {report.color || "Not specified"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#789575]/35 bg-[#E5E8CE]/80 p-3.5">
                    <p className="text-[11px] font-semibold text-[#789575]/75">Reported Date</p>
                    <p className="mt-1 font-bold text-[#789575]">
                      {new Date(
                        report.lostDate ?? report.foundDate ?? report.createdAt
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {report.kind === "LOST" && (
                  <div className="rounded-xl border border-[#789575]/45 bg-[#789575]/10 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#789575]">
                      <Lock className="h-3.5 w-3.5" />
                      Distinguishing Characteristics
                    </p>
                    <p className="mt-1.5 text-xs text-[#789575]">
                      {report.distinguishingCharacteristics}
                    </p>
                  </div>
                )}

                {report.kind === "FOUND" && (
                  <div className="rounded-xl border border-[#789575]/45 bg-[#789575]/10 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#789575]">
                      <Lock className="h-3.5 w-3.5" />
                      Physical Storage Location
                    </p>
                    <p className="mt-1.5 text-xs text-[#789575]">
                      {report.physicalStorageInfo}
                    </p>
                  </div>
                )}

                {report.imageIds.length > 0 && (
                  <div>
                    <h2 className="text-xs font-bold tracking-wider text-[#789575]/80 uppercase">
                      Protected Item Image
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-4">
                      {report.imageIds.map((imgId) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={imgId}
                          src={`/api/images/${imgId}`}
                          alt={`${report.itemName} reference`}
                          className="h-44 w-44 rounded-xl border border-[#789575]/50 object-cover"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
