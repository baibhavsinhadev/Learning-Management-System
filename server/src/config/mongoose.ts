import mongoose from "mongoose";

mongoose.set("bufferCommands", true);
mongoose.set("bufferTimeoutMS", 10_000);

mongoose.set("sanitizeFilter", true);
mongoose.set("strictQuery", "throw");

export default mongoose;
