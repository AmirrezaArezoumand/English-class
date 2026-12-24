export type StartInput = { amountRial: bigint; description: string; callbackUrl: string; mobile: string; orderId: string };
export type VerifyOutcome = { paid: true; refId: string; cardPan: string | null } | { paid: false };

export interface PaymentGateway {
  name: string;
  /** Registers the payment and returns where to send the buyer. */
  start(input: StartInput): Promise<{ authority: string; redirectUrl: string }>;
  /** Asks the gateway whether money was taken. Throws when it cannot be reached, so the caller can retry later. */
  verify(input: { authority: string; amountRial: bigint }): Promise<VerifyOutcome>;
}
