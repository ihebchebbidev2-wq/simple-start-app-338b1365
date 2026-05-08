-- ============================================================
-- HamaElectroSat — Categories upgrade (idempotent, safe to re-run)
-- Adds image, tagline (FR/AR/EN) and description (FR/AR/EN) columns
-- to hamasat_categories. Run this on an existing database.
-- ============================================================

-- 1) Add columns if they don't already exist (MySQL 8+ syntax).
ALTER TABLE hamasat_categories
  ADD COLUMN IF NOT EXISTS tagline_fr     VARCHAR(255) NULL AFTER name_en,
  ADD COLUMN IF NOT EXISTS tagline_ar     VARCHAR(255) NULL AFTER tagline_fr,
  ADD COLUMN IF NOT EXISTS tagline_en     VARCHAR(255) NULL AFTER tagline_ar,
  ADD COLUMN IF NOT EXISTS description_fr TEXT         NULL AFTER tagline_en,
  ADD COLUMN IF NOT EXISTS description_ar TEXT         NULL AFTER description_fr,
  ADD COLUMN IF NOT EXISTS description_en TEXT         NULL AFTER description_ar,
  ADD COLUMN IF NOT EXISTS image_url      TEXT         NULL AFTER description_en,
  ADD COLUMN IF NOT EXISTS image_path     VARCHAR(255) NULL AFTER image_url;

-- 2) If your MySQL version doesn't support "ADD COLUMN IF NOT EXISTS",
--    use these one-by-one ALTERs instead (each is safe to error on duplicate):
/*
ALTER TABLE hamasat_categories ADD COLUMN tagline_fr     VARCHAR(255) NULL AFTER name_en;
ALTER TABLE hamasat_categories ADD COLUMN tagline_ar     VARCHAR(255) NULL AFTER tagline_fr;
ALTER TABLE hamasat_categories ADD COLUMN tagline_en     VARCHAR(255) NULL AFTER tagline_ar;
ALTER TABLE hamasat_categories ADD COLUMN description_fr TEXT         NULL AFTER tagline_en;
ALTER TABLE hamasat_categories ADD COLUMN description_ar TEXT         NULL AFTER description_fr;
ALTER TABLE hamasat_categories ADD COLUMN description_en TEXT         NULL AFTER description_ar;
ALTER TABLE hamasat_categories ADD COLUMN image_url      TEXT         NULL AFTER description_en;
ALTER TABLE hamasat_categories ADD COLUMN image_path     VARCHAR(255) NULL AFTER image_url;
*/

-- 3) Make sure the 3 default categories exist.
INSERT IGNORE INTO hamasat_categories (id, name_fr, name_ar, name_en, sort_order) VALUES
  ('iptv',    'Abonnements IPTV', 'اشتراكات IPTV',    'IPTV Subscriptions', 1),
  ('bein',    'Pack beIN Sports', 'باقة beIN Sports', 'beIN Sports Packs',  2),
  ('android', 'Box Android TV',   'بوكس أندرويد TV',  'Android TV Boxes',   3);

-- 4) Backfill default taglines for the 3 built-in categories
--    (only fills empty rows, never overwrites custom values).
UPDATE hamasat_categories
  SET tagline_fr = COALESCE(NULLIF(tagline_fr,''), 'Abonnements 12 mois'),
      tagline_ar = COALESCE(NULLIF(tagline_ar,''), 'اشتراكات 12 شهرًا'),
      tagline_en = COALESCE(NULLIF(tagline_en,''), '12-month subscriptions')
  WHERE id = 'iptv';

UPDATE hamasat_categories
  SET tagline_fr = COALESCE(NULLIF(tagline_fr,''), 'Boîtiers 4K Ultra HD'),
      tagline_ar = COALESCE(NULLIF(tagline_ar,''), 'أجهزة 4K Ultra HD'),
      tagline_en = COALESCE(NULLIF(tagline_en,''), '4K Ultra HD boxes')
  WHERE id = 'android';

UPDATE hamasat_categories
  SET tagline_fr = COALESCE(NULLIF(tagline_fr,''), 'Premium & VIP'),
      tagline_ar = COALESCE(NULLIF(tagline_ar,''), 'بريميوم وVIP'),
      tagline_en = COALESCE(NULLIF(tagline_en,''), 'Premium & VIP packs')
  WHERE id = 'bein';

-- Done. Verify with:
--   SELECT id, name_fr, tagline_fr, image_url, sort_order FROM hamasat_categories ORDER BY sort_order;