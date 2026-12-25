import { lstat, readdir, rm } from "node:fs/promises";
import { join } from "node:path";

import { getLogger } from "#app/lib/request-context";

import { MEDIA_TEMP_CONFIG } from "../media.constants.js";

import {
  mediaTempRoot,
  getMediaTempHostIdentifier,
  initializeMediaTempRoot,
} from "../utils/temp-directory.js";

const INSTANCE_DIRECTORY_PATTERN =
  /^([a-f0-9]{16})-([1-9]\d*)-([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/;

export function isMediaProcessAlive(pid: number): boolean {
  if (!Number.isSafeInteger(pid) || pid <= 0) return true;

  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ESRCH") return false;

    // Unknown or inaccessible processes are preserved.
    return true;
  }
}

async function recoverTemporaryUploads(): Promise<number> {
  const logger = getLogger();

  await initializeMediaTempRoot();

  const entries = await readdir(mediaTempRoot, { withFileTypes: true });
  const currentHost = getMediaTempHostIdentifier();

  let recovered = 0;
  let attempted = 0;

  for (const entry of entries) {
    if (attempted >= MEDIA_TEMP_CONFIG.RECOVERY_BATCH_SIZE) break;
    if (!entry.isDirectory() || entry.isSymbolicLink()) continue;

    const match = INSTANCE_DIRECTORY_PATTERN.exec(entry.name);
    if (!match) continue;

    const ownerHost = match[1];
    const ownerPid = Number(match[2]);

    // Never assume a remote host's process is dead.
    if (ownerHost !== currentHost) continue;
    if (isMediaProcessAlive(ownerPid)) continue;

    const directory = join(mediaTempRoot, entry.name);

    try {
      const stats = await lstat(directory);
      if (!stats.isDirectory() || stats.isSymbolicLink()) continue;

      const age = Date.now() - Math.max(stats.mtimeMs, stats.ctimeMs);
      if (age < MEDIA_TEMP_CONFIG.STALE_DIRECTORY_AGE_MS) continue;

      // Recheck ownership immediately before deletion.
      if (isMediaProcessAlive(ownerPid)) continue;
      attempted += 1;

      await rm(directory, {
        recursive: true,
        force: true,
        maxRetries: 3,
        retryDelay: 100,
      });

      recovered += 1;

      logger.info(
        {
          event: "media.temp.recovered",
          directory,
          ownerPid,
        },
        "Recovered stale temporary upload directory.",
      );
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        continue;
      }

      logger.error(
        {
          err: error,
          event: "media.temp.recovery.failed",
          directory,
        },
        "Temporary upload recovery failed.",
      );
    }
  }

  return recovered;
}

export default recoverTemporaryUploads;
