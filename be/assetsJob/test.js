const Emblem = require('./models/Emblem');
const mongoose = require('mongoose');

async function main() {
  await mongoose.connect('mongodb://localhost:27017/assetsJob'); 
  const data = await Emblem.find();
  console.log(data);
  await mongoose.disconnect();
}

main().catch(console.error);
