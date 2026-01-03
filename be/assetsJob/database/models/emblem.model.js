const mongoose = require("mongoose");
const emblemSchema = new mongoose.Schema({
  uid: String,
  type: String,
  url: String,
  category: String,
});

module.exports = mongoose.model("emblem", emblemSchema);
