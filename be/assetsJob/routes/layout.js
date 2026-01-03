const express = require("express");
const router = express.Router();
const Category = require("../models/Category");
const Layout = require("../models/Layout");

const { parseSVG } = require("../utils/svgParser");


// GET /api/v1/logo/layout/category
router.get("/category", async (req, res) => {
  try {
    // 🔍 Lọc tất cả category có asset_id = "A2" (layout)
    const categories = await Category.find({ asset_id: "A2" });

    const results = categories.map((c) => ({
      categoryID: c.uid,
      categoryName: c.name,
      state:"getLayoutCategory"
    }));

    res.json({ results });
  } catch (error) {
    console.error("❌ Error fetching layout categories:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// GET /api/v1/logo/layout/list
router.get("/list", async (req, res) => {
  try {
    const { categoryID } = req.query;

    // Nếu không có categoryID → báo lỗi
    if (!categoryID) {
      return res.status(400).json({ message: "Missing categoryID parameter" });
    }

    // Chuẩn hóa categoryID: hỗ trợ một hoặc nhiều giá trị, phân tách bởi dấu phẩy
    const ids = Array.isArray(categoryID)
      ? categoryID
      : String(categoryID)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    // Tìm tất cả layout thuộc category này
    const query = ids.length > 1 ? { category_id: { $in: ids } } : { category_id: ids[0] };
    const layouts = await Layout.find(query);

    // Không trả 404 để tránh gây lỗi cho client; trả về mảng rỗng nếu không có dữ liệu
    if (!layouts || layouts.length === 0) {
      return res.json({
        categoryID: ids.join(","),
        categoryName: "Unknown",
        results: [],
        state: "getLayout",
      });
    }

    // Lấy tên category (giả sử có lưu trong bản ghi)
    const categoryName = layouts[0].categoryName || "Unknown";

    // Map ra kết quả theo format
    const results = layouts.map((item) => ({
      layoutID: item.uid,
      layoutURL: item.layoutUrl,
      layoutMetadataUrl: item.layoutMetadataUrl,
    }));

    res.json({
      categoryID: ids.join(","),
      categoryName,
      results,
      state:"getLayout"
    });
  } catch (error) {
    console.error("Error fetching layout list:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// ✅ GET /api/v1/logo/layout/details
router.get("/details", async (req, res) => {
  try {
    const { layoutID } = req.query;

    // Nếu không có layoutID thì báo lỗi
    if (!layoutID) {
      return res.status(400).json({ message: "Missing layoutID parameter" });
    }

    // 🔍 Tìm layout theo layoutID (uid)
    const layout = await Layout.findOne({ uid: layoutID });

    // Nếu không tìm thấy layout
    if (!layout) {
      return res.status(404).json({ message: "Layout not found" });
    }
    const svgInfo = await parseSVG(layout.layoutUrl);
    console.log(svgInfo)

    res.json({
      layoutId: layout.uid,
      layoutName: layout.layoutName,
      svg_url: layout.layoutUrl,
      width: svgInfo.width,
      height: svgInfo.height,
      editable_elements: svgInfo.editableElements,
    });

  } catch (error) {
    console.error("❌ Error fetching layout details:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});


module.exports = router;
