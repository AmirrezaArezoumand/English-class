// Creates the bucket if needed and lets the site upload to it from the browser.
import { CreateBucketCommand, HeadBucketCommand, PutBucketCorsCommand, S3Client } from "@aws-sdk/client-s3";

try {
  process.loadEnvFile();
} catch {
  // Variables come from the environment.
}
const { S3_ENDPOINT, S3_REGION = "us-east-1", S3_BUCKET, S3_ACCESS_KEY, S3_SECRET_KEY, APP_ORIGIN = "http://localhost:3000" } = process.env;
const client = new S3Client({
  endpoint: S3_ENDPOINT,
  region: S3_REGION,
  forcePathStyle: true,
  credentials: { accessKeyId: S3_ACCESS_KEY, secretAccessKey: S3_SECRET_KEY },
  requestChecksumCalculation: "WHEN_REQUIRED",
});

try {
  await client.send(new HeadBucketCommand({ Bucket: S3_BUCKET }));
} catch {
  await client.send(new CreateBucketCommand({ Bucket: S3_BUCKET }));
}
await client.send(
  new PutBucketCorsCommand({
    Bucket: S3_BUCKET,
    CORSConfiguration: {
      CORSRules: [{ AllowedOrigins: [APP_ORIGIN], AllowedMethods: ["GET", "PUT"], AllowedHeaders: ["*"], ExposeHeaders: ["ETag"] }],
    },
  }),
);
console.log(`Bucket "${S3_BUCKET}" is ready for ${APP_ORIGIN}.`);
