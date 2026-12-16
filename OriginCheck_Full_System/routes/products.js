const express = require("express");
const db = require("../db");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");
const upload = require("../middleware/upload");
const router = express.Router();

const publicFields = `p.id,p.product_name,p.brand,p.category,p.serial_number,p.country_of_origin,
 p.batch_number,p.import_date,p.importer_name,p.certificate_reference,p.certificate_file,
 p.description,p.status,p.created_at,p.reviewed_at`;

router.get("/verify/:serial", async (req, res, next) => {
  try {
    const serial = String(req.params.serial).trim().toUpperCase();
    const [rows] = await db.query(`SELECT ${publicFields} FROM products p WHERE UPPER(p.serial_number)=?`, [serial]);
    const p = rows[0] || null;
    const result = p ? p.status : "not_found";
    await db.query(
      "INSERT INTO verification_logs (product_id,serial_number,result,ip_address,user_agent,checked_by) VALUES (?,?,?,?,?,?)",
      [p ? p.id : null, serial, result, req.ip, String(req.headers["user-agent"] || "").slice(0,255), req.user?.id || null]
    );
    if (!p) return res.json({ found: false, result: "not_found", message: "No matching product record was found." });
    res.json({
      found: true,
      result: p.status,
      product: p,
      message: p.status === "verified"
        ? "This record has been reviewed and marked verified by an OriginCheck administrator."
        : p.status === "pending" ? "This product record has been submitted and is awaiting review."
        : p.status === "flagged" ? "This record has been flagged for further investigation."
        : "This record has been rejected by an administrator."
    });
  } catch (err) { next(err); }
});

router.get("/", authenticateToken, async (req, res, next) => {
  try {
    let sql = `SELECT ${publicFields},p.importer_id FROM products p`;
    let params = [];
    if (req.user.role === "importer") { sql += " WHERE p.importer_id=?"; params.push(req.user.id); }
    sql += " ORDER BY p.created_at DESC";
    const [rows] = await db.query(sql, params);
    res.json({ products: rows });
  } catch (err) { next(err); }
});

router.post("/", authenticateToken, authorizeRoles("admin","importer"), upload.single("certificate"), async (req, res, next) => {
  try {
    const { product_name, brand, category, serial_number, country_of_origin, batch_number, import_date, certificate_reference, description } = req.body;
    if (!product_name || !brand || !category || !serial_number || !country_of_origin) {
      return res.status(400).json({ message: "Product name, brand, category, serial number and origin country are required." });
    }
    const serial = String(serial_number).trim().toUpperCase();
    const [dupe] = await db.query("SELECT id FROM products WHERE serial_number=?", [serial]);
    if (dupe.length) return res.status(409).json({ message: "This serial number is already registered." });
    const importerName = req.user.company_name || req.user.full_name;
    const certificateFile = req.file ? `/uploads/evidence/${req.file.filename}` : null;
    const [result] = await db.query(
      `INSERT INTO products
      (product_name,brand,category,serial_number,country_of_origin,batch_number,import_date,importer_id,importer_name,certificate_reference,certificate_file,description,status)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?, 'pending')`,
      [product_name.trim(),brand.trim(),category,serial,country_of_origin.trim(),batch_number || null,import_date || null,req.user.id,importerName,certificate_reference || null,certificateFile,description || null]
    );
    res.status(201).json({ message: "Product submitted for administrator review.", productId: result.insertId });
  } catch (err) { next(err); }
});

router.patch("/:id/status", authenticateToken, authorizeRoles("admin"), async (req, res, next) => {
  try {
    const { status, admin_note } = req.body;
    if (!["verified","flagged","rejected","pending"].includes(status)) return res.status(400).json({ message: "Invalid product status." });
    const [result] = await db.query(
      "UPDATE products SET status=?,admin_note=?,reviewed_by=?,reviewed_at=NOW() WHERE id=?",
      [status,admin_note || null,req.user.id,req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product review status updated." });
  } catch (err) { next(err); }
});

module.exports = router;
