const router = require("express").Router();
const pool = require("../db");
const requireAuth = require("../middleware/auth");

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM vendors WHERE user_id=$1 ORDER BY name ASC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  const { name, contact, phone, email, category, notes } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO vendors (user_id, name, contact, phone, email, category, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [req.user.id, name, contact || null, phone || null, email || null, category, notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const { name, contact, phone, email, category, notes } = req.body;
  try {
    const result = await pool.query(
      `UPDATE vendors SET name=$1, contact=$2, phone=$3, email=$4, category=$5, notes=$6
       WHERE id=$7 AND user_id=$8 RETURNING *`,
      [name, contact || null, phone || null, email || null, category, notes || null, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Not found." });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM vendors WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;