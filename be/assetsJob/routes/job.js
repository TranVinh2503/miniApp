const express = require("express");
const router = express.Router();
const Emblem = require("../models/Emblem");
const Layout = require("../models/Layout");
const { parseSVG } = require("../utils/svgParser");
const Job = require("../models/Job");
const puppeteer = require("puppeteer");

// POST /api/v1/logo/job/init
router.post("/init", async (req, res) => {
  try {
    const { v4: uuidv4 } = await import("uuid").then((mod) => mod);
    const { sessionID, mode } = req.body;

    if (!sessionID || !mode) {
      return res.status(400).json({ error: "Missing sessionID or mode" });
    }

    const jobID = uuidv4();
    const status = "start";

    // 🔹 Tạo mới Job trong DB
    const newJob = await Job.create({
      jobID,
      sessionID,
      status,
      components: {},
    });

    if (mode === "AI") {
      return res.status(200).json({
        sessionID,
        jobID,
        status,
        message: "AI mode initialization complete",
      });
    }

    return res.status(200).json({
      sessionID,
      jobID,
      status,
    });
  } catch (err) {
    console.error("❌ Error creating job:", err);
    res.status(500).json({ error: err.message });
  }
});



// PUT /api/v1/logo/job
router.put("/", async (req, res) => {
  try {
    const { sessionID, jobID, components } = req.body;

    if (!sessionID || !jobID || !components) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // 1️⃣ Tìm job hiện tại hoặc tạo mới
    let existingJob = await Job.findOne({ jobID });
    if (!existingJob) {
      existingJob = new Job({
        jobID,
        sessionID,
        status: "working",
        components: {},
      });
    }

    let sourceCode = "";

    // 2️⃣ Nếu có emblem → cập nhật
    if (components.emblem) {
      existingJob.components.emblem = components.emblem;
    }

    // 3️⃣ Nếu có layout → đọc SVG file
    if (components.layout) {
      const layout = components.layout;

      if (!layout.layoutID || !layout.layoutURL) {
        return res.status(400).json({ error: "Missing layoutID or layoutURL" });
      }

      try {
        if (layout.layoutURL.startsWith("http")) {
          const svgRes = await fetch(layout.layoutURL);
          if (!svgRes.ok) throw new Error("Failed to fetch SVG file");
          sourceCode = await svgRes.text();
        } else if (fs.existsSync(layout.layoutURL)) {
          sourceCode = fs.readFileSync(layout.layoutURL, "utf-8");
        } else {
          throw new Error("SVG file not found");
        }
      } catch (err) {
        console.warn("⚠️ Cannot read SVG file:", err.message);
      }

      existingJob.components.layout = {
        layoutID: layout.layoutID,
        layoutURL: layout.layoutURL,
        sourceCode,
      };
    }

    // 4️⃣ Cập nhật status & lưu DB
    existingJob.status = "working";
    existingJob.sessionID = sessionID;
    await existingJob.save();

    // 5️⃣ Trả về phản hồi
    return res.status(200).json({
      sessionID,
      jobID,
      components: {
        emblem: existingJob.components.emblem || null,
        layout: existingJob.components.layout
          ? {
              layoutID: existingJob.components.layout.layoutID,
              layoutURL: existingJob.components.layout.layoutURL,
            }
          : null,
          sourceCode: existingJob.components.layout?.sourceCode || "",
      },
      status: "working",
    });
  } catch (err) {
    console.error("❌ Error updating job:", err);
    return res.status(500).json({ error: err.message });
  }
});


// POST /api/v1/logo/job/export
router.post("/export", async (req, res) => {
  try {
    const { jobID, format } = req.body; // format: 'png' | 'pdf' | 'svg'
    if (!jobID) return res.status(400).json({ error: "Missing jobID" });

    const job = await Job.findOne({ jobID });
    if (!job) return res.status(404).json({ error: "Job not found" });

    const svgContent = job.components.layout.sourceCode;

    // Nếu chỉ xuất SVG
    if (!format || format === "svg") {
      res.setHeader("Content-Type", "image/svg+xml");
      res.setHeader("Content-Disposition", `attachment; filename=${jobID}.svg`);
      return res.send(svgContent);
    }

    // Dùng Puppeteer để render SVG sang PNG hoặc PDF
    const browser = await puppeteer.launch();
    const page = await browser.newPage();

    // Chèn SVG vào HTML
    await page.setContent(`
      <html>
        <body style="margin:0; padding:0;">
          ${svgContent}
        </body>
      </html>
    `);

    let buffer;
    if (format === "png") {
      buffer = await page.screenshot({ omitBackground: true });
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Content-Disposition", `attachment; filename=${jobID}.png`);
      res.send(buffer);
    } else if (format === "pdf") {
      buffer = await page.pdf({ printBackground: true });
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename=${jobID}.pdf`);
      res.send(buffer);
    } else {
      return res.status(400).json({ error: "Invalid format" });
    }

    await browser.close();
  } catch (err) {
    console.error("❌ Error exporting job:", err);
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
