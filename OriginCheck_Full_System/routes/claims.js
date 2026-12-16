const express = require("express");
const db = require("../db");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");
const router = express.Router();

router.post("/", authenticateToken, authorizeRoles("customer"), async (req, res, next) => {
  try {
    const { serial_number, message, contact_phone } = req.body;
    if (!serial_number || !message) return res.status(400).json({ message: "Serial number and claim message are required." });
    const [products] = await db.query("SELECT id,status FROM products WHERE serial_number=?", [String(serial_number).trim().toUpperCase()]);
    if (!products.length) return res.status(404).json({ message: "Product record not found. Verify the serial number first." });
    const [result] = await db.query(
      "INSERT INTO claims (product_id,customer_id,message,contact_phone) VALUES (?,?,?,?)",
      [products[0].id,req.user.id,message,contact_phone || null]
    );
    res.status(201).json({ message: "Claim submitted for review.", claimId: result.insertId });
  } catch (err) { next(err); }
});

router.get("/", authenticateToken, async (req, res, next) => {
  try {
    let sql = `SELECT c.id,c.message,c.contact_phone,c.status,c.admin_note,c.created_at,
      p.product_name,p.serial_number,u.full_name AS customer_name,u.email AS customer_email
      FROM claims c JOIN products p ON p.id=c.product_id JOIN users u ON u.id=c.customer_id`;
    const params = [];
    if (req.user.role === "customer") { sql += " WHERE c.customer_id=?"; params.push(req.user.id); }
    else if (req.user.role === "importer") { sql += " WHERE p.importer_id=?"; params.push(req.user.id); }
    sql += " ORDER BY c.created_at DESC";
    const [rows] = await db.query(sql, params);
    res.json({ claims: rows });
  } catch (err) { next(err); }
});

router.patch("/:id/status", authenticateToken, authorizeRoles("admin"), async (req, res, next) => {
  try {
    const { status, admin_note } = req.body;
    if (!["approved","declined","resolved","pending"].includes(status)) return res.status(400).json({ message: "Invalid claim status." });
    const [result] = await db.query("UPDATE claims SET status=?,admin_note=?,reviewed_by=?,reviewed_at=NOW() WHERE id=?",
      [status,admin_note || null,req.user.id,req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Claim not found." });
    res.json({ message: "Claim status updated." });
  } catch (err) { next(err); }
});
module.exports = router;
