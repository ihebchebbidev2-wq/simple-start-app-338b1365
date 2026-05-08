<?php
// One-time installer — creates all MySQL tables required by the app.
// Visit /api/install.php?confirm=Hama2026 in your browser to run.
require_once 'config.php';

if (($_GET['confirm'] ?? '') !== 'Hama2026') {
    jsonResponse(['success'=>false, 'error'=>'Pass ?confirm=Hama2026 to run installer'], 403);
}

$db = getDB();

// ---------------------------------------------------------------------------
// Migration: rename any legacy (un-prefixed) tables to the new hamasat_ prefix
// so existing data is preserved if you previously ran an older installer.
// ---------------------------------------------------------------------------
$legacyMap = [
    'categories'       => 'hamasat_categories',
    'products'         => 'hamasat_products',
    'product_images'   => 'hamasat_product_images',
    'product_specs'    => 'hamasat_product_specs',
    'orders'           => 'hamasat_orders',
    'order_items'      => 'hamasat_order_items',
    'contact_messages' => 'hamasat_contact_messages',
    'settings'         => 'hamasat_settings',
];
$renamed = [];
foreach ($legacyMap as $old => $new) {
    try {
        $exOld = $db->query("SHOW TABLES LIKE " . $db->quote($old))->fetch();
        $exNew = $db->query("SHOW TABLES LIKE " . $db->quote($new))->fetch();
        if ($exOld && !$exNew) {
            $db->exec("RENAME TABLE `$old` TO `$new`");
            $renamed[] = "$old -> $new";
        }
    } catch (Throwable $e) { /* ignore */ }
}

