import { randomUUID } from "node:crypto";
import type { PaymentGateway } from "./types.ts";

/** A stand-in bank page for development. It takes no money. */
export function mockGateway(origin: string): PaymentGateway {
  return {
    name: "mock",
    async start() {
      const authority = `MOCK-${randomUUID()}`;
      return { authority, redirectUrl: `${origin}/dev/gateway?authority=${authority}` };
    },
    async verify({ authority }) {
      return { paid: true, refId: authority.slice(-8).toUpperCase(), cardPan: null };
    },
  };
}
