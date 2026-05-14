const router = require("express").Router();
const pool = require("../db");
const requireAuth = require("../middleware/auth");

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM inventory WHERE user_id=$1 ORDER BY item ASC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  const { item, unit, qty, min, cost, vendor } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO inventory (user_id, item, unit, qty, min, cost, vendor)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [req.user.id, item, unit, qty, min, cost, vendor || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const { item, unit, qty, min, cost, vendor } = req.body;
  try {
    const result = await pool.query(
      `UPDATE inventory SET item=$1, unit=$2, qty=$3, min=$4, cost=$5, vendor=$6
       WHERE id=$7 AND user_id=$8 RETURNING *`,
      [item, unit, qty, min, cost, vendor || null, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Not found." });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH — quick qty adjust (from +/- buttons)
router.patch("/:id/qty", async (req, res) => {
  const { delta } = req.body; // +1 or -1
  try {
    const result = await pool.query(
      `UPDATE inventory SET qty = GREATEST(0, qty + $1)
       WHERE id=$2 AND user_id=$3 RETURNING *`,
      [delta, req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM inventory WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;