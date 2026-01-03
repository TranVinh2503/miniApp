const mongoose = require("mongoose");


const backgroundSchema = new mongoose.Schema({
  uid: String,
  category_id: String,
  url: String,
});


module.exports = mongoose.model("background", backgroundSchema);
