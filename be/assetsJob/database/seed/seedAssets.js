const Asset = require("../models/asset.model")


async function seedAssets() {
  await Asset.deleteMany({});
  console.log("🧹 Cleared Asset collection");

  const assets = [
    { uid: "A1", type: "emblem" },
    { uid: "A2", type: "layout" },
    { uid: "A3", type: "background" },
  ];

  await Asset.insertMany(assets);
  console.log("📦 Inserted Assets:", assets.length);
}

module.exports = { seedAssets, Asset };
