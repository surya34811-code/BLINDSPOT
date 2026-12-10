"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BrainCircuit,
  Camera,
  CheckCircle2,
  Compass,
  Cpu,
  FileSearch,
  KeyRound,
  Lock,
  MapPin,
  Network,
  Radar,
  ScanEye,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Navbar, type NavbarUser } from "@/components/Navbar";
import { FadeInUp, StaggerCard } from "@/components/MotionWrappers";

interface LandingStats {
  lostCount: number;
  foundCount: number;
  categoriesCount: number;
  locationsCount: number;
}

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Structured Intake",
    description:
      "Students or staff submit a lost or found report with campus location, timeframe, distinguishing marks, and optional photos.",
    icon: FileSearch,
  },
  {
    step: "02",
    title: "Multimodal Foundation",
    description:
      "Image, text, and deterministic location/time signals prepare each report for privacy-safe matching once AI providers are enabled.",
    icon: ScanEye,
  },
  {
    step: "03",
    title: "Private Verification",
    description:
      "Hidden item traits stay private. Claimants verify ownership through targeted questions and staff inspection before pickup.",
    icon: KeyRound,
  },
  {
    step: "04",
    title: "Audited Handover",
    description:
      "Security or Lost & Found staff confirm campus ID and physical match, logging an immutable recovery record.",
    icon: CheckCircle2,
  },
];

const AI_CAPABILITIES = [
  {
    title: "Vision Intelligence Boundary",
    tag: "Provider-Ready Interface",
    description:
      "Prepared service contracts for extracting object type, colors, brand cues, wear patterns, and PII sensitivity flags from uploaded photos.",
    icon: Camera,
  },
  {
    title: "Semantic Text Understanding",
    tag: "Provider-Ready Interface",
    description:
      "Structured extraction and embedding interfaces built to bridge informal descriptions like 'white USB-C brick' and 'MacBook charger'.",
    icon: BrainCircuit,
  },
  {
    title: "Deterministic Proximity Scoring",
    tag: "Active Engine",
    description:
      "Exact rule-based calculations evaluate campus zone adjacency, chronological validity, brand, color, and category compatibility.",
    icon: MapPin,
  },
  {
    title: "Fraud & Privacy Guardrails",
    tag: "Active Security",
    description:
      "Physical storage locations and distinguishing details are masked from unauthorized users and guarded by strict role-based permissions.",
    icon: ShieldAlert,
  },
];

const AGENTS = [
  {
    name: "Supervisor Agent",
    role: "Orchestrates report intake, pipeline steps, retries, and execution telemetry.",
    icon: Network,
  },
  {
    name: "Report Analysis Agent",
    role: "Normalizes item descriptions into structured attributes and semantic embeddings.",
    icon: FileSearch,
  },
  {
    name: "Vision Intelligence Agent",
    role: "Inspects uploaded photos for visual clues, condition wear, and sensitive PII flags.",
    icon: ScanEye,
  },
  {
    name: "Detective Matching Agent",
    role: "Ranks lost/found candidates across multimodal and deterministic proximity signals.",
    icon: Radar,
  },
  {
    name: "Ownership Verification Agent",
    role: "Drafts private ownership challenge questions from non-public item details.",
    icon: Lock,
  },
  {
    name: "Notification Agent",
    role: "Delivers deduplicated, privacy-safe match and status alerts to campus users.",
    icon: Sparkles,
  },
  {
    name: "Recovery Coordination Agent",
    role: "Coordinates verified campus desk pickup windows and handover readiness.",
    icon: UserCheck,
  },
];

const WORKFLOW_STEPS = [
  "Verified Campus Login (College Email / Institutional Auth)",
  "Lost or Found Submission with Secure Image Upload",
  "Deterministic Pre-Filtering & Agent Telemetry Logging",
  "Protected Storage & Role-Gated Security Desk Review",
  "Ownership Challenge & In-Person Campus ID Handover",
];

