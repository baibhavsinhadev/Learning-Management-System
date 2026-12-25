import "dotenv/config";

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import mongoose from "#app/config/mongoose";

import { env } from "#app/config/env";
import { runInTransaction } from "#app/lib/transaction";

async function main(): Promise<void> {
  if (env.NODE_ENV === "production") {
    throw new Error("Transaction tests cannot run in production.");
  }

  const databaseName = `gs_tx_${randomUUID().replaceAll("-", "")}`;

  await mongoose.connect(env.MONGODB_URI, {
    dbName: databaseName,
  });

  try {
    const db = mongoose.connection.db;

    if (!db) {
      throw new Error("MongoDB database connection is unavailable.");
    }

    const courses = await db.createCollection<{
      name: string;
      thumbnail: string;
    }>("transaction_courses");

    const cleanupJobs = await db.createCollection<{
      publicId: string;
      status: string;
    }>("transaction_cleanup_jobs");

    const course = await courses.insertOne({
      name: "Transaction Test Course",
      thumbnail: "thumbnail-a",
    });

    // Test 1: Successful transaction.

    await runInTransaction(async (session) => {
      await courses.updateOne(
        { _id: course.insertedId },
        {
          $set: {
            thumbnail: "thumbnail-b",
          },
        },
        { session },
      );

      await cleanupJobs.insertOne(
        {
          publicId: "thumbnail-a",
          status: "pending",
        },
        { session },
      );
    });

    const committedCourse = await courses.findOne({
      _id: course.insertedId,
    });

    assert.equal(committedCourse?.thumbnail, "thumbnail-b");

    assert.equal(await cleanupJobs.countDocuments(), 1);

    console.log("PASS: Transaction committed successfully.");

    // Test 2: Transaction rollback.

    await assert.rejects(
      runInTransaction(async (session) => {
        await courses.updateOne(
          { _id: course.insertedId },
          {
            $set: {
              thumbnail: "thumbnail-c",
            },
          },
          { session },
        );

        await cleanupJobs.insertOne(
          {
            publicId: "thumbnail-b",
            status: "pending",
          },
          { session },
        );

        throw new Error("Simulated transaction failure.");
      }),

      /Simulated transaction failure/,
    );

    const rolledBackCourse = await courses.findOne({
      _id: course.insertedId,
    });

    assert.equal(rolledBackCourse?.thumbnail, "thumbnail-b");

    assert.equal(await cleanupJobs.countDocuments(), 1);

    console.log("PASS: Course mutation rolled back.");

    console.log("PASS: Cleanup job insertion rolled back.");

    // Test 3: Verify callback return value.

    const result = await runInTransaction(async (session) => {
      return courses.findOne({ _id: course.insertedId }, { session });
    });

    assert.equal(result?.thumbnail, "thumbnail-b");

    console.log("PASS: Transaction result returned correctly.");

    console.log("\nAll MongoDB transaction tests passed.");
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
