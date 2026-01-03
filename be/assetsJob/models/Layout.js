const mongoose = require("mongoose");

const layoutSchema = new mongoose.Schema({
  uid: String,
  category_id: String,
  categoryName: String,
  layoutUrl: String,
  details: Object,
  layoutMetadataUrl:String
});


module.exports = mongoose.model("layout", layoutSchema);
