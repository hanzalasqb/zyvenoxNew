import { describe, it, expect } from "vitest";
import { normalizePricingCurrency, formatEstimateAmount, formatEstimateRange, readEstimateRange } from "../shared/estimateConfig";

describe("shared estimate configuration and currency formatting", () => {
  it("normalizes pricing currency correctly", () => {
    expect(normalizePricingCurrency("PKR")).toBe("PKR");
    expect(normalizePricingCurrency("USD")).toBe("USD");
    expect(normalizePricingCurrency("EUR")).toBe("USD");
    expect(normalizePricingCurrency(undefined)).toBe("USD");
  });

  it("formats estimate amounts for USD and PKR", () => {
    expect(formatEstimateAmount("USD", 83000)).toBe("$83,000");
    expect(formatEstimateAmount("PKR", 23000000)).toBe("PKR 23,000,000");
  });

  it("formats estimate ranges correctly", () => {
    expect(formatEstimateRange("USD", 83000, 135000)).toBe("$83,000 – $135,000");
    expect(formatEstimateRange("PKR", 20000000, 35000000)).toBe("PKR 20,000,000 – PKR 35,000,000");
  });

  it("reads and falls back estimate range settings", () => {
    const resUsd = readEstimateRange({ pricingCurrency: "USD", rangeMin: 10000, rangeMax: 20000 });
    expect(resUsd.currency).toBe("USD");
    expect(resUsd.label).toBe("$10,000 – $20,000");

    const resDefault = readEstimateRange(null);
    expect(resDefault.currency).toBe("USD");
    expect(resDefault.minimum).toBe(83000);
    expect(resDefault.maximum).toBe(135000);
  });
});
