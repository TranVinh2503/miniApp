const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema({
  uid: String,
  emblem_id: String,
  url: String,
  name: String,
});
module.exports = mongoose.model("Variant", variantSchema);
