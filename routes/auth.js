const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const { authenticateToken } = require("../middleware/auth");
const router = express.Router();

router.post("/register", async (req, res, next) => {
  try {
    const { full_name, email, password, company_name } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ message: "Full name, email and password are required." });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [normalizedEmail]);
    if (existing.length) return res.status(409).json({ message: "An account with this email already exists." });

    const hash = await bcrypt.hash(password, 12);
    const [result] = await db.query(
      "INSERT INTO users (full_name,email,password_hash,role,company_name) VALUES (?,?,?,'customer',?)",
      [String(full_name).trim(), normalizedEmail, hash, company_name || null]
    );
    const user = { id: result.insertId, full_name: String(full_name).trim(), email: normalizedEmail, role: "customer", company_name: company_name || null };
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
    res.status(201).json({ message: "Account created.", token, user });
  } catch (err) { next(err); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [String(email).trim().toLowerCase()]);
    if (!rows.length || !rows[0].is_active) return res.status(401).json({ message: "Incorrect email or password." });
    const valid = await bcrypt.compare(password, rows[0].password_hash);
    if (!valid) return res.status(401).json({ message: "Incorrect email or password." });
    const u = rows[0];
    const token = jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
    res.json({ token, user: { id: u.id, full_name: u.full_name, email: u.email, role: u.role, company_name: u.company_name } });
  } catch (err) { next(err); }
});

router.get("/me", authenticateToken, (req, res) => res.json({ user: req.user }));
module.exports = router;
