import "dotenv/config";

import assert from "node:assert/strict";

import { getCloudinary, isCloudinaryConfigured } from "#app/config/cloudinary";

async function main(): Promise<void> {
  assert.equal(
    isCloudinaryConfigured,
    true,
    "Cloudinary credentials are missing.",
  );

  console.log("PASS: Cloudinary configuration loaded.");

  const cloudinary = getCloudinary();

  const response = await cloudinary.api.ping();

  assert.equal(response.status, "ok");

  console.log("PASS: Cloudinary connection successful.");

  console.log("\nAll Cloudinary connection tests passed.");
}

main().catch((error: unknown) => {
  console.error(error);

  process.exitCode = 1;
});
