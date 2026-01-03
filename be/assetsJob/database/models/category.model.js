const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  uid: String,
  asset_id: String,
  name: String,
});

module.exports = mongoose.model("Category", categorySchema);

