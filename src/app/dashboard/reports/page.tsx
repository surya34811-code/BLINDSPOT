import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ReportsManagerClient } from "@/components/ReportsManagerClient";

export const dynamic = "force-dynamic";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const sp = await searchParams;
  const initialTab =
    sp.view === "matches" ? "MATCHES" : sp.view === "found" ? "FOUND" : "LOST";

  return <ReportsManagerClient user={user} initialTab={initialTab} />;
}
