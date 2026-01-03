/**
 * Database setup script for Logo Asset Management
 * Author: Mark Mello
 * Updated: Sync with ERD + constants.js (v2)
 */
const dotenv = require("dotenv");
dotenv.config(); // 👉 vì .env nằm cùng cấp với thư mục database
console.log("🔍 MONGO_URI =", process.env.MONGO_URI);
const mongoose = require("mongoose");
const {
  logoMapping,
  logoVariants,
  availableColors,
  layoutTypes,
} = require("./constants");

const R2_BASE_URL = process.env.R2_BASE_URL || "https://r2.example.com"; // ⚙️ Thay bằng base URL thực tế

// ---------------------- MODELS ----------------------
const assetSchema = new mongoose.Schema({
  uid: String,
  type: { type: String, enum: ["emblem", "layout", "background"] },
});

const categorySchema = new mongoose.Schema({
  uid: String,
  asset_id: String,
  name: String,
});

const emblemSchema = new mongoose.Schema({
  uid: String,
  type: String,
  url: String,
  category: String,
});

const variantSchema = new mongoose.Schema({
  uid: String,
  emblem_id: String,
  url: String,
  name: String,
});

const layoutSchema = new mongoose.Schema({
  uid: String,
  category_id: String,
  categoryName: String,
  layoutUrl: String,
  details: Object,
  layoutMetadataUrl:String
});

const backgroundSchema = new mongoose.Schema({
  uid: String,
  category_id: String,
  url: String,
});

const Asset = mongoose.model("Asset", assetSchema);
const Category = mongoose.model("Category", categorySchema);
const Emblem = mongoose.model("Emblem", emblemSchema);
const Variant = mongoose.model("Variant", variantSchema);
const Layout = mongoose.model("Layout", layoutSchema);
const Background = mongoose.model("Background", backgroundSchema);

