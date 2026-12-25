import { rm } from "node:fs/promises";

import { getLogger } from "#app/lib/request-context";

const failedCleanupDirectories = new Set<string>();

export async function cleanupUploadDirectory(directory: string): Promise<void> {
  try {
    await rm(directory, {
      recursive: true,
      force: true,
      maxRetries: 3,
      retryDelay: 100,
    });

    failedCleanupDirectories.delete(directory);
  } catch (error) {
    failedCleanupDirectories.add(directory);

    getLogger().error(
      {
        err: error,
        event: "media.temp.cleanup.failed",
        directory,
      },
      "Unable to clean temporary upload directory.",
    );
  }
}

export async function retryFailedUploadCleanups(limit: number): Promise<void> {
  const directories = Array.from(failedCleanupDirectories).slice(0, limit);

  for (const directory of directories) {
    await cleanupUploadDirectory(directory);
  }
}
