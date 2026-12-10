"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, Mail, Lock, User, ShieldCheck, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userCategory, setUserCategory] = useState<"STUDENT" | "FACULTY_STAFF">("STUDENT");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: ["Passwords do not match"] });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          confirmPassword,
          userCategory,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Registration failed");
        setFieldErrors(data.fieldErrors ?? {});
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while registering.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-[#789575]">
      <Navbar user={null} />
      <main className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <div className="glass-card rounded-2xl p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#789575] text-[#E5E8CE]">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#789575]">
                Create Campus Account
              </h1>
              <p className="text-xs text-[#789575]/80">
                Verified institutional email required (@campus.edu or @student.campus.edu)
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
              <label htmlFor="fullName" className="block text-xs font-semibold text-[#789575]">
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#789575]/70" />
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jordan Taylor"
                  className="w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 py-2.5 pr-4 pl-10 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
              </div>
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs font-semibold text-[#789575]">
                  {fieldErrors.fullName[0]}
                </p>
              )}
            </div>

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
                  placeholder="jordan@student.campus.edu"
                  className="w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 py-2.5 pr-4 pl-10 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-semibold text-[#789575]">
                  {fieldErrors.email[0]}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="userCategory" className="block text-xs font-semibold text-[#789575]">
                User Category
              </label>
              <select
                id="userCategory"
                value={userCategory}
                onChange={(e) =>
                  setUserCategory(e.target.value as "STUDENT" | "FACULTY_STAFF")
                }
                className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] focus:border-[#789575] focus:outline-none"
              >
                <option value="STUDENT">Student</option>
                <option value="FACULTY_STAFF">Faculty / Staff</option>
              </select>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#789575]/80">
                <ShieldCheck className="h-3.5 w-3.5" />
                Security Staff and Administrator roles require Administrator approval.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-[#789575]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#789575]/70" />
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars, mixed case + #"
                    className="w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 py-2.5 pr-3 pl-10 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                  />
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs font-semibold text-[#789575]">
                    {fieldErrors.password[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-semibold text-[#789575]"
                >
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#789575]/70" />
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 py-2.5 pr-3 pl-10 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs font-semibold text-[#789575]">
                    {fieldErrors.confirmPassword[0]}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#789575] px-4 py-2.5 text-sm font-bold text-[#E5E8CE] transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Register Campus Account"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#789575]/85">
            Already registered?{" "}
            <Link href="/login" className="font-bold text-[#789575] underline">
              Sign in here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
