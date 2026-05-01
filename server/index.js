import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 5001;

try {
  await connectDB();
  const app = createApp();

  app.listen(port, () => {
    console.log(`AppliFlow API running at http://localhost:${port}`);
  });
} catch (error) {
  console.error("Failed to start AppliFlow API:", error.message);
  process.exit(1);
}
