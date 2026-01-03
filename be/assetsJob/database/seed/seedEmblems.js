const Emblem = require("../models/emblem.model");
const Variant = require("../models/variant.model");
const { availableColors, logoVariants } = require("../constants");
const { getCategoryPrefix, getFolderName } = require("../helpers/emblemHelper");

async function seedEmblems(R2_BASE_URL, categories) {
  const emblems = [];
  const variants = [];
  let emblemIndex = 1;
  let variantIndex = 1;

  for (const [categoryName, variantCount] of Object.entries(logoVariants)) {
    for (let i = 1; i <= variantCount; i++) {
      const emblemId = `E${emblemIndex++}`;
      const prefix = getCategoryPrefix(categoryName);
      const folderName = getFolderName(categoryName, i);

      const emblemUrl = `${R2_BASE_URL}/${encodeURIComponent(categoryName)}/${encodeURIComponent(folderName)}/${prefix}_${i}_original.svg`;
      emblems.push({
        uid: emblemId,
        type: prefix,
        category: `${categoryName} ${i}`,
        url: emblemUrl,
      });

      for (const color of availableColors) {
        variants.push({
          uid: `V${variantIndex++}`,
          emblem_id: emblemId,
          name: `${categoryName} ${i} - ${color}`,
          url: `${R2_BASE_URL}/${encodeURIComponent(categoryName)}/${encodeURIComponent(folderName)}/${prefix}_${i}_${color}.svg`,
        });
      }
    }
  }

  await Emblem.insertMany(emblems);
  await Variant.insertMany(variants);
  console.log(`🎨 Inserted ${emblems.length} emblems and ${variants.length} variants`);
}

module.exports = { seedEmblems };
