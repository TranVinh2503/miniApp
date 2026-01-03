require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const emblemRoutes = require("./routes/emblemRoutes");
const emblemVariant = require("./routes/emblemVariant")
const layoutRoutes = require("./routes/layout");
const backgroundRoutes = require("./routes/background")
const jobRoutes = require("./routes/job")
const Emblem = require('./models/Emblem');
const app = express();

app.use(express.json());

// Kết nối MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    dbName: "assetsJob",
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Routes
app.use("/api/v1/logo/emblem", emblemRoutes);
app.use("/api/v1/logo/emblem/variant", emblemVariant);
app.use("/api/v1/logo/layout", layoutRoutes);
app.use("/api/v1/logo/background", backgroundRoutes);
app.use("/api/v1/logo/job", jobRoutes);


// Health check
app.get("/health", (req, res) => {
  res.json({ success: true, message: "API is running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
