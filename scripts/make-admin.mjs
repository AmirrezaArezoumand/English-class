// Usage: npm run make-admin -- 09121234567   (the user must have signed in once)
import pg from "pg";
import { normalizePhone } from "../src/features/auth/phone.ts";

try {
  process.loadEnvFile();
} catch {
  // Variables come from the environment.
}

const phone = normalizePhone(process.argv[2] ?? "");
if (!phone) {
  console.error("Enter a valid mobile number, e.g. 09121234567");
  process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rowCount } = await client.query(`UPDATE "User" SET role = 'ADMIN' WHERE phone = $1`, [phone]);
await client.end();
console.log(rowCount ? `${phone} is now an admin.` : `No user with ${phone}. Sign in on the site first.`);
process.exit(rowCount ? 0 : 1);
