import { rm } from "node:fs/promises";

import { getLogger } from "#app/lib/request-context";

export async function cleanupUploadDirectory(directory: string): Promise<void> {
  try {
    await rm(directory, {
      recursive: true,
      force: true,
      maxRetries: 3,
      retryDelay: 100,
    });
  } catch (error) {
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
