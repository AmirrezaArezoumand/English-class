import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  S3Client,
  UploadPartCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export type StorageConfig = { endpoint: string; region: string; bucket: string; accessKey: string; secretKey: string };
export type UploadedPart = { partNumber: number; etag: string };

export function createClient(config: StorageConfig) {
  return new S3Client({
    endpoint: config.endpoint,
    region: config.region,
    forcePathStyle: true,
    credentials: { accessKeyId: config.accessKey, secretAccessKey: config.secretKey },
    // Many S3-compatible services reject the newer default checksums.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

export function createStorage(config: StorageConfig) {
  const client = createClient(config);
  const Bucket = config.bucket;
  return {
    async startUpload(Key: string, ContentType: string, partCount: number) {
      const { UploadId } = await client.send(new CreateMultipartUploadCommand({ Bucket, Key, ContentType }));
      if (!UploadId) throw new Error("Storage did not return an upload id");
      const urls = await Promise.all(
        Array.from({ length: partCount }, (_, i) =>
          getSignedUrl(client, new UploadPartCommand({ Bucket, Key, UploadId, PartNumber: i + 1 }), { expiresIn: 6 * 3600 }),
        ),
      );
      return { uploadId: UploadId, urls };
    },
    async completeUpload(Key: string, UploadId: string, parts: UploadedPart[]) {
      await client.send(
        new CompleteMultipartUploadCommand({
          Bucket, Key, UploadId,
          MultipartUpload: { Parts: parts.map((p) => ({ PartNumber: p.partNumber, ETag: p.etag })) },
        }),
      );
      const head = await client.send(new HeadObjectCommand({ Bucket, Key }));
      return { size: head.ContentLength ?? 0 };
    },
    /** Null when nothing is stored under the key. */
    async size(Key: string) {
      try {
        return (await client.send(new HeadObjectCommand({ Bucket, Key }))).ContentLength ?? 0;
      } catch {
        return null;
      }
    },
    async abortUpload(Key: string, UploadId: string) {
      await client.send(new AbortMultipartUploadCommand({ Bucket, Key, UploadId }));
    },
    async remove(Key: string) {
      await client.send(new DeleteObjectCommand({ Bucket, Key }));
    },
    /** A temporary link; the bucket itself stays private. */
    signedUrl(Key: string, expiresIn: number, downloadName?: string) {
      // A download name makes the browser save the file instead of showing it.
      const ResponseContentDisposition = downloadName && `attachment; filename="${downloadName}"`;
      return getSignedUrl(client, new GetObjectCommand({ Bucket, Key, ResponseContentDisposition }), { expiresIn });
    },
  };
}
