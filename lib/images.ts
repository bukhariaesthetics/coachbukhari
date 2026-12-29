import "server-only";
import { randomUUID } from "node:crypto";

const TYPES: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": { ext: "png", magic: (b) => b.subarray(1, 4).toString() === "PNG" },
  "image/webp": { ext: "webp", magic: (b) => b.subarray(8, 12).toString() === "WEBP" },
};
export const MAX_IMAGE = 4 * 1024 * 1024;

/** Checks the real file contents, not just the name, and returns bytes plus a fresh path. */
export async function readImage(file: FormDataEntryValue | null, folder: string) {
  if (!(file instanceof File) || !file.size) return null;
  if (file.size > MAX_IMAGE) throw new Error("That image is over 4 MB. Please use a smaller one.");
  const buf = Buffer.from(await file.arrayBuffer());
  const type = TYPES[file.type];
  if (!type?.magic(buf)) throw new Error("Upload a JPG, PNG or WebP image.");
  return { buf, type: file.type, path: `${folder}/${randomUUID()}.${type.ext}` };
}
