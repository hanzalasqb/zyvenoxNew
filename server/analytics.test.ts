import { describe, expect, it } from "vitest";
import { buildVisitorAnalyticsSeries } from "./db";

describe("visitor analytics range aggregation", () => {
  it("counts unique visitors separately from page views for each selected day", () => {
    const series = buildVisitorAnalyticsSeries([
      { visitorId: "visitor-a", createdAt: new Date("2026-08-01T09:00:00Z") },
      { visitorId: "visitor-a", createdAt: new Date("2026-08-01T10:00:00Z") },
      { visitorId: "visitor-b", createdAt: new Date("2026-08-01T12:00:00Z") },
      { visitorId: "visitor-a", createdAt: new Date("2026-08-02T09:00:00Z") },
    ], new Date("2026-08-01T00:00:00Z"), new Date("2026-08-02T23:59:59Z"));

    expect(series).toEqual([
      { date: "2026-08-01", visitors: 2, pageViews: 3 },
      { date: "2026-08-02", visitors: 1, pageViews: 1 },
    ]);
  });

  it("returns zero-filled days for an empty selected range", () => {
    expect(buildVisitorAnalyticsSeries([], new Date("2026-08-03T00:00:00Z"), new Date("2026-08-04T23:59:59Z"))).toEqual([
      { date: "2026-08-03", visitors: 0, pageViews: 0 },
      { date: "2026-08-04", visitors: 0, pageViews: 0 },
    ]);
  });
});
