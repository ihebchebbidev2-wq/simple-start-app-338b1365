-- Adds a per-category "digital product" flag.
-- Digital categories (e.g. IPTV subscriptions, beIN keys) only need an
-- email at checkout — no shipping address, no shipping cost.
ALTER TABLE hamasat_categories
  ADD COLUMN IF NOT EXISTS is_digital TINYINT(1) NOT NULL DEFAULT 0;

-- Mark the historical digital categories as such by default.
UPDATE hamasat_categories SET is_digital = 1 WHERE id IN ('iptv','bein');
