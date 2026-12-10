import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ReportFormClient } from "@/components/ReportFormClient";

export const dynamic = "force-dynamic";

export default async function ReportLostPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return <ReportFormClient user={user} kind="LOST" />;
}
