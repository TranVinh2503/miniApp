const fs = require("fs");
const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));
const { parse } = require("node-html-parser");

async function parseSVG(svgUrl) {
  let svgContent;

  if (svgUrl.startsWith("http")) {
    const res = await fetch(svgUrl);
    svgContent = await res.text();
  } else {
    svgContent = fs.readFileSync(svgUrl, "utf-8");
  }

  const root = parse(svgContent);
  const svgTag = root.querySelector("svg");

  const width = parseInt(svgTag.getAttribute("width"));
  const height = parseInt(svgTag.getAttribute("height"));

  const editableElements = [];

  // 🔹 Tìm tất cả phần tử text
  const texts = root.querySelectorAll("text");
  for (const t of texts) {
    const textPath = t.querySelector("textPath");

    // Lấy nội dung hiển thị (trực tiếp hoặc qua textPath)
    const placeholder = textPath ? textPath.text.trim() : t.text.trim();

    if (!placeholder) continue;

    editableElements.push({
      id:
        t.getAttribute("id") || placeholder.toLowerCase().replace(/\s+/g, "_"),
      type: "text",
      placeholder,
      label: placeholder.toUpperCase(),
      font: {
        family: t.getAttribute("font-family"),
        size: parseInt(t.getAttribute("font-size")),
        color: t.getAttribute("fill"),
        weight: t.getAttribute("font-weight") || "normal",
      },
      x: parseFloat(t.getAttribute("x")),
      y: parseFloat(t.getAttribute("y")),
    });
  }

  // 🔹 Tìm tất cả phần tử image
  const images = root.querySelectorAll("image");
  for (const img of images) {
    editableElements.push({
      id: "main_image",
      type: "image",
      label: "Main Picture",
      default_url: img.getAttribute("href"),
      x: parseFloat(img.getAttribute("x")),
      y: parseFloat(img.getAttribute("y")),
      width: parseFloat(img.getAttribute("width")),
      height: parseFloat(img.getAttribute("height")),
    });
  }

  return { width, height, editableElements };
}

module.exports = { parseSVG };
