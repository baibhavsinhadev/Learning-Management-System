import "dotenv/config";

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import mongoose from "#app/config/mongoose";

import { env } from "#app/config/env";
import { runInTransaction } from "#app/lib/transaction";

import {
  MEDIA_UPLOAD_PURPOSES,
  MEDIA_UPLOAD_INTENT_STATUSES,
  MEDIA_UPLOAD_INTENT_CONFIG,
} from "#app/modules/media/media.constants";

import { MediaUploadIntent } from "#app/modules/media/media-upload-intent.model";

import {
  abandonExpiredMediaUploadIntent,
  claimMediaUploadReconciliation,
  completeMediaUploadReconciliation,
  retryMediaUploadReconciliation,
  markMediaUploadUploaded,
  commitMediaUploadIntent,
} from "#app/modules/media/media-upload-intent.repository";

import { reserveMediaUpload } from "#app/modules/media/services/index";

async function main(): Promise<void> {
  if (env.NODE_ENV === "production") {
    throw new Error("Reconciliation tests cannot run in production.");
  }

  const databaseName = `gs_rc_${randomUUID().replaceAll("-", "")}`;
  const courseId = new mongoose.Types.ObjectId().toString();
  const instructorId = new mongoose.Types.ObjectId().toString();

  await mongoose.connect(env.MONGODB_URI, {
    dbName: databaseName,
  });

  try {
    await MediaUploadIntent.init();

    const input = {
      courseId,
      instructorId,
      purpose: MEDIA_UPLOAD_PURPOSES.COURSE_THUMBNAIL,
    };

    const expired = await reserveMediaUpload(input);
    const active = await reserveMediaUpload(input);
    const committed = await reserveMediaUpload(input);

    await markMediaUploadUploaded(committed.intentId);

    await runInTransaction(async (session) => {
      assert.equal(
        await commitMediaUploadIntent(committed.intentId, session, {
          ...input,
          publicId: committed.publicId,
        }),
        true,
      );
    });

    // Expire only the disposable test reservation.

    await MediaUploadIntent.updateOne(
      {
        _id: expired.intentId,
      },
      {
        $set: {
          leaseExpiresAt: new Date(
            Date.now() -
              MEDIA_UPLOAD_INTENT_CONFIG.RECONCILIATION_GRACE_PERIOD_MS -
              60_000,
          ),
        },
      },
    );

    assert.equal(await abandonExpiredMediaUploadIntent(), true);
    assert.equal(await abandonExpiredMediaUploadIntent(), false);

    const abandoned = await MediaUploadIntent.findById(expired.intentId).lean();
    assert.equal(abandoned?.status, MEDIA_UPLOAD_INTENT_STATUSES.ABANDONED);
    console.log("PASS: Expired intent abandoned.");

    const activeIntent = await MediaUploadIntent.findById(
      active.intentId,
    ).lean();

    assert.equal(activeIntent?.status, MEDIA_UPLOAD_INTENT_STATUSES.PENDING);
    console.log("PASS: Active intent protected.");

    const committedIntent = await MediaUploadIntent.findById(
      committed.intentId,
    ).lean();

    assert.equal(
      committedIntent?.status,
      MEDIA_UPLOAD_INTENT_STATUSES.COMMITTED,
    );

    console.log("PASS: Committed intent protected.");

    // Verify concurrent claims.
    const claims = await Promise.all([
      claimMediaUploadReconciliation(),
      claimMediaUploadReconciliation(),
    ]);

    const first = claims.find((claim) => claim !== null);
    assert.ok(first);
    assert.equal(claims.filter(Boolean).length, 1);
    assert.equal(first._id.toString(), expired.intentId);
    console.log("PASS: Exclusive worker claim.");

    // Simulate a failed cleanup attempt.
    assert.equal(
      await retryMediaUploadReconciliation(
        first,
        "Simulated Cloudinary failure.",
      ),
      true,
    );

    assert.equal(await claimMediaUploadReconciliation(), null);
    console.log("PASS: Retry delay enforced.");

    // Make the retry immediately eligible.
    await MediaUploadIntent.updateOne(
      { _id: expired.intentId },
      { $set: { nextReconciliationAt: new Date(0) } },
    );

    const second = await claimMediaUploadReconciliation();
    assert.ok(second);

    assert.notEqual(
      first.reconciliationLockToken,
      second.reconciliationLockToken,
    );

    assert.equal(await completeMediaUploadReconciliation(first), false);
    console.log("PASS: Stale lock token rejected.");

    assert.equal(await completeMediaUploadReconciliation(second), true);

    const reconciled = await MediaUploadIntent.findById(
      expired.intentId,
    ).lean();

    assert.equal(reconciled?.status, MEDIA_UPLOAD_INTENT_STATUSES.ABANDONED);
    assert.ok(reconciled?.cleanedAt);
    assert.ok(reconciled?.nextReconciliationAt);
    assert.equal(reconciled?.expiresAt, null);
    console.log("PASS: Reconciled intent retained for rechecking.");

    // Verify future rechecking.
    await MediaUploadIntent.updateOne(
      { _id: expired.intentId },
      { $set: { nextReconciliationAt: new Date(0) } },
    );

    const recheck = await claimMediaUploadReconciliation();
    assert.ok(recheck);
    assert.equal(recheck._id.toString(), expired.intentId);
    console.log("PASS: Abandoned intent recheck.");

    // Simulate a worker crash and expired lock.
    await MediaUploadIntent.updateOne(
      { _id: expired.intentId },
      { $set: { reconciliationLockedUntil: new Date(0) } },
    );

    const recovered = await claimMediaUploadReconciliation();
    assert.ok(recovered);

    assert.notEqual(
      recovered.reconciliationLockToken,
      recheck.reconciliationLockToken,
    );

    console.log("PASS: Expired worker lock recovered.");

    // An abandoned upload must never be committed.
    await runInTransaction(async (session) => {
      assert.equal(
        await commitMediaUploadIntent(expired.intentId, session, {
          ...input,
          publicId: expired.publicId,
        }),
        false,
      );
    });

    console.log("PASS: Abandoned intent cannot be committed.");
    console.log("\nAll reconciliation repository tests passed.");
  } finally {
    try {
      if (mongoose.connection.name === databaseName) {
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);

  process.exitCode = 1;
});
