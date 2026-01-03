const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  asset_id: { type: String, required: true }, // FK tới Asset
  name: { type: String, required: true },
});

module.exports = mongoose.model("Category", categorySchema);
