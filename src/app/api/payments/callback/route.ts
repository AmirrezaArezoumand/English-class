import { NextResponse, type NextRequest } from "next/server";
import { settlePayment } from "@/features/payments/checkout";
import { getDb } from "@/lib/db";
import { getPaymentEnv } from "@/lib/env";
import { getGateway } from "@/services/payment";

/** Where the gateway sends the buyer back. The query is not trusted: the gateway is asked directly. */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const result = await settlePayment(
    { db: getDb(), gateway: getGateway },
    { authority: query.get("Authority") ?? "", canceled: query.get("Status") !== "OK" },
  );
  const target = new URL("/checkout/result", getPaymentEnv().APP_ORIGIN);
  if (result.orderId) target.searchParams.set("order", result.orderId);
  return NextResponse.redirect(target, 303);
}
