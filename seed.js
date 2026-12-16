require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("./db");

async function seed() {
  try {
    const adminPassword = await bcrypt.hash("Admin@12345", 12);
    const importerPassword = await bcrypt.hash("Importer@12345", 12);
    await db.query(
      `INSERT INTO users (full_name,email,password_hash,role,company_name)
       VALUES ('OriginCheck Administrator','admin@origincheck.local',?,'admin',NULL)
       ON DUPLICATE KEY UPDATE role='admin'`,
      [adminPassword]
    );
    await db.query(
      `INSERT INTO users (full_name,email,password_hash,role,company_name)
       VALUES ('Demo Importer','importer@origincheck.local',?,'importer','Demo Imports Ltd')
       ON DUPLICATE KEY UPDATE role='importer',company_name='Demo Imports Ltd'`,
      [importerPassword]
    );
    const [users] = await db.query("SELECT id FROM users WHERE email='importer@origincheck.local'");
    const importerId = users[0].id;
    const examples = [
      ["Demo Smartphone X","NovaTech","Electronics","OC-DEMO-001","China","DEMO-BATCH-01","2026-01-15",importerId,"Demo Imports Ltd","DEMO-CERT-001","Sample record for testing.","verified"],
      ["Wireless Audio Pro","SoundPeak","Electronics","OC-DEMO-002","Japan","DEMO-BATCH-02","2026-02-10",importerId,"Demo Imports Ltd","DEMO-CERT-002","Sample record awaiting review.","pending"],
      ["Smart Watch Z","TimeWorks","Electronics","OC-DEMO-003","Malaysia","DEMO-BATCH-03","2026-02-18",importerId,"Demo Imports Ltd","DEMO-CERT-003","Sample record flagged for further investigation.","flagged"]
    ];
    for (const p of examples) {
      await db.query(
        `INSERT INTO products (product_name,brand,category,serial_number,country_of_origin,batch_number,import_date,importer_id,importer_name,certificate_reference,description,status)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
         ON DUPLICATE KEY UPDATE product_name=VALUES(product_name)`,
        p
      );
    }
    console.log("Seed completed.");
    console.log("Admin: admin@origincheck.local / Admin@12345");
    console.log("Importer: importer@origincheck.local / Importer@12345");
  } catch (e) { console.error(e); process.exitCode = 1; }
  finally { await db.end(); }
}
seed();
