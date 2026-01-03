// models/Variant.js
const mongoose = require("mongoose");

const VariantSchema = new mongoose.Schema({
  uid: { type: String, required: true },
  emblem_id: { type: String, required: true },
  name: { type: String, required: true },
  url: { type: String, required: true },
});

module.exports = mongoose.model("variants", VariantSchema);
