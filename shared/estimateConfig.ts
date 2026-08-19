export type PricingCurrency = "USD" | "PKR";

export const defaultEstimateConfig = {
  pricingCurrency: "USD" as PricingCurrency,
  primaryCapability: "Full-stack platform",
  engagementShape: "Growth build",
  architectureComplexity: "Multi-system",
  integrations: 5,
  zeroTrust: true,
  aiAcceleration: true,
  rangeMin: 83000,
  rangeMax: 135000,
  timeline: "16 – 20 weeks",
  model: "Senior pod",
  note: "Use this as a conversation starter, not a quote. We will sharpen it after discovery.",
};

export function normalizePricingCurrency(value: unknown): PricingCurrency {
  return value === "PKR" ? "PKR" : "USD";
}

export function formatEstimateAmount(currency: PricingCurrency, value: number) {
  const amount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.max(0, value));
  return currency === "PKR" ? `PKR ${amount}` : `$${amount}`;
}

export function formatEstimateRange(currency: PricingCurrency, minimum: number, maximum: number) {
    return `${formatEstimateAmount(currency, minimum)} – ${formatEstimateAmount(currency, maximum)}`;
}

export function readEstimateRange(settings: Partial<typeof defaultEstimateConfig> | null | undefined) {
  const currency = normalizePricingCurrency(settings?.pricingCurrency);
  const minimum = Number(settings?.rangeMin ?? defaultEstimateConfig.rangeMin);
  const maximum = Number(settings?.rangeMax ?? defaultEstimateConfig.rangeMax);
  return { currency, minimum, maximum, label: formatEstimateRange(currency, minimum, maximum) };
}
