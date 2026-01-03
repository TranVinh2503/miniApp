const mongoose = require("mongoose");
const { Category, layoutTypes } = require("./seedCategories");
const Layout = require("../models/layout.model")
const dotenv = require("dotenv");
dotenv.config();
const R2_BASE_URL = process.env.R2_BASE_URL;

async function seedLayouts() {
  await Layout.deleteMany({});
  console.log("🧹 Cleared Layout collection");

  const layouts = [];
  let layoutIndex = 1;

  for (const type of layoutTypes) {
    for (let i = 1; i <= 5; i++) {
      const fileName = `${type}-${i}.svg`;
      const fileMetaName = `${type}-${i}.json`;
      const thumbName = `${type}-${i}_thumb.jpg`;

      layouts.push({
        uid: `L${layoutIndex++}`,
        category_id: (await Category.findOne({ name: type })).uid,
        categoryName: type,
        layoutUrl: `${R2_BASE_URL}/Layout/${type}/${fileName}`,
        layoutMetadataUrl: `${R2_BASE_URL}/Layout_MetaData/${type}/${fileMetaName}`,
        details: {
          thumbnail: `${R2_BASE_URL}/Layout_MetaData/${type}/${thumbName}`,
        },
      });
    }
  }

  await Layout.insertMany(layouts);
  console.log(`🧩 Inserted ${layouts.length} layouts`);
}

module.exports = { seedLayouts, Layout };
