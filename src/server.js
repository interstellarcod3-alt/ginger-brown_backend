const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ── Middleware ──────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL,
].filter(Boolean);
const localDevOrigin = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || localDevOrigin.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
}));
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────
app.use("/api/auth",      require("./routes/auth"));
app.use("/api/sales",     require("./routes/sales"));
app.use("/api/agents",    require("./routes/agents"));
app.use("/api/inventory", require("./routes/inventory"));
app.use("/api/vendors",   require("./routes/vendors"));
app.use("/api/debt",      require("./routes/debt"));
app.use("/api/expenses",  require("./routes/expenses"));

// ── Health check ────────────────────────────────────────────
app.get("/", (req, res) => res.json({ status: "Ginger Brown API is running 🍰" }));

// ── Global error handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong." });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
