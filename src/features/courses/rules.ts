import { toEnglishDigits } from "../auth/phone.ts";

export const MB = 1024 * 1024;
export const PART_SIZE = 10 * MB;

export const UPLOAD_KINDS = {
  video: { types: { "video/mp4": "mp4" }, maxBytes: 2048 * MB },
  cover: { types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }, maxBytes: 5 * MB },
  post: { types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }, maxBytes: 5 * MB },
  hero: { types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }, maxBytes: 5 * MB },
  resource: {
    types: {
      "application/pdf": "pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
      "application/zip": "zip",
      "application/x-zip-compressed": "zip",
      "audio/mpeg": "mp3",
    },
    maxBytes: 100 * MB,
  },
  submission: {
    types: {
      "application/pdf": "pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
      "image/jpeg": "jpg",
      "image/png": "png",
      "audio/mpeg": "mp3",
      "audio/mp4": "m4a",
      "audio/x-m4a": "m4a",
    },
    maxBytes: 20 * MB,
  },
} as const;
export type UploadKind = keyof typeof UPLOAD_KINDS;

export function checkUpload(kind: UploadKind, type: string, size: number) {
  const rule = UPLOAD_KINDS[kind];
  const extension = (rule.types as Record<string, string>)[type];
  if (!extension || !Number.isInteger(size) || size <= 0 || size > rule.maxBytes) return null;
  return { extension, partCount: Math.ceil(size / PART_SIZE) };
}

export function canWatch(input: {
  isAdmin: boolean;
  isEnrolled: boolean;
  isFreeLesson: boolean;
  courseStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}): boolean {
  if (input.isAdmin) return true;
  if (input.courseStatus === "DRAFT") return false;
  // Archived courses stay available to the people who already have them.
  if (input.isEnrolled) return true;
  return input.isFreeLesson && input.courseStatus === "PUBLISHED";
}

/** Reads a toman amount typed with any digits and returns rial, or null. */
export function tomanToRial(input: string): bigint | null {
  const digits = toEnglishDigits(input).replace(/[,٬\s]/g, "");
  return /^\d{1,11}$/.test(digits) ? BigInt(digits) * 10n : null;
}
