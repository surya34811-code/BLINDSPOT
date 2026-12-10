"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, Radar, ShieldAlert, ArrowRight, Info } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleConfigured, setGoogleConfigured] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) {
          router.replace("/dashboard");
        }
        setGoogleConfigured(Boolean(data?.providers?.googleOAuthConfigured));
      })
      .catch(() => {});
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Invalid credentials");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-[#789575]">
      <Navbar user={null} />
      <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
        <div className="glass-card rounded-2xl p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#789575] text-[#E5E8CE]">
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#789575]">Sign In</h1>
              <p className="text-xs text-[#789575]/80">
                Access The Lost &amp; Found Detective campus portal
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#789575] bg-[#789575] p-3 text-xs font-medium text-[#E5E8CE]"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#789575]">
                College Email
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

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-semibold text-[#789575]">
                  Password
                </label>
                <Link href="/recover" className="text-xs font-semibold text-[#789575] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#789575]/70" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 py-2.5 pr-4 pl-10 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#789575] px-4 py-2.5 text-sm font-bold text-[#E5E8CE] transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Prepared Google Sign-In Status */}
          <div className="mt-5 border-t border-[#789575]/25 pt-5">
            <button
              type="button"
              disabled={!googleConfigured}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/80 px-4 py-2.5 text-xs font-semibold text-[#789575] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {googleConfigured
                ? "Continue with Institutional Google Sign-In"
                : "Google Sign-In (Unconfigured — set GOOGLE_CLIENT_ID in .env)"}
            </button>
          </div>

          <div className="mt-5 rounded-xl border border-[#789575]/35 bg-[#789575]/10 p-3 text-[11px] text-[#789575]">
            <div className="flex items-center gap-1.5 font-bold">
              <Info className="h-3.5 w-3.5" />
              Development Seed Accounts
            </div>
            <p className="mt-1 leading-relaxed text-[#789575]/90">
              Student: <code className="font-bold">alex.rivera@student.campus.edu</code>
              <br />
              Security Staff: <code className="font-bold">security@campus.edu</code>
              <br />
              Admin: <code className="font-bold">admin@campus.edu</code>
              <br />
              Seed Password: <code className="font-bold">DetectiveDemo123!</code>
            </p>
          </div>

          <p className="mt-5 text-center text-xs text-[#789575]/85">
            New to campus Lost &amp; Found?{" "}
            <Link href="/register" className="font-bold text-[#789575] underline">
              Register with college email
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
