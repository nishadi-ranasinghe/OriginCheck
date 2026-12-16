const express = require("express");
const db = require("../db");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");
const router = express.Router();

router.get("/stats", authenticateToken, authorizeRoles("admin","importer"), async (req, res, next) => {
  try {
    const where = req.user.role === "importer" ? " WHERE importer_id=?" : "";
    const params = req.user.role === "importer" ? [req.user.id] : [];
    const [products] = await db.query(`SELECT COUNT(*) total,
      SUM(status='pending') pending,SUM(status='verified') verified,
      SUM(status='flagged') flagged,SUM(status='rejected') rejected
      FROM products${where}`, params);
    let claimsSql = "SELECT COUNT(*) total FROM claims";
    let claimParams = [];
    if (req.user.role === "importer") {
      claimsSql = "SELECT COUNT(*) total FROM claims c JOIN products p ON p.id=c.product_id WHERE p.importer_id=?";
      claimParams = [req.user.id];
    }
    const [claims] = await db.query(claimsSql, claimParams);
    const [checks] = await db.query("SELECT COUNT(*) total FROM verification_logs");
    res.json({ products: products[0], claims: claims[0].total, checks: checks[0].total });
  } catch (err) { next(err); }
});

router.get("/logs", authenticateToken, authorizeRoles("admin","importer"), async (req, res, next) => {
  try {
    let sql = `SELECT l.id,l.serial_number,l.result,l.ip_address,l.created_at,p.product_name
      FROM verification_logs l LEFT JOIN products p ON p.id=l.product_id`;
    const params = [];
    if (req.user.role === "importer") { sql += " JOIN products p2 ON p2.id=l.product_id WHERE p2.importer_id=?"; params.push(req.user.id); }
    sql += " ORDER BY l.created_at DESC LIMIT 100";
    const [rows] = await db.query(sql, params);
    res.json({ logs: rows });
  } catch (err) { next(err); }
});
module.exports = router;
