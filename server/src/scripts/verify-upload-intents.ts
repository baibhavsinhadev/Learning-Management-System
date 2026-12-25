import "dotenv/config";

import assert from "node:assert/strict";

import mongoose from "#app/config/mongoose";

import { env } from "#app/config/env";
import { runInTransaction } from "#app/lib/transaction";

import {
  MEDIA_UPLOAD_PURPOSES,
  MEDIA_UPLOAD_INTENT_STATUSES,
} from "#app/modules/media/media.constants";

import { MediaUploadIntent } from "#app/modules/media/media-upload-intent.model";

import { reserveMediaUpload } from "#app/modules/media/services/index";

import {
  markMediaUploadUploaded,
  commitMediaUploadIntent,
  abandonMediaUploadIntent,
} from "#app/modules/media/media-upload-intent.repository";

async function main(): Promise<void> {
  if (env.NODE_ENV === "production") {
    throw new Error("Upload intent tests cannot run in production.");
  }

  const courseId = new mongoose.Types.ObjectId().toString();
  const instructorId = new mongoose.Types.ObjectId().toString();

  await mongoose.connect(env.MONGODB_URI);

  try {
    await MediaUploadIntent.init();

    const reservation = await reserveMediaUpload({
      courseId,
      instructorId,
      purpose: MEDIA_UPLOAD_PURPOSES.COURSE_THUMBNAIL,
    });

    const identity = {
      publicId: reservation.publicId,
      courseId,
      instructorId,
      purpose: MEDIA_UPLOAD_PURPOSES.COURSE_THUMBNAIL,
    };

    const pending = await MediaUploadIntent.findById(
      reservation.intentId,
    ).lean();

    assert.equal(pending?.status, MEDIA_UPLOAD_INTENT_STATUSES.PENDING);
    assert.equal(pending?.publicId, reservation.publicId);
    assert.equal(pending?.expiresAt, null);
    console.log("PASS: Upload intent reserved.");

    assert.equal(await markMediaUploadUploaded(reservation.intentId), true);
    console.log("PASS: Upload state updated.");

    // Verify mismatched asset identity cannot be committed.
    await runInTransaction(async (session) => {
      const committed = await commitMediaUploadIntent(
        reservation.intentId,
        session,
        { ...identity, publicId: `${identity.publicId}-incorrect` },
      );

      assert.equal(committed, false);
    });

    console.log("PASS: Mismatched asset identity cannot be committed.");

    // Verify transactional rollback.
    await assert.rejects(
      runInTransaction(async (session) => {
        const committed = await commitMediaUploadIntent(
          reservation.intentId,
          session,
          identity,
        );

        assert.equal(committed, true);
        throw new Error("Simulated rollback.");
      }),
      /Simulated rollback/,
    );

    const rolledBack = await MediaUploadIntent.findById(
      reservation.intentId,
    ).lean();

    assert.equal(rolledBack?.status, MEDIA_UPLOAD_INTENT_STATUSES.UPLOADED);
    assert.equal(rolledBack?.expiresAt, null);
    console.log("PASS: Intent commitment rolled back.");

    // Verify successful commitment.
    await runInTransaction(async (session) => {
      assert.equal(
        await commitMediaUploadIntent(reservation.intentId, session, identity),
        true,
      );
    });

    const committed = await MediaUploadIntent.findById(
      reservation.intentId,
    ).lean();

    assert.equal(committed?.status, MEDIA_UPLOAD_INTENT_STATUSES.COMMITTED);
    assert.ok(committed?.expiresAt);
    console.log("PASS: Intent committed.");

    // Committed intents cannot be abandoned.
    await runInTransaction(async (session) => {
      assert.equal(
        await abandonMediaUploadIntent(reservation.intentId, session),
        false,
      );
    });

    console.log("PASS: Committed intent cannot be abandoned.");

    const second = await reserveMediaUpload({
      courseId,
      instructorId,
      purpose: MEDIA_UPLOAD_PURPOSES.LECTURE_CREATION,
    });

    const secondIdentity = {
      publicId: second.publicId,
      courseId,
      instructorId,
      purpose: MEDIA_UPLOAD_PURPOSES.LECTURE_CREATION,
    };

    assert.notEqual(reservation.publicId, second.publicId);
    await markMediaUploadUploaded(second.intentId);

    await runInTransaction(async (session) => {
      assert.equal(
        await abandonMediaUploadIntent(second.intentId, session),
        true,
      );
    });

    await runInTransaction(async (session) => {
      assert.equal(
        await commitMediaUploadIntent(second.intentId, session, secondIdentity),
        false,
      );
    });

    console.log("PASS: Abandoned intent cannot be committed.");
    console.log("\nAll upload intent tests passed.");
  } finally {
    try {
      await MediaUploadIntent.deleteMany({ courseId, instructorId });
    } finally {
      await mongoose.disconnect();
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
