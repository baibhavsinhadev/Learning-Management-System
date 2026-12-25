import type { ClientSession } from "mongoose";

import mongoose from "#app/config/mongoose";

export async function runInTransaction<T>(
  operation: (session: ClientSession) => Promise<T>,
): Promise<T> {
  return mongoose.connection.transaction(operation, {
    readPreference: "primary",
    readConcern: { level: "snapshot" },
    writeConcern: { w: "majority" },
  });
}
