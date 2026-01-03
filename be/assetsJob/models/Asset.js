const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  type: {
    type: String,
    enum: ["emblem", "layout", "background"],
    required: true,
  },
});

module.exports = mongoose.model("Asset", assetSchema);
