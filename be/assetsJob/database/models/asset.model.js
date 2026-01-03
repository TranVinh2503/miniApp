const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema({
  uid: String,
  type: { type: String, enum: ["emblem", "layout", "background"] },
});

module.exports = mongoose.model("Asset", assetSchema);
