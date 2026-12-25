import { mkdir, mkdtemp, lstat } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { tmpdir, hostname } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";

import {
  MEDIA_TEMP_CONFIG,
  MEDIA_TEMP_DIRECTORY_PREFIX,
} from "../media.constants.js";

const hostIdentifier = createHash("sha256")
  .update(hostname())
  .digest("hex")
  .slice(0, 16);

const instanceIdentifier = randomUUID();

export const mediaTempRoot = join(tmpdir(), MEDIA_TEMP_CONFIG.ROOT_DIRECTORY);

export const mediaTempInstanceDirectory = join(
  mediaTempRoot,
  `${hostIdentifier}-${process.pid}-${instanceIdentifier}`,
);

export async function initializeMediaTempRoot(): Promise<void> {
  await mkdir(mediaTempRoot, { recursive: true, mode: 0o700 });

  const stats = await lstat(mediaTempRoot);
  if (!stats.isDirectory() || stats.isSymbolicLink()) {
    throw new Error("Invalid media temporary storage root.");
  }

  if (
    typeof process.getuid === "function" &&
    (stats.uid !== process.getuid() || (stats.mode & 0o077) !== 0)
  ) {
    throw new Error("Media temporary storage permissions are unsafe.");
  }
}

export async function initializeMediaTempStorage(): Promise<void> {
  await initializeMediaTempRoot();
  await mkdir(mediaTempInstanceDirectory, { recursive: true, mode: 0o700 });

  const stats = await lstat(mediaTempInstanceDirectory);
  if (!stats.isDirectory() || stats.isSymbolicLink()) {
    throw new Error("Invalid media instance directory.");
  }
}

export async function createMediaTempDirectory(): Promise<string> {
  await initializeMediaTempStorage();
  return mkdtemp(join(mediaTempInstanceDirectory, MEDIA_TEMP_DIRECTORY_PREFIX));
}

export function getMediaTempHostIdentifier(): string {
  return hostIdentifier;
}
