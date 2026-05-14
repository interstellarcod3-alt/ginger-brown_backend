const router = require("express").Router();
const pool = require("../db");
const requireAuth = require("../middleware/auth");

router.use(requireAuth);

// GET all sales for this user
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM sales WHERE user_id = $1 ORDER BY date DESC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create a sale
router.post("/", async (req, res) => {
  const { date, amount, category, agent, notes } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO sales (user_id, date, amount, category, agent, notes)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.user.id, date, amount, category, agent || null, notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update a sale
router.put("/:id", async (req, res) => {
  const { date, amount, category, agent, notes } = req.body;
  try {
    const result = await pool.query(
      `UPDATE sales SET date=$1, amount=$2, category=$3, agent=$4, notes=$5
       WHERE id=$6 AND user_id=$7 RETURNING *`,
      [date, amount, category, agent || null, notes || null, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Not found." });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE a sale
router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM sales WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;