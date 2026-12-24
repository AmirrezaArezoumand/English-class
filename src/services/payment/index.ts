import "server-only";
import { getPaymentEnv } from "@/lib/env";
import { mockGateway } from "./mock";
import type { PaymentGateway } from "./types";
import { zarinpal } from "./zarinpal";

export function mockAllowed() {
  return process.env.NODE_ENV !== "production" && getPaymentEnv().PAYMENT_PROVIDER === "mock";
}

export function getGateway(): PaymentGateway {
  const env = getPaymentEnv();
  if (env.PAYMENT_PROVIDER === "zarinpal") {
    if (!env.ZARINPAL_MERCHANT_ID) throw new Error("ZARINPAL_MERCHANT_ID is empty");
    return zarinpal({ merchantId: env.ZARINPAL_MERCHANT_ID, sandbox: env.ZARINPAL_SANDBOX === "true" });
  }
  if (!mockAllowed()) throw new Error("The mock payment gateway cannot be used in production");
  return mockGateway(env.APP_ORIGIN);
}
