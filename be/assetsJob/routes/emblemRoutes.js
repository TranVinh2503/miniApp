const express = require("express");
const router = express.Router();
const Emblem = require("../models/Emblem");

// GET /api/v1/logo/emblem/search
router.get("/search", async (req, res) => {
  try {
    const { keyword } = req.query;

    let query = {};
    if (keyword) {
      const keywords = Array.isArray(keyword)
        ? keyword
        : keyword.split(",").map((k) => k.trim());

      // So khớp chính xác, không phân biệt hoa thường
      query = {
        $or: keywords.map((k) => ({
          type: { $regex: `^${k}$`, $options: "i" },
        })),
      };
    }

    const emblems = await Emblem.find(query);

    // ✅ Loại bỏ trùng lặp theo URL
    const uniqueResults = Array.from(
      new Map(
        emblems.map((item) => [
          item.url,
          {
            uid: item.uid,
            type: item.type,
            category: item.category,
            url: item.url,
          },
        ])
      ).values()
    );

    res.json({ results: uniqueResults, state: "getEmblem" });
  } catch (error) {
    console.error("Error fetching emblems:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});


// GET /api/v1/logo/emblem/all
router.get("/all", async (req, res) => {
  try {
    const emblems = await Emblem.find({});
    console.log("Tổng số bản ghi:", emblems.length);
    res.json(emblems);
  } catch (error) {
    console.error("Error fetching all emblems:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

module.exports = router;
