import { toPersianNumber } from "@/lib/format";

export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export const STATUS_LABELS = { DRAFT: "پیش‌نویس", PUBLISHED: "منتشرشده", ARCHIVED: "بایگانی" } as const;

export const priceLabel = (rial: bigint) => (rial === 0n ? "رایگان" : `${toPersianNumber(Number(rial / 10n))} تومان`);

export const outline = { orderBy: { position: "asc" }, include: { lessons: { orderBy: { position: "asc" } } } } as const;
