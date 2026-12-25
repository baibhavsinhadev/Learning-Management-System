import assert from "node:assert/strict";

import { access, mkdir, writeFile, rm, lstat } from "node:fs/promises";

import { randomUUID } from "node:crypto";
import { join, dirname } from "node:path";

import {
  createMediaTempDirectory,
  mediaTempInstanceDirectory,
  mediaTempRoot,
} from "#app/modules/media/utils/temp-directory";

import { cleanupUploadDirectory } from "#app/modules/media/utils/cleanup-file";

import { isMediaProcessAlive } from "#app/modules/media/services/recover-temp.service";

async function main(): Promise<void> {
  const first = await createMediaTempDirectory();
  const second = await createMediaTempDirectory();

  try {
    assert.notEqual(first, second);
    assert.equal(dirname(first), mediaTempInstanceDirectory);
    assert.equal(dirname(second), mediaTempInstanceDirectory);
    console.log("PASS: Unique process-owned upload directories.");

    const stats = await lstat(first);

    assert.ok(stats.isDirectory());
    assert.equal(stats.isSymbolicLink(), false);
    console.log("PASS: Valid temporary directory.");

    const file = join(first, "test-upload");

    await writeFile(file, "GreatSkills test upload");
    await access(file);
    console.log("PASS: Temporary file creation.");

    assert.equal(isMediaProcessAlive(process.pid), true);
    console.log("PASS: Active process detected.");

    await cleanupUploadDirectory(first);
    await assert.rejects(access(first), { code: "ENOENT" });
    console.log("PASS: Normal temporary directory cleanup.");

    await cleanupUploadDirectory(first);
    console.log("PASS: Idempotent directory cleanup.");

    await access(second);
    console.log("PASS: Other upload directory preserved.");

    const nested = join(second, randomUUID());

    await mkdir(nested);
    await writeFile(join(nested, "nested-file"), "Temporary test content");
    await cleanupUploadDirectory(second);
    await assert.rejects(access(second), { code: "ENOENT" });
    console.log("PASS: Recursive temporary directory cleanup.");

    await access(mediaTempRoot);
    console.log("PASS: Application storage root preserved.");
    console.log("\nAll temporary storage tests passed.");
  } finally {
    await cleanupUploadDirectory(first);
    await cleanupUploadDirectory(second);
    await rm(mediaTempInstanceDirectory, { recursive: true, force: true });
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
