import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LandingPageClient } from "@/components/LandingPageClient";
import { StatusBadge } from "@/components/StatusBadge";
import { Background3D } from "@/components/Background3D";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
}));

describe("UI Components, 3D Background & Strict Palette Rendering", () => {
  it("renders the 3D animated background with #E5E8CE canvas", () => {
    const { container } = render(<Background3D />);
    const rootDiv = container.firstElementChild as HTMLElement | null;
    expect(rootDiv).not.toBeNull();
    expect(rootDiv?.className).toContain("bg-[#E5E8CE]");
  });

  it("renders landing page headline, CTAs, and multi-agent sections", () => {
    render(
      <LandingPageClient
        user={null}
        stats={{
          lostCount: 2,
          foundCount: 2,
          categoriesCount: 8,
          locationsCount: 8,
        }}
      />
    );

    expect(screen.getByText(/Lost Something\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Let AI Find It\./i)).toBeInTheDocument();
    expect(screen.getAllByText(/Report Lost Item/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Report Found Item/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Supervisor Agent/i)).toBeInTheDocument();
    expect(screen.getByText(/Vision Intelligence Agent/i)).toBeInTheDocument();
  });

  it("renders consistent status badges", () => {
    render(
      <div>
        <StatusBadge status="ACTIVE" />
        <StatusBadge status="PENDING_VERIFICATION" />
        <StatusBadge status="RECOVERED" />
      </div>
    );

    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Pending Verification")).toBeInTheDocument();
    expect(screen.getByText("Recovered")).toBeInTheDocument();
  });
});
