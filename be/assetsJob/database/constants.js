/**
 * constants.js
 * Chuẩn theo ERD hệ thống Marketing Automation
 * Dùng cho LogoService + database setup
 */

// 🔹 Mapping từ chatbot output sang Category trong DB
const logoMapping = {
  'abstract geometric': 'Abstract geometric',
  'building': 'Building - Tower',
  'tower': 'Building - Tower',
  'door': 'Door',
  'cửa': 'Door',
  'gear': 'Gear - mechanism',
  'mechanism': 'Gear - mechanism',
  'house': 'House',
  'nhà': 'House',
  'lock': 'Lock - security',
  'security': 'Lock - security',
  'khóa': 'Lock - security',
  'rolling door': 'Rolling door - shutter',
  'shutter': 'Rolling door - shutter',
  'cửa cuốn': 'Rolling door - shutter',
  'roof': 'Roof',
  'mái': 'Roof',
  'shield': 'Shield',
  'khiên': 'Shield',
  'window': 'Window',
  'cửa sổ': 'Window'
};

// 🔹 Số lượng logo variants trong từng Category (phục vụ generateAssets)
const logoVariants = {
  'Abstract geometric': 10,
  'Building - Tower': 10,
  'Door': 10,
  'Gear - mechanism': 10,
  'House': 10,
  'Lock - security': 10,
  'Rolling door - shutter': 10,
  'Roof': 10,
  'Shield': 10,
  'Window': 13 // Window có nhiều hơn các nhóm khác
};

// 🔹 Danh sách màu hợp lệ (Color collection trong ERD)
const availableColors = [
  'blue',
  'brown',
  'gold',
  'green',
  'purple',
  'red',
  'silver',
  'yellow'
];

// 🔹 Mapping tên màu tiếng Việt sang tiếng Anh (Color alias)
const colorMapping = {
  'xanh dương': 'blue',
  'xanh': 'blue',
  'nâu': 'brown',
  'vàng kim': 'gold',
  'vàng': 'yellow',
  'xanh lá': 'green',
  'tím': 'purple',
  'bạc': 'silver',
  'xám': 'grey',
  'cam': 'orange',
  'đỏ': 'red',
  'trắng': 'white',
  'blue': 'blue',
  'brown': 'brown',
  'gold': 'gold',
  'green': 'green',
  'purple': 'purple',
  'red': 'red',
  'silver': 'silver',
  'yellow': 'yellow',
  'grey': 'grey',
  'orange': 'orange',
  'white': 'white'
};

// 🔹 Layout types (mapping sang Layout collection trong ERD)
const layoutTypes = [
  'Avatar',      // Dạng logo/brand vuông (2048x2048)
  'Billboard',   // Dạng banner ngang (1920x1080)
  'Card',        // Dạng business card (900x500)
  'Cover'        // Dạng bìa Facebook/LinkedIn
];

// ✅ Export
module.exports = {
  logoMapping,
  logoVariants,
  availableColors,
  colorMapping,
  layoutTypes
};
