export const ERRORS: Record<string, string> = {
  unknown: "این کد تخفیف وجود ندارد.",
  expired: "مهلت این کد تمام شده است.",
  "used-up": "ظرفیت استفاده از این کد پر شده است.",
  "already-used": "شما قبلاً از این کد استفاده کرده‌اید.",
  unavailable: "خرید در حال حاضر ممکن نیست.",
  owned: "قبلاً این مورد را خریده‌اید.",
  full: "ظرفیت کلاس پر شده است.",
  gateway: "اتصال به درگاه برقرار نشد. کمی بعد دوباره امتحان کنید.",
};

export const ORDER_STATUS = { PENDING: "در انتظار پرداخت", PAID: "پرداخت‌شده", CANCELED: "ناموفق" } as const;
