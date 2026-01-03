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

function getFolderName(category, index) {
  const spaceFolderCategories = ["Abstract geometric"];
  if (spaceFolderCategories.includes(category)) {
    return `${category} ${index}`;
  } else {
    const prefix = getCategoryFolderPrefix(category);
    return `${prefix}_${index}`;
  }
}

module.exports = { getCategoryPrefix, getCategoryFolderPrefix, getFolderName };
