const router = require("express").Router();
const pool = require("../db");
const requireAuth = require("../middleware/auth");

router.use(requireAuth);

// GET all agents + their sales
router.get("/", async (req, res) => {
  try {
    const agents = await pool.query(
      "SELECT * FROM agents WHERE user_id=$1 ORDER BY created_at ASC",
      [req.user.id]
    );
    const agentSales = await pool.query(
      "SELECT * FROM agent_sales WHERE user_id=$1 ORDER BY date DESC",
      [req.user.id]
    );
    // Attach sales array to each agent
    const result = agents.rows.map((a) => ({
      ...a,
      sales: agentSales.rows.filter((s) => s.agent_id === a.id),
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create agent
router.post("/", async (req, res) => {
  const { name, phone, email, commission_rate } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO agents (user_id, name, phone, email, commission_rate)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.user.id, name, phone || null, email || null, commission_rate || 10]
    );
    res.status(201).json({ ...result.rows[0], sales: [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update agent
router.put("/:id", async (req, res) => {
  const { name, phone, email, commission_rate, active } = req.body;
  try {
    const result = await pool.query(
      `UPDATE agents SET name=$1, phone=$2, email=$3, commission_rate=$4, active=$5
       WHERE id=$6 AND user_id=$7 RETURNING *`,
      [name, phone || null, email || null, commission_rate || 10, active !== false, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Not found." });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE agent
router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM agents WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Agent Sales ─────────────────────────────────────────────

// POST log a sale for an agent
router.post("/:id/sales", async (req, res) => {
  const { date, amount, notes } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO agent_sales (user_id, agent_id, date, amount, notes)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.user.id, req.params.id, date, amount, notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE an agent sale
router.delete("/:id/sales/:saleId", async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM agent_sales WHERE id=$1 AND agent_id=$2 AND user_id=$3",
      [req.params.saleId, req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;