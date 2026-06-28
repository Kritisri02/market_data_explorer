/**
 * server.js
 * Express entry point.
 * CORS is enabled so the React dev server (port 5173) can call this (port 4000).
 */
const express = require("express");
const cors = require("cors");
const marketRoutes = require("./routes/market");

const app = express();
const PORT = 4000;

app.use(cors({ origin: "*" }));
app.use(express.json());

// Health check
app.get("/", (req, res) => res.json({ status: "ok" }));

// All API routes under /
app.use("/", marketRoutes);

// Global error handler — catches multer & other middleware errors
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(400).json({ error: err.message });
});

app.listen(PORT, () =>
  console.log(`Express API gateway running on http://localhost:${PORT}`)
);
