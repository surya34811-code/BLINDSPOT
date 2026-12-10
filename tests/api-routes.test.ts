// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { GET as healthGet } from "@/app/api/health/route";
import { GET as metaGet } from "@/app/api/meta/route";
import { POST as registerPost } from "@/app/api/auth/register/route";
import { GET as adminOverviewGet } from "@/app/api/admin/overview/route";
import { GET as lostGet } from "@/app/api/reports/lost/route";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
    set: () => {},
    delete: () => {},
  }),
}));

describe("API Route Handlers, Validation & Authorization", () => {
  it("returns connected database and unconfigured AI status on /api/health", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.database).toBe("CONNECTED");
    expect(json.ai.visionAnalysis).toBe("UNCONFIGURED");
  });

  it("returns seeded categories and campus locations on /api/meta", async () => {
    const res = await metaGet();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.categories.length).toBeGreaterThanOrEqual(6);
    expect(json.locations.length).toBeGreaterThanOrEqual(6);
  });

  it("rejects ADMIN role self-registration with 400", async () => {
    const req = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Sneaky Admin",
        email: "sneaky@campus.edu",
        password: "Password123",
        confirmPassword: "Password123",
        userCategory: "ADMIN",
      }),
    });
    const res = await registerPost(req);
    expect(res.status).toBe(400);
  });

  it("blocks unauthenticated access to /api/reports/lost and /api/admin/overview with 401", async () => {
    const lostRes = await lostGet(new Request("http://localhost:3000/api/reports/lost"));
    expect(lostRes.status).toBe(401);

    const adminRes = await adminOverviewGet();
    expect(adminRes.status).toBe(401);
  });
});
