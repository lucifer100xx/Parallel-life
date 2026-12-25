import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

function isS3Configured(): boolean {
  return Boolean(
    process.env.S3_BUCKET &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY
  );
}

function getS3Client(): S3Client {
  return new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID!,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
    },
    forcePathStyle: Boolean(process.env.S3_ENDPOINT),
  });
}

export function detectImageMimeFromMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export function validateImageUpload(buffer: Buffer, declaredMime: string): {
  valid: boolean;
  detectedMime?: string;
  error?: string;
} {
  if (buffer.length === 0) {
    return { valid: false, error: "File is empty." };
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return { valid: false, error: "File exceeds maximum allowed size of 5 MB." };
  }
  if (!ALLOWED_MIME_TYPES.has(declaredMime)) {
    return { valid: false, error: "Unsupported file type. Only JPEG, PNG, and WebP images are allowed." };
  }
  const detected = detectImageMimeFromMagicBytes(buffer);
  if (!detected || !ALLOWED_MIME_TYPES.has(detected)) {
    return { valid: false, error: "File content does not match a valid image signature." };
  }
  return { valid: true, detectedMime: detected };
}

export async function storeMediaBuffer(
  buffer: Buffer,
  mimeType: string
): Promise<{ storageKey: string; provider: "LOCAL" | "S3" }> {
  const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
  const storageKey = `${crypto.randomBytes(16).toString("hex")}.${ext}`;

  if (isS3Configured()) {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: storageKey,
        Body: buffer,
        ContentType: mimeType,
      })
    );
    return { storageKey, provider: "S3" };
  }

  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const target = path.join(LOCAL_UPLOAD_DIR, path.basename(storageKey));
  await fs.writeFile(target, buffer);
  return { storageKey, provider: "LOCAL" };
}

export async function readMediaBuffer(
  storageKey: string,
  provider: "LOCAL" | "S3"
): Promise<Buffer | null> {
  const safeKey = path.basename(storageKey);
  if (provider === "S3" && isS3Configured()) {
    const client = getS3Client();
    const res = await client.send(
      new GetObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: safeKey })
    );
    if (!res.Body) return null;
    const chunks: Uint8Array[] = [];
    for await (const chunk of res.Body as AsyncIterable<Uint8Array>) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }
  try {
    return await fs.readFile(path.join(LOCAL_UPLOAD_DIR, safeKey));
  } catch {
    return null;
  }
}

export async function deleteMediaBuffer(
  storageKey: string,
  provider: "LOCAL" | "S3"
): Promise<void> {
  const safeKey = path.basename(storageKey);
  if (provider === "S3" && isS3Configured()) {
    const client = getS3Client();
    await client.send(
      new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: safeKey })
    );
    return;
  }
  await fs.unlink(path.join(LOCAL_UPLOAD_DIR, safeKey)).catch(() => {});
}
