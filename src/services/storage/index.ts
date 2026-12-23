import "server-only";
import { getStorageEnv } from "@/lib/env";
import { createStorage } from "./s3";

export function getStorage() {
  const env = getStorageEnv();
  return createStorage({ endpoint: env.S3_ENDPOINT, region: env.S3_REGION, bucket: env.S3_BUCKET, accessKey: env.S3_ACCESS_KEY, secretKey: env.S3_SECRET_KEY });
}

/** Deleting old files must never block the database change that replaced them. */
export async function removeFiles(keys: (string | null)[]) {
  for (const key of keys) {
    if (!key) continue;
    try {
      await getStorage().remove(key);
    } catch (error) {
      console.error(`Could not delete ${key}`, error);
    }
  }
}
