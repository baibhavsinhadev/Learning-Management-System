import { getLogger } from "#app/lib/request-context";

import { isCourseMediaReferenced } from "#app/modules/courses/course.repository";

import { MEDIA_CLEANUP_CONFIG } from "./media.constants.js";

import {
  claimMediaCleanupJob,
  completeMediaCleanupJob,
  retryMediaCleanupJob,
} from "./media-cleanup.repository.js";

import { deleteMedia } from "./services/index.js";

let timer: ReturnType<typeof setInterval> | null = null;
let activeRun: Promise<void> | null = null;

export async function processMediaCleanupQueue(): Promise<void> {
  const logger = getLogger();

  for (let index = 0; index < MEDIA_CLEANUP_CONFIG.BATCH_SIZE; index += 1) {
    const job = await claimMediaCleanupJob();
    if (!job) break;

    try {
      const referenced = await isCourseMediaReferenced(job.publicId);
      if (referenced) {
        await retryMediaCleanupJob(
          job,
          "Asset is still referenced by a course.",
        );

        continue;
      }

      await deleteMedia({
        publicId: job.publicId,
        resourceType: job.resourceType,
        deliveryType: job.deliveryType,
      });

      await completeMediaCleanupJob(job);

      logger.info(
        {
          event: "media.cleanup.completed",
          publicId: job.publicId,
          attempts: job.attempts,
        },
        "Media cleanup completed.",
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown media cleanup error.";

      await retryMediaCleanupJob(job, message);

      logger.error(
        {
          err: error,
          event: "media.cleanup.failed",
          publicId: job.publicId,
          attempts: job.attempts,
        },
        "Media cleanup attempt failed.",
      );
    }
  }
}

function tick(): void {
  if (activeRun) return;

  activeRun = processMediaCleanupQueue()
    .catch((error: unknown) => {
      getLogger().error(
        { err: error, event: "media.cleanup.worker.failed" },
        "Media cleanup worker failed.",
      );
    })
    .finally(() => {
      activeRun = null;
    });
}

export function startMediaCleanupWorker(): void {
  if (timer) return;

  timer = setInterval(tick, MEDIA_CLEANUP_CONFIG.POLL_INTERVAL_MS);
  timer.unref();
  tick();

  getLogger().info(
    { event: "media.cleanup.worker.started" },
    "Media cleanup worker started.",
  );
}

export async function stopMediaCleanupWorker(): Promise<void> {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }

  await activeRun;
}
