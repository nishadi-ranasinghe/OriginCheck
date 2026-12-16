const jwt = require("jsonwebtoken");
const db = require("../db");

async function authenticateToken(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Authentication required." });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const [rows] = await db.query(
      "SELECT id, full_name, email, role, company_name, is_active FROM users WHERE id = ?",
      [payload.id]
    );
    if (!rows.length || !rows[0].is_active) {
      return res.status(401).json({ message: "Account is unavailable." });
    }
    req.user = rows[0];
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission to perform this action." });
    }
    next();
  };
}

module.exports = { authenticateToken, authorizeRoles };
