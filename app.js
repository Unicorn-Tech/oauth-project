const express = require("express");
const cookieParser = require("cookie-parser");
const env = require("./config/env");
const authRoutes = require("./routes/auth.routes");
const errorMiddleware = require("./middleware/error.middleware");
const { sequelize } = require("./models");
const { ensureDatabaseExists } = require("./config/db-init");

const app = express();
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/auth", authRoutes);

// Error handler
app.use(errorMiddleware);

async function start() {
  try {
    await sequelize.authenticate();
  } catch (err) {
    // If DB doesn't exist yet, create it and retry.
    if (err?.original?.code === "ER_BAD_DB_ERROR") {
      await ensureDatabaseExists();
      await sequelize.authenticate();
    } else {
      throw err;
    }
  }
  await sequelize.sync();

  app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
