import app from "./app.js";
import { env } from "#app/config/env";

app.listen(env.PORT, () => {
  console.log(`GreatSkills API is running at http://localhost:${env.PORT}`);
});
