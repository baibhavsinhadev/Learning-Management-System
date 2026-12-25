import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  createMediaTempDirectory,
  mediaTempInstanceDirectory,
} from "#app/modules/media/utils/temp-directory";

async function main(): Promise<void> {
  const directory = await createMediaTempDirectory();

  await writeFile(
    join(directory, "orphan-test-file"),
    "Disposable orphan recovery test.",
  );

  console.log({
    pid: process.pid,
    directory,
    instanceDirectory: mediaTempInstanceDirectory,
  });

  console.log("Test process exiting without temporary file cleanup.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
