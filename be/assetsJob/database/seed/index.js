const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();
const path = require("path");
const { seedAssets } = require("./seedAssets");
const { seedCategories } = require("./seedCategories");
const { seedEmblems } = require("./seedEmblems");
const { seedLayouts } = require("./seedLayouts");
const { seedBackgrounds } = require("./seedBackgrounds");
// Đảm bảo đọc .env từ thư mục root
dotenv.config({ path: path.join(__dirname, "../.env") });
const R2_BASE_URL = process.env.R2_BASE_URL;

async function runSeed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    await seedAssets();
    const categories = await seedCategories();
    await seedEmblems(R2_BASE_URL, categories); 
    await seedLayouts();
    await seedBackgrounds();

    console.log("🎉 All seeding tasks completed!");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
