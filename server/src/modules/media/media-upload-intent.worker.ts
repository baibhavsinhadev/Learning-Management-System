import { getLogger } from "#app/lib/request-context";

import { MEDIA_UPLOAD_INTENT_CONFIG } from "./media.constants.js";

import {
  abandonExpiredMediaUploadIntent,
  claimMediaUploadReconciliation,
} from "./media-upload-intent.repository.js";

import reconcileMediaUpload from "./services/reconcile-upload.service.js";

let timer: ReturnType<typeof setInterval> | null = null;
let activeRun: Promise<void> | null = null;
let stopping = false;

export async function processMediaUploadReconciliation(): Promise<void> {
  const batchSize = MEDIA_UPLOAD_INTENT_CONFIG.RECONCILIATION_BATCH_SIZE;

  // Phase 1: Prevent expired uploads from being attached.
  for (let index = 0; index < batchSize; index += 1) {
    if (stopping) break;

    const abandoned = await abandonExpiredMediaUploadIntent();
    if (!abandoned) break;
  }

  // Phase 2: Reconcile abandoned Cloudinary assets.
  for (let index = 0; index < batchSize; index += 1) {
    if (stopping) break;

    const intent = await claimMediaUploadReconciliation();
    if (!intent) break;

    await reconcileMediaUpload(intent);
  }
}

function tick(): void {
  if (activeRun || stopping) return;

  activeRun = processMediaUploadReconciliation()
    .catch((error: unknown) => {
      getLogger().error(
        { err: error, event: "media.upload.reconciliation.worker.failed" },
        "Upload reconciliation worker failed.",
      );
    })
    .finally(() => {
      activeRun = null;
    });
}

export function startMediaUploadReconciliationWorker(): void {
  if (timer || activeRun) return;
  stopping = false;

  timer = setInterval(
    tick,
    MEDIA_UPLOAD_INTENT_CONFIG.RECONCILIATION_INTERVAL_MS,
  );

  timer.unref();
  tick();

  getLogger().info(
    { event: "media.upload.reconciliation.worker.started" },
    "Upload reconciliation worker started.",
  );
}

export async function stopMediaUploadReconciliationWorker(): Promise<void> {
  stopping = true;

  if (timer) {
    clearInterval(timer);
    timer = null;
  }

  await activeRun;

  getLogger().info(
    { event: "media.upload.reconciliation.worker.stopped" },
    "Upload reconciliation worker stopped.",
  );
}
