import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = new Map<string, { extension: string; signature: (bytes: Buffer) => boolean }>([
  ['image/jpeg', { extension: 'jpg', signature: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff }],
  ['image/png', { extension: 'png', signature: (b) => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) }],
  ['image/webp', { extension: 'webp', signature: (b) => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' }],
]);
const storageRoot = () => path.resolve(process.env.LISTING_IMAGE_DIR || path.join(process.cwd(), '.data', 'listing-images'));

export function validateImage(bytes: Buffer, claimedType: string) {
  const format = IMAGE_TYPES.get(claimedType);
  if (!format || bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES || !format.signature(bytes)) return null;
  return { contentType: claimedType, extension: format.extension };
}

export async function saveListingImage(bytes: Buffer, contentType: string) {
  const format = validateImage(bytes, contentType);
  if (!format) throw new Error('Unsupported or invalid image. Use JPEG, PNG or WebP up to 5 MB.');
  const key = `${randomUUID()}.${format.extension}`;
  const root = storageRoot();
  await mkdir(root, { recursive: true });
  const temporary = path.join(root, `${key}.tmp`);
  await writeFile(temporary, bytes, { flag: 'wx' });
  await rename(temporary, path.join(root, key));
  return { storageKey: key, contentType: format.contentType, byteSize: bytes.length };
}

export async function readListingImage(storageKey: string) {
  if (!/^[\da-f-]+\.(jpg|png|webp)$/.test(storageKey)) throw new Error('Invalid image key.');
  return readFile(path.join(storageRoot(), storageKey));
}

export async function removeListingImage(storageKey: string) {
  if (!/^[\da-f-]+\.(jpg|png|webp)$/.test(storageKey)) return;
  await rm(path.join(storageRoot(), storageKey), { force: true });
}
