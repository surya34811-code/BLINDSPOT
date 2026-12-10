import React from "react";

const STATUS_MAP: Record<
  string,
  { label: string; classes: string; dot: string }
> = {
  ACTIVE: {
    label: "Active",
    classes: "bg-[#789575]/12 text-[#789575] border-[#789575]/45",
    dot: "bg-[#789575]",
  },
  MATCHING: {
    label: "Matching",
    classes: "bg-[#789575] text-[#E5E8CE] border-[#789575]",
    dot: "bg-[#E5E8CE]",
  },
  PENDING_VERIFICATION: {
    label: "Pending Verification",
    classes: "bg-[#789575]/18 text-[#789575] border-[#789575] border-dashed",
    dot: "bg-[#789575]",
  },
  CLAIM_PENDING: {
    label: "Claim Pending",
    classes: "bg-[#789575]/20 text-[#789575] border-[#789575]/60",
    dot: "bg-[#789575]",
  },
  RECOVERED: {
    label: "Recovered",
    classes: "bg-[#789575] text-[#E5E8CE] border-[#789575]",
    dot: "bg-[#E5E8CE]",
  },
  CLOSED: {
    label: "Closed",
    classes: "bg-[#E5E8CE] text-[#789575]/75 border-[#789575]/35",
    dot: "bg-[#789575]/60",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] ?? {
    label: status,
    classes: "bg-[#789575]/12 text-[#789575] border-[#789575]/40",
    dot: "bg-[#789575]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
