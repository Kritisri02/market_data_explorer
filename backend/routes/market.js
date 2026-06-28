/**
 * market.js  (routes)
 * All three routes live here.
 * Express acts as an API gateway: it accepts requests from React,
 * forwards them to FastAPI (port 8000), and returns the response.
 */
const express = require("express");
const router = express.Router();
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");
const upload = require("../middleware/upload");

const PYTHON = process.env.PYTHON_URL || "http://localhost:8000";
const FEATHER_PATH = path.join(__dirname, "../uploads/latest.feather");

// POST /upload
// 1. Multer saves the file to disk.
// 2. We re-stream it to FastAPI as multipart/form-data.
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file received." });

    const form = new FormData();
    form.append("file", fs.createReadStream(FEATHER_PATH), "latest.feather");

    const { data } = await axios.post(`${PYTHON}/upload`, form, {
      headers: form.getHeaders(),
    });

    res.json(data); // { rows: number }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /metadata
router.get("/metadata", async (req, res) => {
  try {
    const { data } = await axios.get(`${PYTHON}/metadata`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /filter
router.post("/filter", async (req, res) => {
  try {
    const { data } = await axios.post(`${PYTHON}/filter`, req.body);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
