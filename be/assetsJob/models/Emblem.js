const mongoose = require("mongoose");

const EmblemSchema = new mongoose.Schema({
  uid: { type: String, required: true },
  type: { type: String, required: true },
  category: { type: String, required: true },
  url: { type: String, required: true },
});

module.exports = mongoose.model("emblems", EmblemSchema);
