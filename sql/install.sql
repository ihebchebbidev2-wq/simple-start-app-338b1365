-- ===========================================================================
-- HamaElectroSat — Complete MySQL install (tables + seeds + 33 products)
-- Run once on your MySQL DB (luccybcdb). All table names prefixed hamasat_.
-- ===========================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Drop tables in reverse-dependency order so foreign-key constraint names
-- (e.g. hamasat_fk_products_category, hamasat_fk_pi_product, hamasat_fk_ps_product, hamasat_fk_oi_order) are
-- released before we re-create them. This makes the script idempotent and
-- avoids "Duplicate foreign key constraint name" (MySQL error 1826).
DROP TABLE IF EXISTS hamasat_payment_events;
DROP TABLE IF EXISTS hamasat_order_items;
DROP TABLE IF EXISTS hamasat_orders;
DROP TABLE IF EXISTS hamasat_product_specs;
DROP TABLE IF EXISTS hamasat_product_images;
DROP TABLE IF EXISTS hamasat_products;
DROP TABLE IF EXISTS hamasat_categories;
DROP TABLE IF EXISTS hamasat_contact_messages;
DROP TABLE IF EXISTS hamasat_settings;

-- 1. CATEGORIES
CREATE TABLE IF NOT EXISTS hamasat_categories (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. PRODUCTS
CREATE TABLE IF NOT EXISTS hamasat_products (
  id              CHAR(36) PRIMARY KEY,
  slug            VARCHAR(190) NOT NULL UNIQUE,
  category_id     VARCHAR(64) NOT NULL,
  name_fr         VARCHAR(255) NOT NULL,
  name_ar         VARCHAR(255) NOT NULL,
  name_en         VARCHAR(255) NOT NULL,
  short_desc_fr   TEXT, short_desc_ar TEXT, short_desc_en TEXT,
  description_fr  MEDIUMTEXT, description_ar MEDIUMTEXT, description_en MEDIUMTEXT,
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. PRODUCT IMAGES
CREATE TABLE IF NOT EXISTS hamasat_product_images (
  id           CHAR(36) PRIMARY KEY,
  product_id   CHAR(36) NOT NULL,
  url          TEXT NOT NULL,
  storage_path VARCHAR(255) NULL,
  alt_text     VARCHAR(255) NULL,
  position     INT NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pi_product (product_id, position),
  CONSTRAINT hamasat_fk_pi_product FOREIGN KEY (product_id) REFERENCES hamasat_products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. PRODUCT SPECS
CREATE TABLE IF NOT EXISTS hamasat_product_specs (
  id          CHAR(36) PRIMARY KEY,
  product_id  CHAR(36) NOT NULL,
  position    INT NOT NULL DEFAULT 0,
  key_fr      VARCHAR(255) NOT NULL, key_ar VARCHAR(255) NOT NULL, key_en VARCHAR(255) NOT NULL,
  value_fr    TEXT NOT NULL, value_ar TEXT NOT NULL, value_en TEXT NOT NULL,
  INDEX idx_ps_product (product_id, position),
  CONSTRAINT hamasat_fk_ps_product FOREIGN KEY (product_id) REFERENCES hamasat_products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. ORDERS
CREATE TABLE IF NOT EXISTS hamasat_orders (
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
  payment_method       ENUM('cod','flouci') NOT NULL DEFAULT 'cod',
  status               ENUM('pending','confirmed','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  subtotal             DECIMAL(10,3) NOT NULL DEFAULT 0,
  shipping_cost        DECIMAL(10,3) NOT NULL DEFAULT 0,
  total                DECIMAL(10,3) NOT NULL DEFAULT 0,
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_orders_status (status),
  INDEX idx_orders_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. ORDER ITEMS
CREATE TABLE IF NOT EXISTS hamasat_order_items (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. CONTACT MESSAGES
CREATE TABLE IF NOT EXISTS hamasat_contact_messages (
  id         CHAR(36) PRIMARY KEY,
  full_name  VARCHAR(190) NOT NULL,
  email      VARCHAR(190) NOT NULL,
  phone      VARCHAR(64) NULL,
  message    TEXT NOT NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. SETTINGS
CREATE TABLE IF NOT EXISTS hamasat_settings (
  `key`      VARCHAR(120) PRIMARY KEY,
  `value`    LONGTEXT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. PAYMENT EVENTS (Flouci verify/webhook audit log)
CREATE TABLE IF NOT EXISTS hamasat_payment_events (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id    VARCHAR(64) NULL,
  payment_id  VARCHAR(128) NULL,
  source      VARCHAR(32) NOT NULL COMMENT 'create | verify-manual | verify-return | webhook',
  status      VARCHAR(32) NULL,
  http_code   INT NULL,
  message     TEXT NULL,
  raw         MEDIUMTEXT NULL,
  ip          VARCHAR(64) NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_order   (order_id),
  INDEX idx_payment (payment_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO hamasat_categories (id,name_fr,name_ar,name_en,sort_order) VALUES
  ('iptv','Abonnements IPTV','اشتراكات IPTV','IPTV Subscriptions',1),
  ('bein','Pack beIN Sports','باقة beIN Sports','beIN Sports Packs',2),
  ('android','Box Android TV','بوكس أندرويد TV','Android TV Boxes',3);

-- ============ Seed: settings ============
INSERT IGNORE INTO hamasat_settings (`key`, `value`) VALUES
  ('shipping','{"flat_rate_tnd":8,"free_threshold_tnd":200}'),
  ('store','{"name":"HamaElectroSat","currency":"TND","country":"TN"}');

-- ============ Seed: 34 default products ============
-- avatar-pro-sans-diwan
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('da1b165d-ff52-4ee9-8c79-c1613a9e6d4d','avatar-pro-sans-diwan','iptv',
     'Avatar Pro IPTV — Sans Diwan','Avatar Pro IPTV — بدون ديوان','Avatar Pro IPTV — without Diwan',
     'Abonnement IPTV 12 mois, sans Diwan.','اشتراك IPTV 12 شهرًا، بدون ديوان.','12-month IPTV subscription, no Diwan.',
     'Abonnement Avatar Pro IPTV 12 mois sans Diwan. Accès à des milliers de chaînes mondiales en HD/4K, films, séries et sport. Compatible avec tous les box Android, smartphones et smart TV.','اشتراك Avatar Pro IPTV لمدة 12 شهرًا بدون ديوان. الوصول إلى آلاف القنوات العالمية بدقة HD/4K، الأفلام والمسلسلات والرياضة. متوافق مع جميع أجهزة Android والهواتف والتلفزيونات الذكية.','Avatar Pro IPTV 12-month subscription without Diwan. Access to thousands of global channels in HD/4K, movies, series and sport. Works on all Android boxes, smartphones and smart TVs.',
     49,NULL,1,'bestseller',
     4.8,0,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('dd23c5dd-e3ea-4eb9-9cc9-49c0b7335eb0','da1b165d-ff52-4ee9-8c79-c1613a9e6d4d','iptv-avatar-pro.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('5da6c545-9301-4767-a40f-9074aaf9a6aa','da1b165d-ff52-4ee9-8c79-c1613a9e6d4d',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('1f20f922-0496-4021-951e-3f8813386692','da1b165d-ff52-4ee9-8c79-c1613a9e6d4d',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('bdf241fe-926e-4c39-8b78-5a452bb5131f','da1b165d-ff52-4ee9-8c79-c1613a9e6d4d',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('3078f706-0b8f-4ae6-bb95-e9e477eb5a80','da1b165d-ff52-4ee9-8c79-c1613a9e6d4d',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- avatar-pro-avec-diwan
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('4b12ffa5-3f0c-44d3-9faa-ccee2070aee1','avatar-pro-avec-diwan','iptv',
     'Avatar Pro IPTV — Avec Diwan','Avatar Pro IPTV — مع ديوان','Avatar Pro IPTV — with Diwan',
     'Abonnement IPTV 12 mois, Diwan inclus.','اشتراك IPTV 12 شهرًا، يشمل ديوان.','12-month IPTV subscription with Diwan.',
     'Abonnement Avatar Pro IPTV 12 mois avec Diwan inclus. Profitez aussi des chaînes Diwan en plus du bouquet international, sport et VOD.','اشتراك Avatar Pro IPTV لمدة 12 شهرًا مع ديوان. استمتع أيضًا بقنوات ديوان بالإضافة إلى الباقة الدولية والرياضة والمحتوى المرئي.','Avatar Pro IPTV 12-month subscription with Diwan included. Enjoy Diwan channels alongside the international bundle, sport and VOD.',
     55,NULL,1,NULL,
     4.8,1,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('25c17552-be6c-4c30-9dfb-d61d3448a130','4b12ffa5-3f0c-44d3-9faa-ccee2070aee1','iptv-avatar-pro.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('d3a3646a-170a-4983-91ee-a7564b42f471','4b12ffa5-3f0c-44d3-9faa-ccee2070aee1',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('74e82156-ae1d-420b-ad72-cee77460cc76','4b12ffa5-3f0c-44d3-9faa-ccee2070aee1',1,
       'Diwan','ديوان','Diwan',
       'Inclus','مُضمَّن','Included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('15e24dd4-3766-4c3f-b819-01959864d7a4','4b12ffa5-3f0c-44d3-9faa-ccee2070aee1',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('66d13199-146a-44a8-93a7-ba0b8d53db94','4b12ffa5-3f0c-44d3-9faa-ccee2070aee1',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- es-iptv-sans-diwan
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('9c73ac69-b0ca-4ab6-bd03-b6ea6e9dfe4a','es-iptv-sans-diwan','iptv',
     'ES IPTV — Sans Diwan','ES IPTV — بدون ديوان','ES IPTV — without Diwan',
     'ES IPTV 12 mois, sans Diwan.','ES IPTV 12 شهرًا، بدون ديوان.','ES IPTV 12 months, no Diwan.',
     'Abonnement ES IPTV 12 mois sans Diwan. Bouquet international, sport et VOD en HD.','اشتراك ES IPTV لمدة 12 شهرًا بدون ديوان. باقة دولية، رياضة وفيديو حسب الطلب بدقة HD.','ES IPTV 12-month subscription without Diwan. International bundle, sport and VOD in HD.',
     49,NULL,1,NULL,
     4.6,2,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('9afd4667-3614-4a62-a73a-bfc01fc0d4ac','9c73ac69-b0ca-4ab6-bd03-b6ea6e9dfe4a','iptv-es.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('4dfc5457-1eb2-4407-9362-647f987eb7a1','9c73ac69-b0ca-4ab6-bd03-b6ea6e9dfe4a',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('d480513a-67e1-4231-a3ef-833768cc1c11','9c73ac69-b0ca-4ab6-bd03-b6ea6e9dfe4a',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6c2d8748-e31b-42c1-8d43-ccb177b6c5ea','9c73ac69-b0ca-4ab6-bd03-b6ea6e9dfe4a',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('57737f36-2c78-45d5-be11-242e0797340d','9c73ac69-b0ca-4ab6-bd03-b6ea6e9dfe4a',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- es-iptv-avec-diwan
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('f5417f93-35b1-49b5-835e-4808dc9ba07d','es-iptv-avec-diwan','iptv',
     'ES IPTV — Avec Diwan','ES IPTV — مع ديوان','ES IPTV — with Diwan',
     'ES IPTV 12 mois, Diwan inclus.','ES IPTV 12 شهرًا، يشمل ديوان.','ES IPTV 12 months with Diwan.',
     'Abonnement ES IPTV 12 mois avec Diwan. Bouquet complet incluant les chaînes Diwan.','اشتراك ES IPTV لمدة 12 شهرًا مع ديوان. باقة كاملة تشمل قنوات ديوان.','ES IPTV 12-month subscription with Diwan. Full bundle including Diwan channels.',
     65,NULL,1,NULL,
     4.6,3,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('1709d279-b381-4dd9-a716-de7d11071683','f5417f93-35b1-49b5-835e-4808dc9ba07d','iptv-es.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('d8c3ae4d-3263-4ef5-aa99-7092f66695ad','f5417f93-35b1-49b5-835e-4808dc9ba07d',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('4e1875f4-db1b-4889-8358-1e12407b4ed0','f5417f93-35b1-49b5-835e-4808dc9ba07d',1,
       'Diwan','ديوان','Diwan',
       'Inclus','مُضمَّن','Included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('86518f46-1d82-400a-b05e-474ff0921ba5','f5417f93-35b1-49b5-835e-4808dc9ba07d',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('5434c1d2-ab45-4116-a9b5-52525e84930a','f5417f93-35b1-49b5-835e-4808dc9ba07d',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- orca-sans-diwan
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('15666757-91c8-41bb-8d8a-3769bc1db6f5','orca-sans-diwan','iptv',
     'Orca IPTV — Sans Diwan','Orca IPTV — بدون ديوان','Orca IPTV — without Diwan',
     'Orca IPTV 12 mois, sans Diwan.','Orca IPTV 12 شهرًا، بدون ديوان.','Orca IPTV 12 months, no Diwan.',
     'Abonnement Orca IPTV 12 mois sans Diwan. Serveur stable avec une large variété de chaînes mondiales.','اشتراك Orca IPTV لمدة 12 شهرًا بدون ديوان. خادم مستقر مع مجموعة واسعة من القنوات العالمية.','Orca IPTV 12-month subscription without Diwan. Stable server with a wide variety of global channels.',
     45,NULL,1,'promo',
     4.5,4,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('b8cc7aee-bde2-430b-951a-0f4106497aa7','15666757-91c8-41bb-8d8a-3769bc1db6f5','iptv-orca.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('bf0eafc1-4d17-449e-aa89-c0e1eee34be7','15666757-91c8-41bb-8d8a-3769bc1db6f5',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('2f051dce-b48d-4817-ae4b-51aeb2eb873f','15666757-91c8-41bb-8d8a-3769bc1db6f5',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('8f8ab60a-9b85-455a-84a4-658fdfd393ce','15666757-91c8-41bb-8d8a-3769bc1db6f5',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('17915a14-c8a0-4a4e-992a-de838c230d09','15666757-91c8-41bb-8d8a-3769bc1db6f5',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- orca-avec-diwan
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('61b1ae27-f5bb-45ce-be5a-d879b2b665c2','orca-avec-diwan','iptv',
     'Orca IPTV — Avec Diwan','Orca IPTV — مع ديوان','Orca IPTV — with Diwan',
     'Orca IPTV 12 mois, Diwan inclus.','Orca IPTV 12 شهرًا، يشمل ديوان.','Orca IPTV 12 months with Diwan.',
     'Abonnement Orca IPTV 12 mois avec Diwan. Pack complet avec chaînes Diwan en plus.','اشتراك Orca IPTV لمدة 12 شهرًا مع ديوان. باقة كاملة تشمل قنوات ديوان.','Orca IPTV 12-month subscription with Diwan. Full pack with Diwan channels included.',
     69,NULL,1,NULL,
     4.5,5,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('56b9669c-7e94-4dd2-be53-7c4a20a8a8eb','61b1ae27-f5bb-45ce-be5a-d879b2b665c2','iptv-orca.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('4ccd4ff6-f2d1-4646-a898-d20794cf1e6e','61b1ae27-f5bb-45ce-be5a-d879b2b665c2',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('82073a12-74ba-495b-8f5e-7f381e2f402e','61b1ae27-f5bb-45ce-be5a-d879b2b665c2',1,
       'Diwan','ديوان','Diwan',
       'Inclus','مُضمَّن','Included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('bab503c1-decf-4dd9-a865-b096782df1f5','61b1ae27-f5bb-45ce-be5a-d879b2b665c2',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('15c2d545-a027-4f92-9a1a-53500f797611','61b1ae27-f5bb-45ce-be5a-d879b2b665c2',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- matador-iptv
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('e0706bad-89fe-44f2-a3a9-6919f2f9a70e','matador-iptv','iptv',
     'Matador IPTV','Matador IPTV','Matador IPTV',
     'Abonnement Matador 12 mois.','اشتراك Matador 12 شهرًا.','Matador 12-month subscription.',
     'Abonnement Matador IPTV 12 mois. Excellent rapport qualité-prix, idéal pour le sport et les chaînes arabes.','اشتراك Matador IPTV لمدة 12 شهرًا. جودة ممتازة بسعر مناسب، مثالي للرياضة والقنوات العربية.','Matador IPTV 12-month subscription. Great value, ideal for sport and Arabic channels.',
     35,NULL,1,NULL,
     4.4,6,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('da4d2e99-20bd-4231-af3c-dd60f3389b1b','e0706bad-89fe-44f2-a3a9-6919f2f9a70e','iptv-matador.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('10d71188-31a7-4df2-a049-4a0e55dba6d0','e0706bad-89fe-44f2-a3a9-6919f2f9a70e',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('2033e37e-bebc-4122-9c86-88bbcdfacaa2','e0706bad-89fe-44f2-a3a9-6919f2f9a70e',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('ab823eaf-c971-4f50-b7f6-0e6779ea914e','e0706bad-89fe-44f2-a3a9-6919f2f9a70e',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('95dde124-3359-42da-af6f-aefb841e07d0','e0706bad-89fe-44f2-a3a9-6919f2f9a70e',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- mmtv
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('d5cb7535-87d2-4a9f-8e80-acd2a129c669','mmtv','iptv',
     'MMTV IPTV','MMTV IPTV','MMTV IPTV',
     'Abonnement MMTV 12 mois économique.','اشتراك MMTV 12 شهرًا اقتصادي.','Affordable MMTV 12-month subscription.',
     'Abonnement MMTV IPTV 12 mois. Solution économique avec accès à de nombreuses chaînes en HD.','اشتراك MMTV IPTV لمدة 12 شهرًا. حل اقتصادي مع الوصول إلى العديد من القنوات بدقة HD.','MMTV IPTV 12-month subscription. Affordable solution with access to many HD channels.',
     30,NULL,1,NULL,
     4.3,7,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('a97802be-69cc-4684-912a-69b0181c1e7e','d5cb7535-87d2-4a9f-8e80-acd2a129c669','iptv-mmtv.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('5ea31da7-994d-48bf-9173-daddea396d0e','d5cb7535-87d2-4a9f-8e80-acd2a129c669',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('be82bd63-2b73-4e89-b66f-5b470ff62560','d5cb7535-87d2-4a9f-8e80-acd2a129c669',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('1e5b0b14-c5c6-4036-9eed-b5e74b939702','d5cb7535-87d2-4a9f-8e80-acd2a129c669',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('1c33d502-fd21-49d8-b33d-58cd55bed8d1','d5cb7535-87d2-4a9f-8e80-acd2a129c669',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- prince-iptv-pro
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('8c0a6c2d-8c26-4705-91ba-3fd6bbb47da2','prince-iptv-pro','iptv',
     'Prince IPTV Pro','Prince IPTV Pro','Prince IPTV Pro',
     'Abonnement Prince Pro 12 mois.','اشتراك Prince Pro 12 شهرًا.','Prince Pro 12-month subscription.',
     'Abonnement Prince IPTV Pro 12 mois. Bouquet riche, serveur fiable et stable.','اشتراك Prince IPTV Pro لمدة 12 شهرًا. باقة غنية وخادم موثوق ومستقر.','Prince IPTV Pro 12-month subscription. Rich bundle, reliable and stable server.',
     30,NULL,1,NULL,
     4.4,8,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('c53c111f-264c-452d-9d7d-868c633b6c2a','8c0a6c2d-8c26-4705-91ba-3fd6bbb47da2','iptv-prince.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('ecc31021-ce86-4333-b736-d65013bceadb','8c0a6c2d-8c26-4705-91ba-3fd6bbb47da2',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('2b9960e0-f223-45b0-90b6-d68c5aedccbb','8c0a6c2d-8c26-4705-91ba-3fd6bbb47da2',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('d2c50a37-99a9-47d6-b645-225558707acf','8c0a6c2d-8c26-4705-91ba-3fd6bbb47da2',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('c7e469ec-d955-474d-af82-b3e5cc633126','8c0a6c2d-8c26-4705-91ba-3fd6bbb47da2',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- sstv
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('b5a65307-6e01-4b1a-852f-fed1093f31b4','sstv','iptv',
     'SSTV IPTV','SSTV IPTV','SSTV IPTV',
     'Abonnement SSTV 12 mois.','اشتراك SSTV 12 شهرًا.','SSTV 12-month subscription.',
     'Abonnement SSTV IPTV 12 mois. Idéal pour la TV en famille, large choix de chaînes.','اشتراك SSTV IPTV لمدة 12 شهرًا. مثالي لتلفزيون العائلة مع تشكيلة واسعة من القنوات.','SSTV IPTV 12-month subscription. Great for family TV with a wide channel selection.',
     35,NULL,1,NULL,
     4.3,9,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('9f5a9bd1-0df8-43f1-a424-ec0188410239','b5a65307-6e01-4b1a-852f-fed1093f31b4','iptv-sstv.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('ececf551-c345-4fa3-9257-de7bcd40d635','b5a65307-6e01-4b1a-852f-fed1093f31b4',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('510dd7d1-ffe6-4ca5-ac98-a0c977044be9','b5a65307-6e01-4b1a-852f-fed1093f31b4',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('9217e5b9-1d86-4d7c-83db-378851fccd6d','b5a65307-6e01-4b1a-852f-fed1093f31b4',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('4a583cd2-a0e6-4075-824f-561fdf407923','b5a65307-6e01-4b1a-852f-fed1093f31b4',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- alpha-iptv-pack-kemla
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('35ed1f10-a83d-4d23-a206-2cd83af98199','alpha-iptv-pack-kemla','iptv',
     'Alpha IPTV — Pack Kemla','Alpha IPTV — باقة كاملة','Alpha IPTV — Full Pack',
     'Pack Alpha complet, premium 12 mois.','باقة Alpha كاملة، بريميوم 12 شهرًا.','Full Alpha premium 12-month pack.',
     'Abonnement Alpha IPTV pack complet 12 mois (kemla). Toutes les chaînes premium, sport, VOD, séries et plus.','اشتراك Alpha IPTV الباقة الكاملة لمدة 12 شهرًا. جميع القنوات بريميوم، الرياضة، الفيديو حسب الطلب والمسلسلات.','Alpha IPTV full pack 12-month subscription. All premium channels, sport, VOD, series and more.',
     99,NULL,1,'bestseller',
     4.9,10,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('913e4d08-09de-485b-93bd-07a533261485','35ed1f10-a83d-4d23-a206-2cd83af98199','iptv-alpha.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('5a55c700-26e4-4d2c-93c3-29de336ad2ef','35ed1f10-a83d-4d23-a206-2cd83af98199',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('3245adeb-373b-43d8-b356-9c58b72c913c','35ed1f10-a83d-4d23-a206-2cd83af98199',1,
       'Diwan','ديوان','Diwan',
       'Inclus','مُضمَّن','Included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('d87f7432-1615-49fe-8c81-f49a0ce7d7ef','35ed1f10-a83d-4d23-a206-2cd83af98199',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6ec57b5c-e76e-45e1-8ce9-354c823d6ae9','35ed1f10-a83d-4d23-a206-2cd83af98199',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- tanit-iptv
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('455db69e-d9fb-4b07-a528-c711e09f5607','tanit-iptv','iptv',
     'Tanit IPTV','Tanit IPTV','Tanit IPTV',
     'Abonnement Tanit 12 mois, marque tunisienne.','اشتراك Tanit 12 شهرًا، علامة تونسية.','Tanit 12-month subscription, Tunisian brand.',
     'Abonnement Tanit IPTV 12 mois. Solution locale avec une excellente couverture des chaînes arabes.','اشتراك Tanit IPTV لمدة 12 شهرًا. حل محلي مع تغطية ممتازة للقنوات العربية.','Tanit IPTV 12-month subscription. Local solution with excellent Arabic channel coverage.',
     30,NULL,1,NULL,
     4.5,11,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('64100492-40c3-4896-8e81-0d074d1eb613','455db69e-d9fb-4b07-a528-c711e09f5607','iptv-tanit.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('4f9da4a6-1311-49be-bff2-410019426d92','455db69e-d9fb-4b07-a528-c711e09f5607',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('0b6bccda-68c9-4941-a2e3-856204f274c1','455db69e-d9fb-4b07-a528-c711e09f5607',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('ee550139-8ef5-403e-aa7e-55f47b48ec24','455db69e-d9fb-4b07-a528-c711e09f5607',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('504e3ca7-d10b-4558-87b1-7d798f8ab611','455db69e-d9fb-4b07-a528-c711e09f5607',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- nova-avec-diwan
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('d6618ba1-26cd-4fed-9f74-0b709236a9d8','nova-avec-diwan','iptv',
     'Nova IPTV — Avec Diwan','Nova IPTV — مع ديوان','Nova IPTV — with Diwan',
     'Nova IPTV 12 mois, Diwan inclus.','Nova IPTV 12 شهرًا، يشمل ديوان.','Nova IPTV 12 months with Diwan.',
     'Abonnement Nova IPTV 12 mois avec Diwan. Très bonne stabilité, bouquet riche.','اشتراك Nova IPTV لمدة 12 شهرًا مع ديوان. استقرار ممتاز وباقة غنية.','Nova IPTV 12-month subscription with Diwan. Excellent stability, rich bundle.',
     49,NULL,1,NULL,
     4.6,12,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('8e870462-c875-4924-8db7-ec5b552844db','d6618ba1-26cd-4fed-9f74-0b709236a9d8','iptv-nova.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('e8e03785-a5b0-4b54-8c49-4439d809c55b','d6618ba1-26cd-4fed-9f74-0b709236a9d8',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6372c07c-3d14-4f53-94af-ad649eef7f08','d6618ba1-26cd-4fed-9f74-0b709236a9d8',1,
       'Diwan','ديوان','Diwan',
       'Inclus','مُضمَّن','Included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('a50f70e9-a3a9-4c33-9599-f8a7dd195da4','d6618ba1-26cd-4fed-9f74-0b709236a9d8',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6b2bd465-669b-41e6-be82-5b8d1d8a12b2','d6618ba1-26cd-4fed-9f74-0b709236a9d8',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- strong-8k-vip
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('116c9e7c-8817-43c3-9a50-9b657bfed21f','strong-8k-vip','iptv',
     'Strong 8K VIP','Strong 8K VIP','Strong 8K VIP',
     'Abonnement premium 8K VIP 12 mois.','اشتراك بريميوم 8K VIP 12 شهرًا.','Premium 8K VIP 12-month subscription.',
     'Abonnement Strong 8K VIP 12 mois. Le top de la qualité jusqu''à 8K, serveur ultra stable, toutes les options premium.','اشتراك Strong 8K VIP لمدة 12 شهرًا. أعلى جودة تصل إلى 8K، خادم فائق الاستقرار، جميع الخيارات بريميوم.','Strong 8K VIP 12-month subscription. Top quality up to 8K, ultra-stable server, all premium options.',
     119,NULL,1,'new',
     4.9,13,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('9069a966-dc91-4350-b58f-1c51166de5c7','116c9e7c-8817-43c3-9a50-9b657bfed21f','iptv-strong8k.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('a411ae54-d3dd-4f41-88cd-c5504796cf29','116c9e7c-8817-43c3-9a50-9b657bfed21f',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('5758ea44-fc7c-4bea-98fa-51dfd605d75b','116c9e7c-8817-43c3-9a50-9b657bfed21f',1,
       'Diwan','ديوان','Diwan',
       'Inclus','مُضمَّن','Included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('7f3a30b9-9b27-46fc-a9b8-fc41b9879402','116c9e7c-8817-43c3-9a50-9b657bfed21f',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('21f56de2-41de-40f3-bab6-e416614c0264','116c9e7c-8817-43c3-9a50-9b657bfed21f',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- iron-iptv
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('b7f1914d-6be4-4ca4-9d13-53c05695f77e','iron-iptv','iptv',
     'Iron IPTV','Iron IPTV','Iron IPTV',
     'Abonnement Iron 12 mois robuste.','اشتراك Iron 12 شهرًا قوي.','Rock-solid Iron 12-month subscription.',
     'Abonnement Iron IPTV 12 mois. Serveur robuste et fiable, large bouquet international.','اشتراك Iron IPTV لمدة 12 شهرًا. خادم قوي وموثوق وباقة دولية واسعة.','Iron IPTV 12-month subscription. Robust and reliable server, wide international bundle.',
     69,NULL,1,NULL,
     4.7,14,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('5ce4e1e3-4424-459c-b113-7f06e3647861','b7f1914d-6be4-4ca4-9d13-53c05695f77e','iptv-iron.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('5f75e6fd-b999-4791-b6e3-44d2ee8d38d6','b7f1914d-6be4-4ca4-9d13-53c05695f77e',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('553058dc-d53f-4402-976c-78669f9fb715','b7f1914d-6be4-4ca4-9d13-53c05695f77e',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('2583e3eb-0cdf-4dfb-be16-a440edaad839','b7f1914d-6be4-4ca4-9d13-53c05695f77e',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('b4f8b680-c143-40d9-aeba-ef9384ef63df','b7f1914d-6be4-4ca4-9d13-53c05695f77e',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- king-365
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('e6c49159-a5da-49c8-91fd-5a9379502d20','king-365','iptv',
     'King 365 IPTV','King 365 IPTV','King 365 IPTV',
     'Abonnement King 365 premium 12 mois.','اشتراك King 365 بريميوم 12 شهرًا.','King 365 premium 12-month subscription.',
     'Abonnement King 365 IPTV 12 mois. Une référence du marché, qualité 4K, énorme bouquet, serveur ultra stable.','اشتراك King 365 IPTV لمدة 12 شهرًا. مرجع في السوق بجودة 4K وباقة ضخمة وخادم فائق الاستقرار.','King 365 IPTV 12-month subscription. A market reference: 4K quality, huge bundle, ultra-stable server.',
     109,NULL,1,'bestseller',
     4.9,15,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('cb63d1af-1864-4f4c-bb42-a86a23bc5786','e6c49159-a5da-49c8-91fd-5a9379502d20','iptv-king365.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('4e8304d9-785b-4faa-8043-59207bfdc0f2','e6c49159-a5da-49c8-91fd-5a9379502d20',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('d593aeb5-9ac9-484c-b593-efb54fb74474','e6c49159-a5da-49c8-91fd-5a9379502d20',1,
       'Diwan','ديوان','Diwan',
       'Inclus','مُضمَّن','Included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('0aaeabab-81d5-4beb-b3b0-a887c452e81d','e6c49159-a5da-49c8-91fd-5a9379502d20',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('5bca445b-425c-4b05-8ddb-d6deb8e3f926','e6c49159-a5da-49c8-91fd-5a9379502d20',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- formula-iptv
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('05a588ba-c64d-43e2-b80e-96c528ea6273','formula-iptv','iptv',
     'Formula IPTV','Formula IPTV','Formula IPTV',
     'Abonnement Formula 12 mois sport-focus.','اشتراك Formula 12 شهرًا للرياضة.','Sport-focused Formula 12-month subscription.',
     'Abonnement Formula IPTV 12 mois. Spécial sport et compétitions internationales, bouquet complet.','اشتراك Formula IPTV لمدة 12 شهرًا. خاص بالرياضة والمسابقات الدولية، باقة كاملة.','Formula IPTV 12-month subscription. Tailored for sport and international competitions, full bundle.',
     75,NULL,1,NULL,
     4.7,16,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('a1f6cd6c-64e2-4787-bafb-7376126b58cd','05a588ba-c64d-43e2-b80e-96c528ea6273','iptv-formula.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('4fbc4925-ddfa-4ce0-8269-3baf9fd593d2','05a588ba-c64d-43e2-b80e-96c528ea6273',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('80bfaa54-e37a-4c68-94b5-1c8a7d44ee16','05a588ba-c64d-43e2-b80e-96c528ea6273',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('75e59318-16d4-413b-a5a2-f7dd2164cf8a','05a588ba-c64d-43e2-b80e-96c528ea6273',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('2c076bc1-ae70-41f9-aaa3-9f5c3274bab6','05a588ba-c64d-43e2-b80e-96c528ea6273',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- smart-iptv
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('5afe0f97-cda4-4335-a304-3402e7ba3ebc','smart-iptv','iptv',
     'Smart IPTV','Smart IPTV','Smart IPTV',
     'Abonnement Smart IPTV 12 mois.','اشتراك Smart IPTV 12 شهرًا.','Smart IPTV 12-month subscription.',
     'Abonnement Smart IPTV 12 mois. Application universelle compatible Smart TV Samsung, LG et tous les box Android.','اشتراك Smart IPTV لمدة 12 شهرًا. تطبيق عالمي متوافق مع تلفزيونات Samsung وLG الذكية وجميع أجهزة Android.','Smart IPTV 12-month subscription. Universal app compatible with Samsung & LG Smart TVs and all Android boxes.',
     39,NULL,1,NULL,
     4.5,17,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('dab5b3ab-ad91-42a6-947b-b1a12fbd8bd1','5afe0f97-cda4-4335-a304-3402e7ba3ebc','iptv-smart.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('7a4272bf-d5cc-4ed7-998a-3d2ca73b54e4','5afe0f97-cda4-4335-a304-3402e7ba3ebc',0,
       'Type','النوع','Type',
       'Abonnement IPTV 12 mois','اشتراك IPTV 12 شهرًا','12-month IPTV subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('137b9bec-d5c0-49f1-898e-6f9393dff8c5','5afe0f97-cda4-4335-a304-3402e7ba3ebc',1,
       'Diwan','ديوان','Diwan',
       'Non inclus','غير مُضمَّن','Not included');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('b5672d58-df86-477c-bf9f-13b225f51ae7','5afe0f97-cda4-4335-a304-3402e7ba3ebc',2,
       'Qualité','الجودة','Quality',
       'HD / 4K','HD / 4K','HD / 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('0b8f8153-9aa8-4f15-838e-fe834408a2de','5afe0f97-cda4-4335-a304-3402e7ba3ebc',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- bein-premium-3-mois
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('50b8754a-9923-4176-ae20-280adb1c82b9','bein-premium-3-mois','bein',
     'beIN Sports Premium — 3 mois','beIN Sports Premium — 3 أشهر','beIN Sports Premium — 3 months',
     'Abonnement beIN Premium 3 mois.','اشتراك beIN بريميوم 3 أشهر.','beIN Premium 3-month subscription.',
     'Abonnement beIN SPORTS Premium 3 mois. Tous les matchs en direct, Ligue des Champions, Premier League, Liga et plus.','اشتراك beIN SPORTS بريميوم لمدة 3 أشهر. جميع المباريات مباشرة، دوري أبطال أوروبا، البريميرليغ، الليغا والمزيد.','beIN SPORTS Premium 3-month subscription. All live matches, Champions League, Premier League, La Liga and more.',
     169,NULL,1,NULL,
     4.7,18,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('34059967-bb48-4320-90c2-56ecadf6959b','50b8754a-9923-4176-ae20-280adb1c82b9','bein-3m.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('0a97463d-9e75-4120-84b7-7120f802b93d','50b8754a-9923-4176-ae20-280adb1c82b9',0,
       'Type','النوع','Type',
       'Abonnement Premium','اشتراك بريميوم','Premium subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('92695f9d-c3e7-4f83-83ba-6c0a2fdb6c2f','50b8754a-9923-4176-ae20-280adb1c82b9',1,
       'Durée','المدة','Duration',
       '3 mois','3 أشهر','3 months');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6ab3878c-c8cc-47bd-957b-543672840403','50b8754a-9923-4176-ae20-280adb1c82b9',2,
       'Chaînes','القنوات','Channels',
       'beIN Sports HD','beIN Sports HD','beIN Sports HD');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('da315c62-269e-4058-9703-dd891a101e46','50b8754a-9923-4176-ae20-280adb1c82b9',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- bein-premium-6-mois
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('e4aaece0-1e68-47fb-8a57-0b83e8407a41','bein-premium-6-mois','bein',
     'beIN Sports Premium — 6 mois','beIN Sports Premium — 6 أشهر','beIN Sports Premium — 6 months',
     'Abonnement beIN Premium 6 mois.','اشتراك beIN بريميوم 6 أشهر.','beIN Premium 6-month subscription.',
     'Abonnement beIN SPORTS Premium 6 mois. Pack semestriel pour ne rien manquer du sport mondial.','اشتراك beIN SPORTS بريميوم لمدة 6 أشهر. باقة نصف سنوية لمتابعة كل أحداث الرياضة العالمية.','beIN SPORTS Premium 6-month subscription. Half-year pack to never miss world sport.',
     329,NULL,1,'promo',
     4.7,19,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('e8ba1466-03c8-4dd0-bed5-96aa0af7e61e','e4aaece0-1e68-47fb-8a57-0b83e8407a41','bein-6m.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('c6a30e0a-3a0d-4f45-945f-7d8b4aa3f082','e4aaece0-1e68-47fb-8a57-0b83e8407a41',0,
       'Type','النوع','Type',
       'Abonnement Premium','اشتراك بريميوم','Premium subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('0b24235f-af83-46f3-88b3-fbcceb77d4ca','e4aaece0-1e68-47fb-8a57-0b83e8407a41',1,
       'Durée','المدة','Duration',
       '6 mois','6 أشهر','6 months');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6a7b9d11-0bc5-42b8-a486-5553cc438746','e4aaece0-1e68-47fb-8a57-0b83e8407a41',2,
       'Chaînes','القنوات','Channels',
       'beIN Sports HD','beIN Sports HD','beIN Sports HD');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('9fd40c05-2506-4075-b916-ce511b7da579','e4aaece0-1e68-47fb-8a57-0b83e8407a41',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- bein-premium-12-mois
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('58e8e917-b91b-4f25-974f-a8dc98cc12c2','bein-premium-12-mois','bein',
     'beIN Sports Premium — 12 mois','beIN Sports Premium — 12 شهرًا','beIN Sports Premium — 12 months',
     'Abonnement beIN Premium 12 mois.','اشتراك beIN بريميوم 12 شهرًا.','beIN Premium 12-month subscription.',
     'Abonnement beIN SPORTS Premium 12 mois. Le pack annuel le plus avantageux pour les passionnés de sport.','اشتراك beIN SPORTS بريميوم لمدة 12 شهرًا. الباقة السنوية الأكثر فائدة لعشاق الرياضة.','beIN SPORTS Premium 12-month subscription. The best annual pack for sports fans.',
     629,NULL,1,'bestseller',
     4.9,20,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('9cd53a75-acf9-41d3-8ed3-1842c7bfeed6','58e8e917-b91b-4f25-974f-a8dc98cc12c2','bein-12m.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('91e85ddd-6b48-4f1c-82bf-582021510f15','58e8e917-b91b-4f25-974f-a8dc98cc12c2',0,
       'Type','النوع','Type',
       'Abonnement Premium','اشتراك بريميوم','Premium subscription');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('66d120b2-eba8-4a40-b1c5-790ff7aed544','58e8e917-b91b-4f25-974f-a8dc98cc12c2',1,
       'Durée','المدة','Duration',
       '12 mois','12 أشهر','12 months');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('eca1c875-ef40-439e-a819-b22e81ebde65','58e8e917-b91b-4f25-974f-a8dc98cc12c2',2,
       'Chaînes','القنوات','Channels',
       'beIN Sports HD','beIN Sports HD','beIN Sports HD');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('967b4dfa-34ce-4c92-a8e9-6a15de7ff847','58e8e917-b91b-4f25-974f-a8dc98cc12c2',3,
       'Activation','التفعيل','Activation',
       'Sous 24h','خلال 24 ساعة','Within 24h');

-- bein-pack-vip
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('3d64e0d2-0b2e-4020-a389-944b9771248a','bein-pack-vip','bein',
     'beIN Pack VIP (3 / 6 / 12 mois)','beIN باقة VIP (3 / 6 / 12 شهرًا)','beIN VIP Pack (3 / 6 / 12 months)',
     'VIP : 3m=49d · 6m=90d · 12m=149d','VIP: 3أشهر=49د · 6أشهر=90د · 12شهر=149د','VIP: 3m=49d · 6m=90d · 12m=149d',
     'Pack VIP beIN Sports — Choisissez votre durée : Abonnement VIP 3 mois (49 TND), 6 mois (90 TND) ou 12 mois (149 TND). Le prix indiqué correspond à la formule 12 mois — précisez la durée souhaitée à la commande.','باقة VIP beIN Sports — اختر مدتك: اشتراك VIP لـ 3 أشهر (49د) أو 6 أشهر (90د) أو 12 شهرًا (149د). السعر المعروض هو لمدة 12 شهرًا — حدد المدة المطلوبة عند الطلب.','beIN Sports VIP Pack — Choose your duration: VIP 3-month (49 TND), 6-month (90 TND) or 12-month (149 TND). Price shown is for 12 months — specify duration at checkout.',
     149,NULL,1,'new',
     4.6,21,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('6052d45f-c088-4253-a00e-2315fd11027a','3d64e0d2-0b2e-4020-a389-944b9771248a','bein-vip-pack.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('5a7f20e3-4502-45d7-99fd-eb7a3acec972','3d64e0d2-0b2e-4020-a389-944b9771248a',0,
       '3 mois','3 أشهر','3 months',
       '49 TND','49 د.ت','49 TND');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('93f92c19-f927-4ef1-af89-8880249ad475','3d64e0d2-0b2e-4020-a389-944b9771248a',1,
       '6 mois','6 أشهر','6 months',
       '90 TND','90 د.ت','90 TND');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('2a686c58-6f17-46a0-8224-141f6d650634','3d64e0d2-0b2e-4020-a389-944b9771248a',2,
       '12 mois','12 شهرًا','12 months',
       '149 TND','149 د.ت','149 TND');

-- box-x96q-pro-v10-alpha-pack-complet
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('7923164d-4750-499b-812f-5364f4e91c09','box-x96q-pro-v10-alpha-pack-complet','android',
     'Box X96Q Pro 4K v10 (2/16Go) + Alpha Pack Complet','بوكس X96Q Pro 4K v10 (2/16ج.ب) + باقة Alpha الكاملة','X96Q Pro 4K v10 Box (2/16GB) + Alpha Full Pack',
     'Box Android UHD 4K + abonnement ACS IPTV Alpha complet.','بوكس أندرويد UHD 4K + اشتراك ACS IPTV Alpha كامل.','Android UHD 4K box + ACS IPTV Alpha full subscription.',
     'Box Android TV X96Q Pro UHD 4K, 2 Go RAM / 16 Go ROM, version v10. Livré avec abonnement ACS IPTV Alpha pack complet (12 mois).','بوكس أندرويد X96Q Pro UHD 4K، 2 جيجا رام / 16 جيجا ذاكرة، إصدار v10. مع اشتراك ACS IPTV Alpha الباقة الكاملة (12 شهرًا).','X96Q Pro Android TV box UHD 4K, 2GB RAM / 16GB ROM, v10. Includes ACS IPTV Alpha full pack subscription (12 months).',
     135,NULL,1,'bestseller',
     4.7,22,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('634ce5b2-c094-4dca-be53-07611e92ad7f','7923164d-4750-499b-812f-5364f4e91c09','box-x96q-v10.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('a3edcee5-88b1-4e56-b3af-da5f60487e88','7923164d-4750-499b-812f-5364f4e91c09',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '2 Go / 16 Go','2 جيجا / 16 جيجا','2GB / 16GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('db01d2c6-5081-4389-ba22-7ac047049fee','7923164d-4750-499b-812f-5364f4e91c09',1,
       'Résolution','الدقة','Resolution',
       'UHD 4K','UHD 4K','UHD 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6e2b25cd-7f13-4878-be0b-1ffce4ab293b','7923164d-4750-499b-812f-5364f4e91c09',2,
       'Version','الإصدار','Version',
       'v10','v10','v10');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('0b030ae6-317d-4dee-99a1-f33c0dca4ad7','7923164d-4750-499b-812f-5364f4e91c09',3,
       'Abonnement','الاشتراك','Subscription',
       'Alpha pack complet 12 mois','Alpha باقة كاملة 12 شهرًا','Alpha full pack 12 months');

-- box-x96q-pro-v14-4-64-abo
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('32187752-ca5d-4110-866b-36766f319cdc','box-x96q-pro-v14-4-64-abo','android',
     'Box X96Q Pro 4K v14 (4/64Go) + Abonnement','بوكس X96Q Pro 4K v14 (4/64ج.ب) + اشتراك','X96Q Pro 4K v14 Box (4/64GB) + Subscription',
     'Box Android puissante 4Go/64Go avec abonnement IPTV.','بوكس أندرويد قوي 4ج/64ج مع اشتراك IPTV.','Powerful 4GB/64GB Android box with IPTV subscription.',
     'Box Android TV X96Q Pro UHD 4K v14, 4 Go RAM / 64 Go ROM. Performance fluide pour la 4K et le streaming. Livré avec abonnement IPTV.','بوكس أندرويد X96Q Pro UHD 4K v14، 4 جيجا رام / 64 جيجا ذاكرة. أداء سلس للـ 4K والبث. مع اشتراك IPTV.','X96Q Pro UHD 4K v14 Android TV box, 4GB RAM / 64GB ROM. Smooth performance for 4K and streaming. With IPTV subscription.',
     169,NULL,1,NULL,
     4.7,23,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('a9873a65-d08a-49d9-8912-59d4b0dc0b31','32187752-ca5d-4110-866b-36766f319cdc','box-x96q-v14.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('53f6368b-faac-4ef3-bbab-c20d88a5cfa3','32187752-ca5d-4110-866b-36766f319cdc',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '4 Go / 64 Go','4 جيجا / 64 جيجا','4GB / 64GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('107d3528-c7e9-4771-bf7c-9c29447e8ef2','32187752-ca5d-4110-866b-36766f319cdc',1,
       'Résolution','الدقة','Resolution',
       'UHD 4K','UHD 4K','UHD 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('37320422-b1c0-486d-802c-9cd1f9e87dfa','32187752-ca5d-4110-866b-36766f319cdc',2,
       'Version','الإصدار','Version',
       'v14','v14','v14');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6f475bf6-f1ab-4071-be96-4ee5f42d5078','32187752-ca5d-4110-866b-36766f319cdc',3,
       'Abonnement','الاشتراك','Subscription',
       'Inclus','مُضمَّن','Included');

-- box-x96q-pro-v14-4-64-vierge
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('0afa1ca5-709f-4d69-8800-883520f73445','box-x96q-pro-v14-4-64-vierge','android',
     'Box X96Q Pro 4K v14 (4/64Go) — Vierge','بوكس X96Q Pro 4K v14 (4/64ج.ب) — بدون اشتراك','X96Q Pro 4K v14 Box (4/64GB) — No Subscription',
     'Box Android 4Go/64Go sans abonnement.','بوكس أندرويد 4ج/64ج بدون اشتراك.','4GB/64GB Android box, no subscription.',
     'Box Android TV X96Q Pro UHD 4K v14, 4 Go RAM / 64 Go ROM, livrée vierge sans abonnement IPTV. Idéal si vous avez déjà votre application.','بوكس أندرويد X96Q Pro UHD 4K v14، 4 جيجا رام / 64 جيجا ذاكرة، بدون اشتراك IPTV. مثالي إذا كان لديك تطبيقك الخاص.','X96Q Pro UHD 4K v14 Android TV box, 4GB RAM / 64GB ROM, no IPTV subscription. Perfect if you already have your app.',
     99,NULL,1,NULL,
     4.6,24,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('d9b5078b-80dc-44dc-a382-b80388431e44','0afa1ca5-709f-4d69-8800-883520f73445','box-x96q-v14.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('7feed82e-cf19-4dfa-a9d5-efc188f76a5b','0afa1ca5-709f-4d69-8800-883520f73445',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '4 Go / 64 Go','4 جيجا / 64 جيجا','4GB / 64GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6e19069a-aa9a-4d42-975a-6fb7e2a3855a','0afa1ca5-709f-4d69-8800-883520f73445',1,
       'Résolution','الدقة','Resolution',
       'UHD 4K','UHD 4K','UHD 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('995ee42f-963d-4517-a9f3-f7d07b04ab9b','0afa1ca5-709f-4d69-8800-883520f73445',2,
       'Abonnement','الاشتراك','Subscription',
       'Non inclus','غير مُضمَّن','Not included');

-- x96q-pro-plus-h728-android-14
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('648d8778-8e60-4749-9ebb-9b007271b57e','x96q-pro-plus-h728-android-14','android',
     'X96Q Pro Plus H728 (2/16Go) — Android 14','X96Q Pro Plus H728 (2/16ج.ب) — أندرويد 14','X96Q Pro Plus H728 (2/16GB) — Android 14',
     'Android 14, double WiFi + ACS Alpha pack complet.','أندرويد 14، واي فاي مزدوج + باقة ACS Alpha الكاملة.','Android 14, dual WiFi + ACS Alpha full pack.',
     'Box X96Q Pro Plus H728, 2 Go / 16 Go, Double WiFi, Android TV 14, finition noire. Livré avec abonnement ACS TV Alpha pack complet.','بوكس X96Q Pro Plus H728، 2ج / 16ج، واي فاي مزدوج، أندرويد TV 14، باللون الأسود. مع اشتراك ACS TV Alpha باقة كاملة.','X96Q Pro Plus H728 box, 2GB / 16GB, Dual WiFi, Android TV 14, black finish. With ACS TV Alpha full pack subscription.',
     199,NULL,1,'new',
     4.8,25,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('412a9aa6-5c17-4d44-8d14-3b3f87930a30','648d8778-8e60-4749-9ebb-9b007271b57e','box-x96q-plus.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('7e00c715-a193-4e73-9b9b-d7b7ecfc3947','648d8778-8e60-4749-9ebb-9b007271b57e',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '2 Go / 16 Go','2 جيجا / 16 جيجا','2GB / 16GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('f454ba2e-6a30-4c16-81b5-364f6b652af8','648d8778-8e60-4749-9ebb-9b007271b57e',1,
       'Processeur','المعالج','Chipset',
       'H728','H728','H728');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('50e40721-088d-4baa-97f4-ef2a03b7697a','648d8778-8e60-4749-9ebb-9b007271b57e',2,
       'WiFi','واي فاي','WiFi',
       'Double bande','ثنائي النطاق','Dual band');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('66e44339-660f-4721-a7de-6f9b57056ae3','648d8778-8e60-4749-9ebb-9b007271b57e',3,
       'Système','النظام','OS',
       'Android TV 14','أندرويد TV 14','Android TV 14');

-- box-z96q-android-12
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('44c67aa0-7de2-4974-8eb7-b27d498c43ef','box-z96q-android-12','android',
     'Box Z96Q (2/16Go) — Android 12 + Alpha pack','بوكس Z96Q (2/16ج.ب) — أندرويد 12 + باقة Alpha','Z96Q Box (2/16GB) — Android 12 + Alpha Pack',
     'Box Android 12 + abonnement ACS Alpha complet.','بوكس أندرويد 12 + اشتراك ACS Alpha الكامل.','Android 12 box + ACS Alpha full subscription.',
     'Box Android TV Z96Q, 2 Go RAM / 16 Go ROM, Android 12. Livré avec abonnement ACS TV Alpha pack complet.','بوكس أندرويد Z96Q، 2 جيجا رام / 16 جيجا، أندرويد 12. مع اشتراك ACS TV Alpha باقة كاملة.','Z96Q Android TV box, 2GB RAM / 16GB ROM, Android 12. With ACS TV Alpha full pack subscription.',
     169,NULL,1,NULL,
     4.6,26,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('9f2a995f-55c5-4bac-95ff-0dfbe80a5647','44c67aa0-7de2-4974-8eb7-b27d498c43ef','box-z96q.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('cbaee502-1455-4513-9271-6ce1b2d57f61','44c67aa0-7de2-4974-8eb7-b27d498c43ef',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '2 Go / 16 Go','2 جيجا / 16 جيجا','2GB / 16GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('a1903c39-b365-4e4d-a349-9f9fcf25e906','44c67aa0-7de2-4974-8eb7-b27d498c43ef',1,
       'Système','النظام','OS',
       'Android 12','أندرويد 12','Android 12');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('d7e6432a-f46e-46a7-9dce-5a7c45ef588e','44c67aa0-7de2-4974-8eb7-b27d498c43ef',2,
       'Abonnement','الاشتراك','Subscription',
       'Alpha pack complet','Alpha باقة كاملة','Alpha full pack');

-- box-x96q-v10-alpha-pack-kemla
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('59fe7cde-2458-41c0-814a-8059c986423e','box-x96q-v10-alpha-pack-kemla','android',
     'Box X96Q Pro 4K v10 (2/16Go) + Alpha Kemla','بوكس X96Q Pro 4K v10 (2/16ج.ب) + Alpha كاملة','X96Q Pro 4K v10 Box (2/16GB) + Alpha Kemla',
     'Box Android 4K + ACS Alpha pack kemla complet.','بوكس أندرويد 4K + ACS Alpha باقة كاملة.','4K Android box + ACS Alpha kemla full pack.',
     'Box Android TV X96Q Pro UHD 4K v10, 2 Go / 16 Go, livrée avec abonnement ACS TV Alpha pack kemla (complet).','بوكس أندرويد X96Q Pro UHD 4K v10، 2ج / 16ج، مع اشتراك ACS TV Alpha باقة كاملة.','X96Q Pro UHD 4K v10 Android TV box, 2GB / 16GB, with ACS TV Alpha kemla (full) pack subscription.',
     135,NULL,1,NULL,
     4.7,27,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('0c22c7d3-1bd3-4320-9f4a-1b6bb4fbb2c6','59fe7cde-2458-41c0-814a-8059c986423e','box-x96q-v10.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('3f5bbec0-e586-4808-bcad-31ce4cd91711','59fe7cde-2458-41c0-814a-8059c986423e',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '2 Go / 16 Go','2 جيجا / 16 جيجا','2GB / 16GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('508c2c4d-a1d4-4b1f-a50d-3aa5cb7275c2','59fe7cde-2458-41c0-814a-8059c986423e',1,
       'Résolution','الدقة','Resolution',
       'UHD 4K','UHD 4K','UHD 4K');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('681358e0-8651-42e8-b272-93fc41937ff3','59fe7cde-2458-41c0-814a-8059c986423e',2,
       'Abonnement','الاشتراك','Subscription',
       'Alpha pack kemla','Alpha باقة كاملة','Alpha full pack');

-- stream-box-google-tv-4k-mibox-iptv-24m
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('38156d43-c35f-4125-afc2-c686306e9e55','stream-box-google-tv-4k-mibox-iptv-24m','android',
     'Stream Box Google TV 4K (4/32Go) + Mi Box IPTV 24 mois','Stream Box Google TV 4K (4/32ج.ب) + Mi Box IPTV 24 شهرًا','Stream Box Google TV 4K (4/32GB) + Mi Box IPTV 24 months',
     'Google TV 4K certifié + abonnement IPTV 24 mois.','Google TV 4K معتمد + اشتراك IPTV 24 شهرًا.','Google TV 4K certified + 24-month IPTV subscription.',
     'Stream Box Google TV 4K certifié, 4 Go RAM / 32 Go ROM. Livré avec abonnement Mi Box IPTV 24 mois — un excellent rapport qualité-prix.','Stream Box Google TV 4K معتمد، 4 جيجا رام / 32 جيجا ذاكرة. مع اشتراك Mi Box IPTV 24 شهرًا — جودة ممتازة بسعر مناسب.','Google TV 4K certified Stream Box, 4GB RAM / 32GB ROM. Includes Mi Box IPTV 24-month subscription — outstanding value.',
     189,NULL,1,'promo',
     4.8,28,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('acd3e7f4-36c5-418c-980f-6e2e67edc2ee','38156d43-c35f-4125-afc2-c686306e9e55','box-google-tv.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('945b656f-ee69-43dc-a570-f7071136404c','38156d43-c35f-4125-afc2-c686306e9e55',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '4 Go / 32 Go','4 جيجا / 32 جيجا','4GB / 32GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('08e58098-e772-4255-881b-fcadfe210710','38156d43-c35f-4125-afc2-c686306e9e55',1,
       'Système','النظام','OS',
       'Google TV (certifié)','Google TV (معتمد)','Google TV (certified)');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6d21a277-daf3-46f0-a9ce-ac8c37b01190','38156d43-c35f-4125-afc2-c686306e9e55',2,
       'Abonnement','الاشتراك','Subscription',
       'Mi Box IPTV 24 mois','Mi Box IPTV 24 شهرًا','Mi Box IPTV 24 months');

-- tv-box-dcolor-gd2-google-tv-vierge
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('71015e6d-1e60-4fee-8f1f-7a7674179020','tv-box-dcolor-gd2-google-tv-vierge','android',
     'TV Box Dcolor GD2 Google TV 4K (2/32Go) — Vierge','TV Box Dcolor GD2 Google TV 4K (2/32ج.ب) — بدون اشتراك','Dcolor GD2 Google TV 4K Box (2/32GB) — No Subscription',
     'Google TV certifié, 2/32 Go, sans abonnement.','Google TV معتمد، 2/32 جيجا، بدون اشتراك.','Google TV certified, 2/32GB, no subscription.',
     'TV Box Dcolor GD2, Google TV certifié (GTV) 4K, 2 Go RAM / 32 Go ROM, livré vierge sans abonnement.','TV Box Dcolor GD2، Google TV معتمد (GTV) 4K، 2 جيجا رام / 32 جيجا ذاكرة، بدون اشتراك.','Dcolor GD2 TV Box, Google TV certified (GTV) 4K, 2GB RAM / 32GB ROM, no subscription.',
     179,NULL,1,NULL,
     4.6,29,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('5444469a-1547-467b-bfa7-106c4316c0c8','71015e6d-1e60-4fee-8f1f-7a7674179020','box-dcolor-gd2.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('ab969186-1171-4dec-838f-bce635eddfd9','71015e6d-1e60-4fee-8f1f-7a7674179020',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '2 Go / 32 Go','2 جيجا / 32 جيجا','2GB / 32GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('4f909a0c-5c01-437d-a37a-22e95a52353d','71015e6d-1e60-4fee-8f1f-7a7674179020',1,
       'Système','النظام','OS',
       'Google TV (GTV)','Google TV (GTV)','Google TV (GTV)');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('29895389-9c57-423c-a817-d1ff8902b1d6','71015e6d-1e60-4fee-8f1f-7a7674179020',2,
       'Abonnement','الاشتراك','Subscription',
       'Non inclus','غير مُضمَّن','Not included');

-- xiaomi-mi-box-s-2eme-gen-vierge
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('e1a8e17a-b51c-4bbf-ac29-3d810c88ab83','xiaomi-mi-box-s-2eme-gen-vierge','android',
     'Xiaomi Mi Box S 2ème Génération 4K (2/8Go) — Vierge','Xiaomi Mi Box S الجيل الثاني 4K (2/8ج.ب) — بدون اشتراك','Xiaomi Mi Box S 2nd Gen 4K (2/8GB) — No Subscription',
     'Mi Box S 2ème gen 4K Ultra HD, sans abonnement.','Mi Box S الجيل الثاني 4K Ultra HD، بدون اشتراك.','Mi Box S 2nd gen 4K Ultra HD, no subscription.',
     'Box TV Xiaomi Mi Box S 2ème Génération, 4K Ultra HD, 2 Go RAM / 8 Go ROM, livrée vierge. Officiel Xiaomi.','بوكس Xiaomi Mi Box S الجيل الثاني، 4K Ultra HD، 2 جيجا رام / 8 جيجا ذاكرة، بدون اشتراك. أصلي Xiaomi.','Xiaomi Mi Box S 2nd Generation TV box, 4K Ultra HD, 2GB RAM / 8GB ROM, no subscription. Official Xiaomi.',
     229,NULL,1,NULL,
     4.7,30,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('c0ad1504-2def-4fb6-bc68-0533e33e9771','e1a8e17a-b51c-4bbf-ac29-3d810c88ab83','box-xiaomi-s2.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('6844c3eb-5cd9-41fc-b180-eaac3b01b16f','e1a8e17a-b51c-4bbf-ac29-3d810c88ab83',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '2 Go / 8 Go','2 جيجا / 8 جيجا','2GB / 8GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('e41b4135-b4cb-489f-b1ee-e7e3200d3288','e1a8e17a-b51c-4bbf-ac29-3d810c88ab83',1,
       'Résolution','الدقة','Resolution',
       '4K Ultra HD','4K Ultra HD','4K Ultra HD');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('fec4df4e-13a2-4d59-9635-39eb1300d7a8','e1a8e17a-b51c-4bbf-ac29-3d810c88ab83',2,
       'Marque','العلامة','Brand',
       'Xiaomi (officiel)','Xiaomi (أصلي)','Xiaomi (official)');

-- xiaomi-mi-box-s-3eme-gen-google-tv-vierge
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('15250e47-4e4d-4cb5-b61a-0dd8dbe03dce','xiaomi-mi-box-s-3eme-gen-google-tv-vierge','android',
     'Xiaomi Mi Box S 3ème Génération 4K Google TV (2/32Go) — Vierge','Xiaomi Mi Box S الجيل الثالث 4K Google TV (2/32ج.ب) — بدون اشتراك','Xiaomi Mi Box S 3rd Gen 4K Google TV (2/32GB) — No Subscription',
     'Dernière génération Mi Box S avec Google TV.','أحدث جيل Mi Box S مع Google TV.','Latest Mi Box S generation with Google TV.',
     'Box TV Xiaomi Mi Box S 3ème Génération, 4K Ultra HD, Google TV, 2 Go RAM / 32 Go ROM, livrée vierge. Le top du streaming Xiaomi.','بوكس Xiaomi Mi Box S الجيل الثالث، 4K Ultra HD، Google TV، 2 جيجا رام / 32 جيجا ذاكرة، بدون اشتراك. الأفضل في بث Xiaomi.','Xiaomi Mi Box S 3rd Generation TV box, 4K Ultra HD, Google TV, 2GB RAM / 32GB ROM, no subscription. The best of Xiaomi streaming.',
     269,NULL,1,'new',
     4.8,31,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('1a1d28b0-74a4-42d7-84b9-7f86f8b9c250','15250e47-4e4d-4cb5-b61a-0dd8dbe03dce','box-xiaomi-s3.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('46d05f86-4543-4302-a263-2642190d70a7','15250e47-4e4d-4cb5-b61a-0dd8dbe03dce',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '2 Go / 32 Go','2 جيجا / 32 جيجا','2GB / 32GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('db5d8a43-4109-4dfb-a109-86247cf850d2','15250e47-4e4d-4cb5-b61a-0dd8dbe03dce',1,
       'Système','النظام','OS',
       'Google TV','Google TV','Google TV');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('1f0dc439-b113-43b8-aa0c-37ba081d8f75','15250e47-4e4d-4cb5-b61a-0dd8dbe03dce',2,
       'Résolution','الدقة','Resolution',
       '4K Ultra HD','4K Ultra HD','4K Ultra HD');

-- xiaomi-tv-stick-4k-2eme-gen-vierge
INSERT IGNORE INTO hamasat_products
    (id,slug,category_id,name_fr,name_ar,name_en,short_desc_fr,short_desc_ar,short_desc_en,
     description_fr,description_ar,description_en,price,old_price,in_stock,badge,rating,sort_order,is_published)
    VALUES ('a0f467a5-0a88-4ae4-ac22-5c7f8a772794','xiaomi-tv-stick-4k-2eme-gen-vierge','android',
     'Xiaomi TV Stick 4K 2ème Génération (2/8Go) — Vierge','Xiaomi TV Stick 4K الجيل الثاني (2/8ج.ب) — بدون اشتراك','Xiaomi TV Stick 4K 2nd Gen (2/8GB) — No Subscription',
     'Clé HDMI streaming Xiaomi 4K, ultra portable.','Stick HDMI Xiaomi 4K، فائق التنقل.','Xiaomi 4K HDMI streaming stick, ultra portable.',
     'Xiaomi TV Stick 4K 2ème Génération, 2 Go RAM / 8 Go ROM, livré vierge. Format compact, transformez n''importe quelle TV en Smart TV 4K.','Xiaomi TV Stick 4K الجيل الثاني، 2 جيجا رام / 8 جيجا ذاكرة، بدون اشتراك. حجم صغير، حوّل أي تلفزيون إلى Smart TV 4K.','Xiaomi TV Stick 4K 2nd Generation, 2GB RAM / 8GB ROM, no subscription. Compact form factor, turn any TV into a 4K Smart TV.',
     219,NULL,1,NULL,
     4.6,32,1);
INSERT IGNORE INTO hamasat_product_images (id,product_id,url,position) VALUES ('e1a3d937-1244-48b2-ac8c-31f61200aaf8','a0f467a5-0a88-4ae4-ac22-5c7f8a772794','box-xiaomi-stick.jpg',0);
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('4e2a302f-a3b8-43b0-b21c-8db708571465','a0f467a5-0a88-4ae4-ac22-5c7f8a772794',0,
       'RAM / ROM','RAM / ROM','RAM / ROM',
       '2 Go / 8 Go','2 جيجا / 8 جيجا','2GB / 8GB');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('9bdcb1b3-41f2-45b8-a857-f14a3e3820cb','a0f467a5-0a88-4ae4-ac22-5c7f8a772794',1,
       'Format','النوع','Form factor',
       'Stick HDMI','Stick HDMI','HDMI Stick');
INSERT IGNORE INTO hamasat_product_specs
      (id,product_id,position,key_fr,key_ar,key_en,value_fr,value_ar,value_en)
      VALUES ('622203e8-25ab-4c64-a3b5-4bb1c1a662d0','a0f467a5-0a88-4ae4-ac22-5c7f8a772794',2,
       'Résolution','الدقة','Resolution',
       '4K Ultra HD','4K Ultra HD','4K Ultra HD');

SET FOREIGN_KEY_CHECKS = 1;
-- DONE — 33 products seeded.