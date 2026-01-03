// models/Job.js
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  sessionID: { type: String, required: true },
  jobID: { type: String, required: true, unique: true },
  status: { type: String, default: "working" },
  components: {
    emblem: { type: Object, default: {} },
    layout: {
      layoutID: String,
      layoutURL: String,
      sourceCode: String,
      components: Object,
    },
  },
}, { timestamps: true });

module.exports = mongoose.model("Job", jobSchema);
