require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { connectDB } = require("./config/db");
const { errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/auth.routes");
const publicRoutes = require("./routes/public.routes");
const appointmentRoutes = require("./routes/appointments.routes");
const consultantRoutes = require("./routes/consultant.routes");

const { startReminderWorker } = require("./workers/reminderWorker");

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.APP_URL || true, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/consultant", consultantRoutes);

app.use(errorHandler);

(async () => {
  await connectDB();
  startReminderWorker();

  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`✅ Server running on ${port}`));
})();