export function LandingPageClient({
  user,
  stats,
}: {
  user: NavbarUser | null;
  stats: LandingStats;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative min-h-screen bg-transparent text-[#789575]">
      {/* 1. Navigation Bar */}
      <Navbar user={user} />

      <main className="relative z-10">
        {/* 2. Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 lg:px-8 lg:pt-24 lg:pb-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <FadeInUp>
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#789575]/45 bg-[#789575]/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#789575]">
                  <Compass className="h-3.5 w-3.5" />
                  Single-Campus Intelligent Recovery Platform
                </div>
              </FadeInUp>

              {/* 3. Animated Headline */}
              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 20, rotateX: 12 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformPerspective: 1000 }}
                className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-[#789575] sm:text-5xl lg:text-6xl"
              >
                Lost Something?
                <span className="mt-2 block underline decoration-[#789575]/40 decoration-4 underline-offset-8">
                  Let AI Find It.
                </span>
              </motion.h1>

              {/* 4. Short Project Description */}
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="mt-6 max-w-2xl text-base leading-relaxed text-[#789575]/85 sm:text-lg"
              >
                An intelligent campus Lost &amp; Found platform that connects misplaced
                belongings with their rightful owners through AI-powered image intelligence
                and autonomous investigation.
              </motion.p>

              {/* 5 & 6. Primary and Secondary CTAs */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22 }}
                className="mt-9 flex flex-wrap items-center gap-4"
              >
                <Link
                  href={user ? "/report/lost" : "/register?intent=lost"}
                  className="group inline-flex items-center gap-2 rounded-xl bg-[#789575] px-6 py-3.5 text-sm font-bold text-[#E5E8CE] shadow-xl shadow-[#789575]/25 transition hover:opacity-90"
                >
                  Report Lost Item
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href={user ? "/report/found" : "/register?intent=found"}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#789575] bg-[#E5E8CE]/85 px-6 py-3.5 text-sm font-bold text-[#789575] backdrop-blur transition hover:bg-[#789575]/15"
                >
                  Report Found Item
                </Link>
                {user && (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-[#789575] underline-offset-4 hover:underline"
                  >
                    Open Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </motion.div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-semibold text-[#789575]/85">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  College Domain Verification
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4" />
                  Private Physical Storage Protection
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="h-4 w-4" />
                  7-Agent Modular Foundation
                </span>
              </div>
            </div>

            {/* 3D Floating Detective Console Preview */}
            <div className="perspective-stage lg:col-span-5">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, scale: 0.95, rotateY: -10 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                transition={{ duration: 0.7, delay: 0.18 }}
                className="preserve-3d relative"
              >
                <motion.div
                  animate={
                    prefersReduced
                      ? undefined
                      : { y: [0, -10, 0], rotateX: [0, 3, 0], rotateY: [0, -3, 0] }
                  }
                  transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                  className="glass-card rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between border-b border-[#789575]/25 pb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#789575] text-[#E5E8CE]">
                        <Radar className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#789575]">
                          Detective Case Pipeline
                        </p>
                        <p className="text-[11px] text-[#789575]/75">
                          Foundation &amp; Security Architecture
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#789575] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#E5E8CE]">
                      PHASE 1 READY
                    </span>
                  </div>

                  <div className="mt-5 space-y-3.5">
                    <div className="rounded-xl border border-[#789575]/30 bg-[#E5E8CE]/75 p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#789575]">
                          Deterministic Guardrails
                        </span>
                        <span className="font-mono font-bold text-[#789575]">ACTIVE</span>
                      </div>
                      <p className="mt-1 text-xs text-[#789575]/80">
                        RBAC permissions, college domain validation, EXIF/magic-byte
                        image checks, and storage masking.
                      </p>
                    </div>

                    <div className="rounded-xl border border-dashed border-[#789575]/45 bg-[#789575]/8 p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#789575]">
                          Multimodal AI Providers
                        </span>
                        <span className="font-mono font-bold text-[#789575]">AWAITING KEY</span>
                      </div>
                      <p className="mt-1 text-xs text-[#789575]/80">
                        Vision, semantic embeddings, and autonomous matching interfaces
                        prepared—never simulated with fake results.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="rounded-xl border border-[#789575]/30 bg-[#E5E8CE]/75 p-3">
                        <p className="text-[11px] font-medium text-[#789575]/80">
                          Campus Zones
                        </p>
                        <p className="mt-0.5 font-display text-xl font-bold text-[#789575]">
                          {stats.locationsCount}
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#789575]/30 bg-[#E5E8CE]/75 p-3">
                        <p className="text-[11px] font-medium text-[#789575]/80">
                          Item Categories
                        </p>
                        <p className="mt-0.5 font-display text-xl font-bold text-[#789575]">
                          {stats.categoriesCount}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 7. How It Works Section */}
        <section
          id="how-it-works"
          className="border-t border-[#789575]/25 bg-[#E5E8CE]/60 py-20 backdrop-blur-sm"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <FadeInUp className="max-w-2xl">
              <p className="font-mono text-xs font-bold tracking-widest text-[#789575]/80 uppercase">
                How It Works
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#789575] sm:text-4xl">
                From Report to Verified Campus Recovery
              </h2>
              <p className="mt-3 text-[#789575]/85">
                Every submission follows a structured, privacy-preserving lifecycle built
                for institutional trust.
              </p>
            </FadeInUp>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <StaggerCard
                    key={item.step}
                    index={idx}
                    className="glass-card rounded-2xl p-6 transition hover:border-[#789575]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#789575] text-[#E5E8CE]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-bold text-[#789575]/75">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-[#789575]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#789575]/85">
                      {item.description}
                    </p>
                  </StaggerCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. AI Detective Capabilities */}
        <section id="capabilities" className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <FadeInUp className="max-w-2xl">
              <p className="font-mono text-xs font-bold tracking-widest text-[#789575]/80 uppercase">
                AI Detective Capabilities
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#789575] sm:text-4xl">
                Clean Architecture Without Fake AI Claims
              </h2>
              <p className="mt-3 text-[#789575]/85">
                Deterministic matching signals and security checks run today, alongside
                provider-independent interfaces ready for vision and embedding models.
              </p>
            </FadeInUp>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {AI_CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                return (
                  <StaggerCard
                    key={cap.title}
                    index={idx}
                    className="glass-card flex gap-4 rounded-2xl p-6 transition hover:border-[#789575]"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#789575] text-[#E5E8CE]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-bold text-[#789575]">
                          {cap.title}
                        </h3>
                        <span className="rounded-full border border-[#789575]/45 bg-[#789575]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#789575]">
                          {cap.tag}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#789575]/85">
                        {cap.description}
                      </p>
                    </div>
                  </StaggerCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Multi-Agent Intelligence Section */}
        <section
          id="agents"
          className="border-t border-[#789575]/25 bg-[#E5E8CE]/60 py-20 backdrop-blur-sm"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <FadeInUp className="max-w-3xl">
              <p className="font-mono text-xs font-bold tracking-widest text-[#789575]/80 uppercase">
                Multi-Agent Intelligence Foundation
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#789575] sm:text-4xl">
                Seven Specialized Agent Boundaries
              </h2>
              <p className="mt-3 text-[#789575]/85">
                Each agent has typed input/output contracts and execution telemetry in
                PostgreSQL, cleanly separating autonomous AI reasoning from deterministic
                security rules.
              </p>
            </FadeInUp>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {AGENTS.map((agent, idx) => {
                const Icon = agent.icon;
                return (
                  <StaggerCard
                    key={agent.name}
                    index={idx}
                    className="glass-card rounded-2xl p-5 transition hover:border-[#789575]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#789575] text-[#E5E8CE]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-display text-base font-bold text-[#789575]">
                        {agent.name}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#789575]/85">
                      {agent.role}
                    </p>
                  </StaggerCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. Statistics Section */}
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="glass-panel rounded-3xl p-8 sm:p-10">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-xs font-bold tracking-widest text-[#789575]/80 uppercase">
                    Live Platform Telemetry
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#789575] sm:text-3xl">
                    Real-Time Campus Database Metrics
                  </h2>
                </div>
                <p className="text-xs font-medium text-[#789575]/75">
                  Queried directly from PostgreSQL (development seed + live submissions)
                </p>
              </div>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#789575]/35 bg-[#E5E8CE]/85 p-5">
                  <p className="text-xs font-semibold text-[#789575]/80">
                    Active Lost Reports
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[#789575]">
                    {stats.lostCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#789575]/35 bg-[#E5E8CE]/85 p-5">
                  <p className="text-xs font-semibold text-[#789575]/80">
                    Logged Found Reports
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[#789575]">
                    {stats.foundCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#789575]/35 bg-[#E5E8CE]/85 p-5">
                  <p className="text-xs font-semibold text-[#789575]/80">
                    Campus Locations Indexed
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[#789575]">
                    {stats.locationsCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#789575]/35 bg-[#E5E8CE]/85 p-5">
                  <p className="text-xs font-semibold text-[#789575]/80">
                    Specialized AI Agents
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[#789575]">7</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11. Recovery Workflow Section */}
        <section id="workflow" className="border-t border-[#789575]/25 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <FadeInUp className="lg:col-span-5">
                <p className="font-mono text-xs font-bold tracking-widest text-[#789575]/80 uppercase">
                  Recovery Workflow
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-[#789575] sm:text-4xl">
                  Security-First Handover Accountability
                </h2>
                <p className="mt-4 text-[#789575]/85">
                  Found-item physical storage details are never shown to unverified users.
                  Only verified owners and approved Security Staff coordinate physical
                  recovery.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/register"
                    className="rounded-xl bg-[#789575] px-5 py-3 text-sm font-bold text-[#E5E8CE] transition hover:opacity-90"
                  >
                    Create Campus Account
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-xl border-2 border-[#789575] bg-[#E5E8CE]/85 px-5 py-3 text-sm font-bold text-[#789575] hover:bg-[#789575]/10"
                  >
                    Sign In
                  </Link>
                </div>
              </FadeInUp>

              <div className="space-y-3.5 lg:col-span-7">
                {WORKFLOW_STEPS.map((step, i) => (
                  <StaggerCard
                    key={step}
                    index={i}
                    className="glass-card flex items-center gap-4 rounded-xl px-5 py-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#789575] font-mono text-xs font-bold text-[#E5E8CE]">
                      {i + 1}
                    </span>
                    <span className="text-sm font-semibold text-[#789575]">{step}</span>
                  </StaggerCard>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 12. Footer */}
      <footer className="border-t border-[#789575]/30 bg-[#E5E8CE]/90 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Radar className="h-5 w-5 text-[#789575]" />
            <span className="font-display text-sm font-bold text-[#789575]">
              The Lost &amp; Found Detective
            </span>
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-semibold text-[#789575]">
            <Link href="/report/lost" className="hover:underline">
              Report Lost Item
            </Link>
            <Link href="/report/found" className="hover:underline">
              Report Found Item
            </Link>
            <Link href="/dashboard" className="hover:underline">
              Dashboard
            </Link>
            <Link href="/login" className="hover:underline">
              Sign In
            </Link>
          </div>
          <p className="text-xs font-medium text-[#789575]/75">
            Single-Campus Lost &amp; Found Foundation • Privacy-First Architecture
          </p>
        </div>
      </footer>
    </div>
  );
}
