import assert from "node:assert/strict";
import { test } from "node:test";
import { securityHeaders } from "./security-headers.ts";

test("security headers allow only the configured storage", () => {
  const headers = securityHeaders({ nonce: "abc", appOrigin: "https://example.ir", storageEndpoint: "https://s3.example.ir/path", dev: false });
  const csp = headers["Content-Security-Policy"];
  assert.match(csp, /script-src 'self' 'nonce-abc' 'strict-dynamic';/);
  assert.match(csp, /connect-src 'self' https:\/\/s3\.example\.ir;/);
  assert.doesNotMatch(csp, /unsafe-eval/);
  assert.ok(headers["Strict-Transport-Security"]);
});

test("plain http (local use) gets no upgrade or HSTS", () => {
  const headers = securityHeaders({ nonce: "a", appOrigin: "http://localhost:3000", dev: true });
  assert.doesNotMatch(headers["Content-Security-Policy"], /upgrade-insecure/);
  assert.equal(headers["Strict-Transport-Security"], undefined);
});
