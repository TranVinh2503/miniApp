const express = require("express");
const router = express.Router();
const Variant = require("../models/Variant");

// ✅ GET /api/v1/logo/emblem/variant/search
router.get("/search", async (req, res) => {
  try {
    const { emblemId } = req.query;

    // Nếu người dùng truyền emblemId dạng mảng hoặc chuỗi
    const emblemIds = Array.isArray(emblemId)
      ? emblemId
      : emblemId
      ? emblemId.split(",").map((id) => id.trim())
      : [];

    // Nếu không có emblemId, trả về lỗi hoặc danh sách rỗng
    if (emblemIds.length === 0) {
      return res.status(400).json({ message: "Missing emblemId parameter" });
    }

    // Truy vấn MongoDB để lấy các biến thể của emblemIds
    const variants = await Variant.find({ emblem_id: { $in: emblemIds } });

    // Tạo mảng kết quả (lọc trùng url)
    const uniqueMap = new Map();

    for (const v of variants) {
      if (!uniqueMap.has(v.url)) {
        uniqueMap.set(v.url, {
          variantID: v.variantID,
          url: v.url,
          name: v.name,
        });
      }
    }

    // Trả về đúng format (chỉ giữ các url duy nhất)
    const results = Array.from(uniqueMap.values());

    console.log(results);

    res.json({
      emblemId: emblemIds.join(","),
      results,
      state: "getVariant",
    });
  } catch (error) {
    console.error("❌ Error fetching emblem variants:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// GET /api/v1/logo/emblem/variant/all
router.get("/all", async (req, res) => {
  try {
    const variants = await Variant.find({});
    console.log("Tổng số bản ghi:", variants.length);
    res.json(variants);
  } catch (error) {
    console.error("Error fetching all variant:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

module.exports = router;
