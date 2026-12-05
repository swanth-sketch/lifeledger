import express from "express";
import cors from "cors";
import "dotenv/config";
import recordRoutes from "./routes/record.routes.js";

import dashboardRoutes from "./routes/dashboard.routes.js";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/dashboard", dashboardRoutes);


// Start server
app.listen(PORT, () => {
  console.log(`LifeLedger API running on port ${PORT}`);
});