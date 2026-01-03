const dotenv = require("dotenv");
dotenv.config();
const R2_BASE_URL = process.env.R2_BASE_URL;
const Background = require("../models/background.model");
const Category = require("../models/category.model");

async function seedBackgrounds() {
  await Background.deleteMany({});
  console.log("🧹 Cleared Background collection");

  const imageCategory = await Category.findOne({ name: "Image" });

  const backgrounds = [];
  for (let i = 1; i <= 19; i++) {
    backgrounds.push({
      uid: `B${i}`,
      category_id: imageCategory.uid,
      url: `${R2_BASE_URL}/Background/${i}.jpg`,
    });
  }

  await Background.insertMany(backgrounds);
  console.log(`🌈 Inserted ${backgrounds.length} backgrounds`);
}

module.exports = { seedBackgrounds, Background };
