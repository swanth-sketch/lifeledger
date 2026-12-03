
import express from "express";
import cors from "cors";
import "dotenv/config";

import healthRoutes from "./routes/health.routes.js";

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/health", healthRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`LifeLedger API running on port ${PORT}`);
});
