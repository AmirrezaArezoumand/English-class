import { toEnglishDigits } from "../auth/phone.ts";

/** Smallest amount sent to the gateway; a discount that leaves less than this makes the order free. */
export const MIN_PAYMENT_RIAL = 10_000n;

export const normalizeCode = (input: string) => toEnglishDigits(input).trim().toUpperCase();

export function applyDiscount(priceRial: bigint, discount: { type: "PERCENT" | "AMOUNT"; value: bigint } | null) {
  if (!discount) return { discountRial: 0n, totalRial: priceRial };
  const raw = discount.type === "PERCENT" ? (priceRial * discount.value) / 100n : discount.value;
  let discountRial = raw > priceRial ? priceRial : raw;
  if (priceRial - discountRial < MIN_PAYMENT_RIAL) discountRial = priceRial;
  return { discountRial, totalRial: priceRial - discountRial };
}
