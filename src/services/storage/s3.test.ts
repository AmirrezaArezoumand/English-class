import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { CreateBucketCommand } from "@aws-sdk/client-s3";
import { createClient, createStorage } from "./s3.ts";

const endpoint = process.env.TEST_S3_ENDPOINT;

describe("storage (needs TEST_S3_ENDPOINT)", { skip: !endpoint }, () => {
  const config = { endpoint: endpoint ?? "", region: "us-east-1", bucket: "test-bucket", accessKey: "test", secretKey: "testtest" };

  test("multipart upload through signed links, private read, delete", async () => {
    await createClient(config).send(new CreateBucketCommand({ Bucket: config.bucket })).catch(() => {});
    const storage = createStorage(config);
    const data = Buffer.alloc(6 * 1024 * 1024, 7);
    const { uploadId, urls } = await storage.startUpload("videos/a.mp4", "video/mp4", 1);
    const response = await fetch(urls[0], { method: "PUT", body: data });
    assert.equal(response.status, 200);
    const etag = response.headers.get("etag") ?? "";
    assert.deepEqual(await storage.completeUpload("videos/a.mp4", uploadId, [{ partNumber: 1, etag }]), { size: data.length });

    const part = await fetch(await storage.signedUrl("videos/a.mp4", 60), { headers: { range: "bytes=0-9" } });
    assert.equal(part.status, 206);
    await storage.remove("videos/a.mp4");
    assert.equal((await fetch(await storage.signedUrl("videos/a.mp4", 60))).status, 404);
  });
});
