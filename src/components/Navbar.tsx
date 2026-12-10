"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Radar,
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  FilePlus2,
  PackageSearch,
} from "lucide-react";

export interface NavbarUser {
  id: string;
  fullName: string;
  email: string;
  roles: string[];
}

export function Navbar({ user }: { user?: NavbarUser | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isPrivileged = Boolean(
    user?.roles.some((r) => r === "ADMIN" || r === "SECURITY_STAFF")
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navLinks = user
    ? [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/report/lost", label: "Report Lost", icon: FilePlus2 },
        { href: "/report/found", label: "Report Found", icon: PackageSearch },
        { href: "/dashboard/reports", label: "My Reports", icon: PackageSearch },
        ...(isPrivileged ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }] : []),
      ]
    : [
        { href: "/#how-it-works", label: "How It Works" },
        { href: "/#capabilities", label: "AI Detective" },
        { href: "/#agents", label: "Multi-Agent" },
        { href: "/#workflow", label: "Recovery" },
      ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#789575]/30 bg-[#E5E8CE]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#789575]/45 bg-[#789575] text-[#E5E8CE] shadow-md shadow-[#789575]/20 transition group-hover:scale-105">
            <Radar className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-sm font-bold tracking-tight text-[#789575] sm:text-base">
              The Lost &amp; Found Detective
            </span>
            <span className="hidden text-[11px] font-semibold tracking-wider text-[#789575]/75 uppercase sm:block">
              Campus Recovery Intelligence
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#789575] text-[#E5E8CE]"
                    : "text-[#789575] hover:bg-[#789575]/15"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <div className="text-right">
                <p className="text-xs font-bold text-[#789575]">{user.fullName}</p>
                <p className="text-[11px] font-medium text-[#789575]/80">
                  {user.roles.join(", ").replaceAll("_", " ")}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#789575]/50 bg-[#E5E8CE] px-3 py-1.5 text-xs font-semibold text-[#789575] transition hover:bg-[#789575] hover:text-[#E5E8CE]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-[#789575] transition hover:bg-[#789575]/15"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[#789575] px-4 py-2 text-sm font-bold text-[#E5E8CE] shadow-md shadow-[#789575]/25 transition hover:opacity-90"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg border border-[#789575]/45 bg-[#E5E8CE] p-2 text-[#789575] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#789575]/25 bg-[#E5E8CE]/95 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-[#789575] hover:bg-[#789575]/15"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-[#789575]/25 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#789575]/50 bg-[#E5E8CE] px-4 py-2 text-sm font-semibold text-[#789575]"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({user.fullName})
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-[#789575]/50 px-4 py-2 text-center text-sm font-semibold text-[#789575]"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-[#789575] px-4 py-2 text-center text-sm font-bold text-[#E5E8CE]"
                  >
                    Create Campus Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
