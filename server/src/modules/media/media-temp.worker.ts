import { getLogger } from "#app/lib/request-context";

import { MEDIA_TEMP_CONFIG } from "./media.constants.js";

import { retryFailedUploadCleanups } from "./utils/cleanup-file.js";

import recoverTemporaryUploads from "./services/recover-temp.service.js";

let timer: ReturnType<typeof setInterval> | null = null;
let activeRun: Promise<void> | null = null;

async function processMediaTempRecovery(): Promise<void> {
  await retryFailedUploadCleanups(MEDIA_TEMP_CONFIG.RECOVERY_BATCH_SIZE);

  const recovered = await recoverTemporaryUploads();
  if (recovered > 0) {
    getLogger().info(
      { event: "media.temp.recovery.completed", recovered },
      "Temporary file recovery completed.",
    );
  }
}

function tick(): void {
  if (activeRun) return;

  activeRun = processMediaTempRecovery()
    .catch((error: unknown) => {
      getLogger().error(
        { err: error, event: "media.temp.worker.failed" },
        "Temporary file recovery worker failed.",
      );
    })
    .finally(() => {
      activeRun = null;
    });
}

export function startMediaTempWorker(): void {
  if (timer || activeRun) return;

  timer = setInterval(tick, MEDIA_TEMP_CONFIG.RECOVERY_INTERVAL_MS);
  timer.unref();
  tick();

  getLogger().info(
    { event: "media.temp.worker.started" },
    "Temporary file recovery worker started.",
  );
}

export async function stopMediaTempWorker(): Promise<void> {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }

  await activeRun;

  getLogger().info(
    { event: "media.temp.worker.stopped" },
    "Temporary file recovery worker stopped.",
  );
}
