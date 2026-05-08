<?php
// Idempotent bulk product seeder.
// Admin sends { products: [...] } from the frontend (so absolute image URLs
// from the deployed React app are computed at runtime). Skips slugs that
// already exist — safe to run multiple times.
//
// Auth rule: requires admin token EXCEPT when the products table is empty
// (first-run bootstrap), so the very first deploy can self-seed.
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success'=>false, 'error'=>'POST required'], 405);
}

$db = getDB();
$count = (int) $db->query("SELECT COUNT(*) FROM hamasat_products")->fetchColumn();
if ($count > 0) {
    requireAdmin();
}

$body = getRequestBody();
$products = $body['products'] ?? [];
if (!is_array($products) || count($products) === 0) {
    jsonResponse(['success'=>false, 'error'=>'products array required'], 400);
}

function seedUuid() {
    $data = random_bytes(16);
    $data[6] = chr(ord($data[6]) & 0x0f | 0x40);
    $data[8] = chr(ord($data[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

$inserted = 0; $skipped = 0; $errors = [];

$existsStmt   = $db->prepare("SELECT id FROM hamasat_products WHERE slug = ?");
$insertStmt   = $db->prepare("INSERT INTO hamasat_products
    (id, slug, category_id, name_fr, name_ar, name_en,
     short_desc_fr, short_desc_ar, short_desc_en,
     description_fr, description_ar, description_en,
     price, old_price, in_stock, badge, rating, sort_order, is_published,
     created_at, updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, NOW(), NOW())");
$insertImg    = $db->prepare("INSERT INTO hamasat_product_images (id, product_id, url, position) VALUES (?,?,?,?)");
$insertSpec   = $db->prepare("INSERT INTO hamasat_product_specs
    (id, product_id, position, key_fr, key_ar, key_en, value_fr, value_ar, value_en)
    VALUES (?,?,?,?,?,?,?,?,?)");

foreach ($products as $idx => $p) {
    $slug = $p['slug'] ?? null;
    if (!$slug) { $errors[] = "row $idx: missing slug"; continue; }

    $existsStmt->execute([$slug]);
    if ($existsStmt->fetch()) { $skipped++; continue; }

    try {
        $newId = seedUuid();
        $name = $p['name']        ?? ['fr'=>'','ar'=>'','en'=>''];
        $sd   = $p['shortDesc']   ?? ['fr'=>'','ar'=>'','en'=>''];
        $desc = $p['description'] ?? ['fr'=>'','ar'=>'','en'=>''];

        $insertStmt->execute([
            $newId, $slug,
            $p['category'] ?? 'iptv',
            $name['fr']??'', $name['ar']??'', $name['en']??'',
            $sd['fr']??'',   $sd['ar']??'',   $sd['en']??'',
            $desc['fr']??'', $desc['ar']??'', $desc['en']??'',
            (float)($p['price'] ?? 0),
            isset($p['oldPrice']) && $p['oldPrice'] !== '' && $p['oldPrice'] !== null ? (float)$p['oldPrice'] : null,
            !empty($p['inStock']) ? 1 : 0,
            $p['badge'] ?? null,
            (float)($p['rating'] ?? 4.5),
            (int)($p['sortOrder'] ?? $idx),
            isset($p['isPublished']) ? (int)!!$p['isPublished'] : 1,
        ]);

        // Images: prefer `images[]` if provided, else `image` + `gallery[]`.
        $imgs = [];
        if (!empty($p['images']) && is_array($p['images'])) {
            foreach ($p['images'] as $im) {
                $url = is_array($im) ? ($im['url'] ?? '') : $im;
                if ($url) $imgs[] = $url;
            }
        } else {
            if (!empty($p['image'])) $imgs[] = $p['image'];
            if (!empty($p['gallery']) && is_array($p['gallery'])) {
                foreach ($p['gallery'] as $g) if ($g) $imgs[] = $g;
            }
        }
        foreach ($imgs as $i => $url) {
            $insertImg->execute([seedUuid(), $newId, $url, $i]);
        }

        // Specs
        if (!empty($p['specs']) && is_array($p['specs'])) {
            foreach ($p['specs'] as $i => $s) {
                $k = $s['key']   ?? ['fr'=>'','ar'=>'','en'=>''];
                $v = $s['value'] ?? ['fr'=>'','ar'=>'','en'=>''];
                $insertSpec->execute([
                    seedUuid(), $newId, $i,
                    $k['fr']??'', $k['ar']??'', $k['en']??'',
                    $v['fr']??'', $v['ar']??'', $v['en']??'',
                ]);
            }
        }

        $inserted++;
    } catch (PDOException $e) {
        $errors[] = "row $idx ($slug): " . $e->getMessage();
    }
}

jsonResponse([
    'success'  => true,
    'inserted' => $inserted,
    'skipped'  => $skipped,
    'total'    => count($products),
    'errors'   => $errors,
]);
?>