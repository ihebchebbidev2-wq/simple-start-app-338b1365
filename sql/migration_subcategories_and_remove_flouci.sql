-- ===========================================================================
-- HamaElectroSat — Migration
--   1) Add SUBCATEGORIES (sous-catégories) feature
--   2) Remove all Flouci payment integration
--
-- Safe / idempotent: re-running this script will not break a database that
-- has already been migrated.
--
-- Run on your existing MySQL database (e.g. luccybcdb) via phpMyAdmin or:
--   mysql -u <user> -p <db> < migration_subcategories_and_remove_flouci.sql
-- ===========================================================================

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------------
-- 1. SUBCATEGORIES (one category -> many sous-catégories)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hamasat_subcategories (
  id           CHAR(36) PRIMARY KEY,
  category_id  VARCHAR(64)  NOT NULL,
  slug         VARCHAR(190) NOT NULL,
  name_fr      VARCHAR(190) NOT NULL,
  name_ar      VARCHAR(190) NOT NULL,
  name_en      VARCHAR(190) NOT NULL,
  sort_order   INT NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_subcat_slug (category_id, slug),
  INDEX idx_subcat_category (category_id),
  CONSTRAINT hamasat_fk_subcat_category FOREIGN KEY (category_id)
    REFERENCES hamasat_categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add subcategory_id on products (nullable so existing rows are unaffected).
-- MySQL has no portable "ADD COLUMN IF NOT EXISTS", so we guard with INFO_SCHEMA.
SET @col := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE()
     AND TABLE_NAME   = 'hamasat_products'
     AND COLUMN_NAME  = 'subcategory_id'
);
SET @sql := IF(@col = 0,
  'ALTER TABLE hamasat_products ADD COLUMN subcategory_id CHAR(36) NULL AFTER category_id',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Index on subcategory_id (idempotent).
SET @idx := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE()
     AND TABLE_NAME   = 'hamasat_products'
     AND INDEX_NAME   = 'idx_products_subcategory'
);
SET @sql := IF(@idx = 0,
  'ALTER TABLE hamasat_products ADD INDEX idx_products_subcategory (subcategory_id)',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Foreign key on subcategory_id (idempotent).
SET @fk := (
  SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA    = DATABASE()
     AND TABLE_NAME      = 'hamasat_products'
     AND CONSTRAINT_NAME = 'hamasat_fk_products_subcategory'
);
SET @sql := IF(@fk = 0,
  'ALTER TABLE hamasat_products
     ADD CONSTRAINT hamasat_fk_products_subcategory
     FOREIGN KEY (subcategory_id) REFERENCES hamasat_subcategories(id)
     ON DELETE SET NULL',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- ---------------------------------------------------------------------------
-- 2. REMOVE FLOUCI INTEGRATION
-- ---------------------------------------------------------------------------

-- 2a) Move every existing 'flouci' order to 'cod' so the ENUM change is safe.
UPDATE hamasat_orders SET payment_method = 'cod' WHERE payment_method = 'flouci';

-- 2b) Restrict payment_method ENUM to 'cod' only.
ALTER TABLE hamasat_orders
  MODIFY COLUMN payment_method ENUM('cod') NOT NULL DEFAULT 'cod';

-- 2c) Drop the Flouci audit log table if it exists.
DROP TABLE IF EXISTS hamasat_payment_events;

-- 2d) Remove cached Flouci payment session rows from settings (key prefix).
DELETE FROM hamasat_settings WHERE `key` LIKE 'flouci_payment_%';

-- ===========================================================================
-- DONE
--   Verify with:
--     SHOW CREATE TABLE hamasat_orders\G
--     SHOW CREATE TABLE hamasat_products\G
--     SELECT * FROM hamasat_subcategories;
-- ===========================================================================
