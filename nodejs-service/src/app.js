const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const { createVectorSearchIndex } = require("./services/vectorIndexService");

// Register the "open" listener BEFORE calling connectDB()
// so we never miss the event
mongoose.connection.once("open", async () => {
  console.log("🔗 MongoDB connection open — initializing vector search index...");
  await createVectorSearchIndex();
});

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Expense Tracker Node Service Running");
});

// ✅ ROUTES MUST BE BEFORE listen()
app.use("/api/logs", require("./routes/expenseRoutes"));
app.use("/api/activity", require("./routes/activityRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api/embeddings", require("./routes/embeddingRoutes"));
app.use("/api/search", require("./routes/searchRoutes"));

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
