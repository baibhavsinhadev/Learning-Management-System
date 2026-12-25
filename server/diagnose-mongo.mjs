import mongoose from "mongoose";

try {
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log("MongoDB connected successfully.");
} catch (error) {
  console.log("Error:", error.name);
  console.log("Message:", error.message);

  for (const [host, server] of error.reason?.servers ?? []) {
    console.log({
      host,
      type: server.type,
      error: server.error?.message,
      code: server.error?.code,
      cause: server.error?.cause?.message,
    });
  }
} finally {
  await mongoose.disconnect();
}