// ---------------------- SEED SCRIPT ----------------------
async function seedDatabase() {
  await mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  console.log("✅ Connected to MongoDB");

  await Asset.deleteMany({});
  await Category.deleteMany({});
  await Emblem.deleteMany({});
  await Variant.deleteMany({});
  await Layout.deleteMany({});
  await Background.deleteMany({});

  console.log("🧹 Cleared old data");

  // 1️⃣ ASSETS
  const assets = [
    { uid: "A1", type: "emblem" },
    { uid: "A2", type: "layout" },
    { uid: "A3", type: "background" },
  ];
  await Asset.insertMany(assets);

  // 2️⃣ CATEGORIES (từ logoVariants vì logoMapping chỉ là alias mapping)
  const emblemCategories = Object.keys(logoVariants).map(
    (categoryName, index) => ({
      uid: `C${index + 1}`,
      asset_id: "A1",
      name: categoryName,
    })
  );

  const layoutCategories = layoutTypes.map((type, index) => ({
    uid: `CL${index + 1}`,
    asset_id: "A2",
    name: type,
  }));

  const backgroundCategories = [
    { uid: "CB1", asset_id: "A3", name: "Color" },
    { uid: "CB2", asset_id: "A3", name: "Image" },
  ];

  const categories = [
    ...emblemCategories,
    ...layoutCategories,
    ...backgroundCategories,
  ];
  await Category.insertMany(categories);
  console.log(`📂 Inserted ${categories.length} categories`);

  // 3️⃣ EMBLEMS + VARIANTS
  // ---- Thay thế phần 3️⃣ EMBLEMS + VARIANTS bằng đoạn này ----

  // helper: get prefix dùng cho tên file (lowercase) và folder prefix (preserves case when needed)
  function getCategoryFolderPrefix(category) {
    const prefixMap = {
      "Abstract geometric": "Abstract geometric",
      "Building - Tower": "Building",
      Door: "Door",
      "Gear - mechanism": "Gear",
      House: "House",
      "Lock - security": "Lock",
      "Rolling door - shutter": "Roller",
      Roof: "Roof",
      Shield: "Shield",
      Window: "Window",
    };
    return prefixMap[category] || category;
  }

  function getCategoryPrefix(category) {
    const prefixMap = {
      "Abstract geometric": "abstract",
      "Building - Tower": "building",
      Door: "door",
      "Gear - mechanism": "gear",
      House: "house",
      "Lock - security": "lock",
      "Rolling door - shutter": "roller",
      Roof: "roof",
      Shield: "shield",
      Window: "window",
    };
    return prefixMap[category] || category.toLowerCase().replace(/\s+/g, "_");
  }

  // getFolderName giống trong LogoService: một số category có subfolder dạng "Category i"
  function getFolderName(category, index) {
    const spaceFolderCategories = ["Abstract geometric"]; // nếu cần mở rộng thêm category có space rules
    if (spaceFolderCategories.includes(category)) {
      return `${category} ${index}`;
    } else {
      const prefix = getCategoryFolderPrefix(category);
      return `${prefix}_${index}`;
    }
  }

  const emblems = [];
  const variants = [];
  let emblemIndex = 1;
  let variantIndex = 1;

  // Duyệt theo logoVariants (category thật)
  for (const [categoryName, variantCount] of Object.entries(logoVariants)) {
    for (let i = 1; i <= variantCount; i++) {
      const emblemId = `E${emblemIndex++}`;

      // prefix cho file tên, folderName cho subfolder
      const prefix = getCategoryPrefix(categoryName);
      const folderName = getFolderName(categoryName, i);

      // đúng URL theo cấu trúc R2 bạn đưa: /<Category>/<FolderName>/<file>
      const emblemFileName = `${prefix}_${i}_original.svg`;
      const emblemUrl = `${R2_BASE_URL}/${encodeURIComponent(
        categoryName
      )}/${encodeURIComponent(folderName)}/${emblemFileName}`;

      const categoryId = categories.find((c) => c.name === categoryName).uid;
      const type = getCategoryPrefix(categoryName);

      emblems.push({
        uid: emblemId,
        type: type,
        category: `${categoryName} ${i}`,
        url: emblemUrl,
      });

      // variants: mỗi màu sẽ có file <prefix>_<i>_<color>.svg nằm trong cùng subfolder
      for (const color of availableColors) {
        const variantFileName = `${prefix}_${i}_${color}.svg`;
        const variantUrl = `${R2_BASE_URL}/${encodeURIComponent(
          categoryName
        )}/${encodeURIComponent(folderName)}/${variantFileName}`;

        variants.push({
          uid: `V${variantIndex++}`,
          emblem_id: emblemId,
          name: `${categoryName} ${i} - ${color}`,
          url: variantUrl,
        });
      }
    }
  }

  await Emblem.insertMany(emblems);
  await Variant.insertMany(variants);
  console.log(
    `🎨 Inserted ${emblems.length} emblems and ${variants.length} variants`
  );

  // 4️⃣ LAYOUTS
  const layouts = [];
  let layoutIndex = 1;
  for (const type of layoutTypes) {
    for (let i = 1; i <= 5; i++) {
      let fileName, thumbName,fileMetaName;

      if (type === "Avatar") {
        // Trường hợp đặc biệt: file là Avt-1.svg
        fileName = `Avt-${i}.svg`;
        fileMetaName = `Avt-${i}.json`;
        thumbName = `Avt-${i}_thumb.jpg`;
      } else if (type === "Cover") {
        // Trường hợp đặc biệt: file là Avt-1.svg
        fileName = `Facebook cover - ${i}.svg`;
        fileMetaName = `Facebook cover - ${i}.json`;
        thumbName = `Facebook cover - ${i}_thumb.jpg`;
      } else if (type === "Card") {
        // Trường hợp đặc biệt: Business card front/back
        const sides = ["front", "back"];
        const side = sides[i % 2]; // xen kẽ front / back
        fileName = `Business card _${side}_-${Math.ceil(i / 2)}.svg`;
        fileMetaName = `Business card _${side}_-${Math.ceil(i / 2)}.json`;
        thumbName = `Business card _${side}_-${Math.ceil(i / 2)}_thumb.jpg`;
      } else {
        // Các loại layout khác theo chuẩn lowercase_type_index
        fileName = `${type}-${i}.svg`;
        fileMetaName = `${type}-${i}.json`;
        thumbName = `${type}-${i}_thumb.jpg`;
      }

      layouts.push({
        uid: `L${layoutIndex++}`,
        category_id: categories.find((c) => c.name === type).uid,
        categoryName: type,
        layoutUrl: `${R2_BASE_URL}/Layout/${type}/${fileName}`,
        layoutMetadataUrl: `${R2_BASE_URL}/Layout_MetaData/${type}/${fileMetaName}`,
        details: {
          thumbnail: `${R2_BASE_URL}/Layout_MetaData/${type}/${thumbName}`,
        },
      });
    }
  }
  await Layout.insertMany(layouts);
  console.log(`🧩 Inserted ${layouts.length} layouts`);

  // 5️⃣ BACKGROUNDS
  const backgrounds = [];

  // 🖼️ Chỉ có background dạng ảnh, không có màu
  for (let i = 1; i <= 19; i++) {
    backgrounds.push({
      uid: `B${i}`,
      category_id: categories.find((c) => c.name === "Image").uid, 
      url: `${R2_BASE_URL}/Background/${i}.jpg`,
    });
  }

  await Background.insertMany(backgrounds);
  console.log(`🌈 Inserted ${backgrounds.length} backgrounds`);

  console.log("✅ Sample data inserted successfully!");
  mongoose.disconnect();
}

seedDatabase().catch((err) => console.error(err));
