CREATE DATABASE IF NOT EXISTS origincheck
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE origincheck;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','importer','customer') NOT NULL DEFAULT 'customer',
  company_name VARCHAR(160) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(160) NOT NULL,
  brand VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  serial_number VARCHAR(100) NOT NULL UNIQUE,
  country_of_origin VARCHAR(100) NOT NULL,
  batch_number VARCHAR(100) NULL,
  import_date DATE NULL,
  importer_id INT NOT NULL,
  importer_name VARCHAR(160) NOT NULL,
  certificate_reference VARCHAR(160) NULL,
  certificate_file VARCHAR(255) NULL,
  description TEXT NULL,
  status ENUM('pending','verified','flagged','rejected') NOT NULL DEFAULT 'pending',
  admin_note TEXT NULL,
  reviewed_by INT NULL,
  reviewed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_importer FOREIGN KEY (importer_id) REFERENCES users(id),
  CONSTRAINT fk_products_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id),
  INDEX idx_product_serial (serial_number),
  INDEX idx_product_status (status),
  INDEX idx_product_brand (brand)
);

CREATE TABLE IF NOT EXISTS claims (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  customer_id INT NOT NULL,
  message TEXT NOT NULL,
  contact_phone VARCHAR(40) NULL,
  status ENUM('pending','approved','declined','resolved') NOT NULL DEFAULT 'pending',
  admin_note TEXT NULL,
  reviewed_by INT NULL,
  reviewed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_claim_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_claim_customer FOREIGN KEY (customer_id) REFERENCES users(id),
  CONSTRAINT fk_claim_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id),
  INDEX idx_claim_status (status)
);

CREATE TABLE IF NOT EXISTS verification_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NULL,
  serial_number VARCHAR(100) NOT NULL,
  result ENUM('verified','pending','flagged','rejected','not_found') NOT NULL,
  ip_address VARCHAR(64) NULL,
  user_agent VARCHAR(255) NULL,
  checked_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_log_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  CONSTRAINT fk_log_user FOREIGN KEY (checked_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_log_serial (serial_number),
  INDEX idx_log_date (created_at)
);
