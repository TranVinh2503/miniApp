const mongoose = require("mongoose");
const { Asset } = require("./seedAssets");
const Category = require("../models/category.model")

const layoutTypes = ["Avatar", "Cover", "Card", "Poster"];
const logoVariants = {
  "Abstract geometric": 4,
  "Building - Tower": 3,
  Door: 3,
  House: 3,
  Shield: 2,
};

async function seedCategories() {
  await Category.deleteMany({});
  console.log("🧹 Cleared Category collection");

  const emblemCategories = Object.keys(logoVariants).map((categoryName, i) => ({
    uid: `C${i + 1}`,
    asset_id: "A1",
    name: categoryName,
  }));

  const layoutCategories = layoutTypes.map((type, i) => ({
    uid: `CL${i + 1}`,
    asset_id: "A2",
    name: type,
  }));

  const backgroundCategories = [
    { uid: "CB1", asset_id: "A3", name: "Color" },
    { uid: "CB2", asset_id: "A3", name: "Image" },
  ];

  const categories = [...emblemCategories, ...layoutCategories, ...backgroundCategories];
  await Category.insertMany(categories);

  console.log(`📂 Inserted ${categories.length} categories`);
  return categories
}

module.exports = { seedCategories, Category, layoutTypes, logoVariants };
