import type { CourseCurrency } from "@/types";

export function formatCoursePrice(
  priceInCents: number,
  currency: CourseCurrency = "USD",
): string {
  if (priceInCents === 0) {
    return "Free";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(priceInCents / 100);
}

export function centsToAmount(priceInCents: number): number {
  return priceInCents / 100;
}

export function amountToCents(amount: number | string): number {
  const value = String(amount).trim();

  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
    throw new Error("Enter a valid price with up to two decimal places.");
  }

  const [whole, fraction = ""] = value.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents) || cents < 0 || cents > 1_000_000) {
    throw new Error("Course price must be between $0 and $10,000.");
  }

  return cents;
}
