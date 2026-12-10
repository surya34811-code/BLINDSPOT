"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export default function RecoverPasswordPage() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);
    setIsError(false);

    try {
      const res = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIsError(true);
        setStatusMessage(
          data.error ??
            "Password recovery email service is not configured in this environment."
        );
      } else {
        setStatusMessage(data.message);
      }
    } catch {
      setIsError(true);
      setStatusMessage("Unable to contact password recovery endpoint.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-[#789575]">
      <Navbar user={null} />
      <main className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="glass-card rounded-2xl p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#789575] text-[#E5E8CE]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#789575]">
                Password Recovery
              </h1>
              <p className="text-xs text-[#789575]/80">
                Requires institutional college email verification
              </p>
            </div>
          </div>

          {statusMessage && (
            <div
              role="status"
              className={`mt-5 flex items-start gap-2.5 rounded-xl border p-3 text-xs font-medium ${
                isError
                  ? "border-[#789575] bg-[#789575]/15 text-[#789575]"
                  : "border-[#789575] bg-[#789575] text-[#E5E8CE]"
              }`}
            >
              {isError ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{statusMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#789575]">
                College Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#789575]/70" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@campus.edu"
                  className="w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 py-2.5 pr-4 pl-10 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#789575] px-4 py-2.5 text-sm font-bold text-[#E5E8CE] transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Checking Recovery Service..." : "Request Recovery Link"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#789575]/85">
            Remembered your password?{" "}
            <Link href="/login" className="font-bold text-[#789575] underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
