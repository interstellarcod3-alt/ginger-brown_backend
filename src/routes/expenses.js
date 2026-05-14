const router = require("express").Router();
const pool = require("../db");
const requireAuth = require("../middleware/auth");

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM expenses WHERE user_id=$1 ORDER BY date DESC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  const { date, amount, category, description } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO expenses (user_id, date, amount, category, description)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.user.id, date, amount, category, description || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const { date, amount, category, description } = req.body;
  try {
    const result = await pool.query(
      `UPDATE expenses SET date=$1, amount=$2, category=$3, description=$4
       WHERE id=$5 AND user_id=$6 RETURNING *`,
      [date, amount, category, description || null, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Not found." });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM expenses WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;