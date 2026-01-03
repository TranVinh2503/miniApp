const express = require("express");
const router = express.Router();
const Background = require("../models/Background"); // Model Background

// GET /api/v1/logo/background/search
router.get("/search", async (req, res) => {
  try {
    // Lấy toàn bộ dữ liệu background từ MongoDB
    const backgrounds = await Background.find();

    // Map lại theo format yêu cầu trong spec
    const results = backgrounds.map((item) => ({
      backgroundID: item.uid || item._id.toString(),
      backgroundURL: item.url,
    }));

    res.json({ results,state:"getBackground" });
  } catch (error) {
    console.error("Error fetching backgrounds:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

module.exports = router;
