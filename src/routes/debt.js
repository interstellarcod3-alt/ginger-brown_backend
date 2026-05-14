const router = require("express").Router();
const pool = require("../db");
const requireAuth = require("../middleware/auth");

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM debt WHERE user_id=$1 ORDER BY created_at ASC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  const { label, total, notes } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO debt (user_id, label, total, paid, notes)
       VALUES ($1,$2,$3,0,$4) RETURNING *`,
      [req.user.id, label, total, notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const { label, total, notes } = req.body;
  try {
    const result = await pool.query(
      `UPDATE debt SET label=$1, total=$2, notes=$3
       WHERE id=$4 AND user_id=$5 RETURNING *`,
      [label, total, notes || null, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Not found." });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH — record a payment (adds to paid, caps at total)
router.patch("/:id/pay", async (req, res) => {
  const { amount } = req.body;
  try {
    const result = await pool.query(
      `UPDATE debt SET paid = LEAST(total, paid + $1)
       WHERE id=$2 AND user_id=$3 RETURNING *`,
      [amount, req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM debt WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;