$statements = [

"CREATE TABLE IF NOT EXISTS hamasat_categories (
  id           VARCHAR(64)  PRIMARY KEY,
  name_fr      VARCHAR(190) NOT NULL,
  name_ar      VARCHAR(190) NOT NULL,
  name_en      VARCHAR(190) NOT NULL,
  tagline_fr   VARCHAR(255) NULL,
  tagline_ar   VARCHAR(255) NULL,
  tagline_en   VARCHAR(255) NULL,
  description_fr TEXT NULL,
  description_ar TEXT NULL,
  description_en TEXT NULL,
  image_url    TEXT NULL,
  image_path   VARCHAR(255) NULL,
  sort_order   INT NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

"CREATE TABLE IF NOT EXISTS hamasat_products (
  id              CHAR(36) PRIMARY KEY,
  slug            VARCHAR(190) NOT NULL UNIQUE,
  category_id     VARCHAR(64) NOT NULL,
  name_fr         VARCHAR(255) NOT NULL,
  name_ar         VARCHAR(255) NOT NULL,
  name_en         VARCHAR(255) NOT NULL,
  short_desc_fr   TEXT,
  short_desc_ar   TEXT,
  short_desc_en   TEXT,
  description_fr  MEDIUMTEXT,
  description_ar  MEDIUMTEXT,
  description_en  MEDIUMTEXT,
  price           DECIMAL(10,3) NOT NULL DEFAULT 0,
  old_price       DECIMAL(10,3) NULL,
  in_stock        TINYINT(1) NOT NULL DEFAULT 1,
  stock_qty       INT NULL,
  badge           ENUM('new','bestseller','promo') NULL,
  rating          DECIMAL(2,1) NOT NULL DEFAULT 4.5,
  sort_order      INT NOT NULL DEFAULT 0,
  is_published    TINYINT(1) NOT NULL DEFAULT 1,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_products_category (category_id),
  INDEX idx_products_published (is_published),
  CONSTRAINT hamasat_fk_products_category FOREIGN KEY (category_id) REFERENCES hamasat_categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

"CREATE TABLE IF NOT EXISTS hamasat_product_images (
  id           CHAR(36) PRIMARY KEY,
  product_id   CHAR(36) NOT NULL,
  url          TEXT NOT NULL,
  storage_path VARCHAR(255) NULL,
  alt_text     VARCHAR(255) NULL,
  position     INT NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pi_product (product_id, position),
  CONSTRAINT hamasat_fk_pi_product FOREIGN KEY (product_id) REFERENCES hamasat_products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

"CREATE TABLE IF NOT EXISTS hamasat_product_specs (
  id          CHAR(36) PRIMARY KEY,
  product_id  CHAR(36) NOT NULL,
  position    INT NOT NULL DEFAULT 0,
  key_fr      VARCHAR(255) NOT NULL,
  key_ar      VARCHAR(255) NOT NULL,
  key_en      VARCHAR(255) NOT NULL,
  value_fr    TEXT NOT NULL,
  value_ar    TEXT NOT NULL,
  value_en    TEXT NOT NULL,
  INDEX idx_ps_product (product_id, position),
  CONSTRAINT hamasat_fk_ps_product FOREIGN KEY (product_id) REFERENCES hamasat_products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

"CREATE TABLE IF NOT EXISTS hamasat_orders (
  id                   CHAR(36) PRIMARY KEY,
  order_number         VARCHAR(64) NOT NULL UNIQUE,
  user_id              CHAR(36) NULL,
  customer_full_name   VARCHAR(190) NOT NULL,
  customer_email       VARCHAR(190) NOT NULL,
  customer_phone       VARCHAR(64)  NOT NULL,
  shipping_address     VARCHAR(255) NOT NULL,
  shipping_city        VARCHAR(120) NOT NULL,
  shipping_governorate VARCHAR(120) NOT NULL,
  shipping_postal      VARCHAR(20)  NOT NULL,
  shipping_notes       TEXT NULL,
  payment_method       ENUM('cod') NOT NULL DEFAULT 'cod',
  status               ENUM('pending','confirmed','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  subtotal             DECIMAL(10,3) NOT NULL DEFAULT 0,
  shipping_cost        DECIMAL(10,3) NOT NULL DEFAULT 0,
  total                DECIMAL(10,3) NOT NULL DEFAULT 0,
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_orders_status (status),
  INDEX idx_orders_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

"CREATE TABLE IF NOT EXISTS hamasat_order_items (
  id            CHAR(36) PRIMARY KEY,
  order_id      CHAR(36) NOT NULL,
  product_id    CHAR(36) NULL,
  product_name  VARCHAR(255) NOT NULL,
  product_image TEXT NULL,
  unit_price    DECIMAL(10,3) NOT NULL,
  quantity      INT NOT NULL,
  line_total    DECIMAL(10,3) NOT NULL DEFAULT 0,
  INDEX idx_oi_order (order_id),
  CONSTRAINT hamasat_fk_oi_order FOREIGN KEY (order_id) REFERENCES hamasat_orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

"CREATE TABLE IF NOT EXISTS hamasat_contact_messages (
  id         CHAR(36) PRIMARY KEY,
  full_name  VARCHAR(190) NOT NULL,
  email      VARCHAR(190) NOT NULL,
  phone      VARCHAR(64) NULL,
  message    TEXT NOT NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

"CREATE TABLE IF NOT EXISTS hamasat_settings (
  `key`      VARCHAR(120) PRIMARY KEY,
  `value`    LONGTEXT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

"CREATE TABLE IF NOT EXISTS hamasat_subcategories (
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
  CONSTRAINT hamasat_fk_subcat_category FOREIGN KEY (category_id) REFERENCES hamasat_categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

];

$created = [];
foreach ($statements as $sql) {
    $db->exec($sql);
    if (preg_match('/CREATE TABLE IF NOT EXISTS\s+([a-z_]+)/i', $sql, $m)) $created[] = $m[1];
}

// ----- Idempotent ALTERs for existing installs (add new category columns) -----
$catCols = [
  'tagline_fr'     => "ALTER TABLE hamasat_categories ADD COLUMN tagline_fr VARCHAR(255) NULL AFTER name_en",
  'tagline_ar'     => "ALTER TABLE hamasat_categories ADD COLUMN tagline_ar VARCHAR(255) NULL AFTER tagline_fr",
  'tagline_en'     => "ALTER TABLE hamasat_categories ADD COLUMN tagline_en VARCHAR(255) NULL AFTER tagline_ar",
  'description_fr' => "ALTER TABLE hamasat_categories ADD COLUMN description_fr TEXT NULL AFTER tagline_en",
  'description_ar' => "ALTER TABLE hamasat_categories ADD COLUMN description_ar TEXT NULL AFTER description_fr",
  'description_en' => "ALTER TABLE hamasat_categories ADD COLUMN description_en TEXT NULL AFTER description_ar",
  'image_url'      => "ALTER TABLE hamasat_categories ADD COLUMN image_url TEXT NULL AFTER description_en",
  'image_path'     => "ALTER TABLE hamasat_categories ADD COLUMN image_path VARCHAR(255) NULL AFTER image_url",
];
foreach ($catCols as $col => $sql) {
    try {
        $exists = $db->prepare("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME='hamasat_categories' AND COLUMN_NAME=?");
        $exists->execute([$col]);
        if ((int)$exists->fetchColumn() === 0) $db->exec($sql);
    } catch (Throwable $e) { /* ignore */ }
}

// ----- Idempotent: add subcategory_id to products -----
try {
    $ex = $db->prepare("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME='hamasat_products' AND COLUMN_NAME='subcategory_id'");
    $ex->execute();
    if ((int)$ex->fetchColumn() === 0) {
        $db->exec("ALTER TABLE hamasat_products ADD COLUMN subcategory_id CHAR(36) NULL AFTER category_id");
        try { $db->exec("ALTER TABLE hamasat_products ADD INDEX idx_products_subcategory (subcategory_id)"); } catch (Throwable $e) {}
        try { $db->exec("ALTER TABLE hamasat_products ADD CONSTRAINT hamasat_fk_products_subcategory FOREIGN KEY (subcategory_id) REFERENCES hamasat_subcategories(id) ON DELETE SET NULL"); } catch (Throwable $e) {}
    }
} catch (Throwable $e) {}

// ----- Idempotent: remove Flouci -----
try { $db->exec("UPDATE hamasat_orders SET payment_method='cod' WHERE payment_method='flouci'"); } catch (Throwable $e) {}
try { $db->exec("ALTER TABLE hamasat_orders MODIFY COLUMN payment_method ENUM('cod') NOT NULL DEFAULT 'cod'"); } catch (Throwable $e) {}
try { $db->exec("DROP TABLE IF EXISTS hamasat_payment_events"); } catch (Throwable $e) {}
try { $db->exec("DELETE FROM hamasat_settings WHERE `key` LIKE 'flouci_payment_%'"); } catch (Throwable $e) {}


// Seed categories
$seed = $db->prepare("INSERT IGNORE INTO hamasat_categories (id, name_fr, name_ar, name_en, sort_order)
                      VALUES (?,?,?,?,?)");
$seed->execute(['iptv',    'Abonnements IPTV', 'اشتراكات IPTV',    'IPTV Subscriptions', 1]);
$seed->execute(['bein',    'Pack beIN Sports', 'باقة beIN Sports', 'beIN Sports Packs',  2]);
$seed->execute(['android', 'Box Android TV',   'بوكس أندرويد TV',  'Android TV Boxes',   3]);

// Seed default settings
$ss = $db->prepare("INSERT IGNORE INTO hamasat_settings (`key`, `value`) VALUES (?, ?)");
$ss->execute(['shipping', json_encode(['flat_rate_tnd'=>8, 'free_threshold_tnd'=>200])]);
$ss->execute(['store',    json_encode(['name'=>'HamaElectroSat', 'currency'=>'TND', 'country'=>'TN'])]);

ensureUploadsDir();

jsonResponse([
    'success' => true,
    'message' => 'Installation complete',
    'tables'  => $created,
    'renamed' => $renamed,
    'prefix'  => 'hamasat_',
]);
?>