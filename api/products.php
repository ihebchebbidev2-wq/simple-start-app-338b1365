<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$id   = $_GET['id']   ?? null;
$slug = $_GET['slug'] ?? null;

function hydrateProduct($db, $row) {
    $imgs = $db->prepare("SELECT id, url, storage_path, alt_text, position
                          FROM hamasat_product_images WHERE product_id = ? ORDER BY position ASC");
    $imgs->execute([$row['id']]);
    $images = $imgs->fetchAll();

    $sp = $db->prepare("SELECT id, position, key_fr, key_ar, key_en,
                               value_fr, value_ar, value_en
                        FROM hamasat_product_specs WHERE product_id = ? ORDER BY position ASC");
    $sp->execute([$row['id']]);
    $specs = array_map(function($s){
        return [
            'id'       => $s['id'],
            'position' => (int)$s['position'],
            'key'   => ['fr'=>$s['key_fr'],   'ar'=>$s['key_ar'],   'en'=>$s['key_en']],
            'value' => ['fr'=>$s['value_fr'], 'ar'=>$s['value_ar'], 'en'=>$s['value_en']],
        ];
    }, $sp->fetchAll());

    return [
        'id'          => $row['id'],
        'slug'        => $row['slug'],
        'category'    => $row['category_id'],
        'subcategory' => $row['subcategory_id'] ?? null,
        'name'        => ['fr'=>$row['name_fr'],       'ar'=>$row['name_ar'],       'en'=>$row['name_en']],
        'shortDesc'   => ['fr'=>$row['short_desc_fr'], 'ar'=>$row['short_desc_ar'], 'en'=>$row['short_desc_en']],
        'description' => ['fr'=>$row['description_fr'],'ar'=>$row['description_ar'],'en'=>$row['description_en']],
        'price'       => (float)$row['price'],
        'oldPrice'    => $row['old_price'] !== null ? (float)$row['old_price'] : null,
        'inStock'     => (bool)$row['in_stock'],
        'stockQty'    => $row['stock_qty'] !== null ? (int)$row['stock_qty'] : null,
        'badge'       => $row['badge'],
        'rating'      => (float)$row['rating'],
        'sortOrder'   => (int)$row['sort_order'],
        'isPublished' => (bool)$row['is_published'],
        'image'       => count($images) ? $images[0]['url'] : '',
        'gallery'     => count($images) > 1 ? array_map(fn($i)=>$i['url'], array_slice($images, 1)) : [],
        'images'      => $images,
        'specs'       => $specs,
        'createdAt'   => $row['created_at'],
        'updatedAt'   => $row['updated_at'],
    ];
}

// ========== GET ==========
if ($method === 'GET') {
    if ($id) {
        $st = $db->prepare("SELECT * FROM hamasat_products WHERE id = ?");
        $st->execute([$id]);
        $row = $st->fetch();
        if (!$row) jsonResponse(['success'=>false, 'error'=>'Not found'], 404);
        jsonResponse(['success'=>true, 'product'=>hydrateProduct($db, $row)]);
    }
    if ($slug) {
        $st = $db->prepare("SELECT * FROM hamasat_products WHERE slug = ?");
        $st->execute([$slug]);
        $row = $st->fetch();
        if (!$row) jsonResponse(['success'=>false, 'error'=>'Not found'], 404);
        jsonResponse(['success'=>true, 'product'=>hydrateProduct($db, $row)]);
    }

    $category = $_GET['category']  ?? null;
    $search   = $_GET['search']    ?? null;
    $limit    = (int)($_GET['limit']  ?? 100);
    $offset   = (int)($_GET['offset'] ?? 0);
    $publishedOnly = !isAdmin(); // public sees only published

    $where = [];
    $params = [];
    if ($publishedOnly) { $where[] = "is_published = 1"; }
    if ($category) { $where[] = "category_id = ?"; $params[] = $category; }
    if ($search) {
        $where[] = "(name_fr LIKE ? OR name_ar LIKE ? OR name_en LIKE ? OR slug LIKE ?)";
        $like = "%$search%";
        array_push($params, $like, $like, $like, $like);
    }
    $sql = "SELECT * FROM hamasat_products"
         . (count($where) ? " WHERE ".implode(' AND ', $where) : "")
         . " ORDER BY sort_order ASC, created_at DESC LIMIT $limit OFFSET $offset";
    $st = $db->prepare($sql);
    $st->execute($params);
    $rows = $st->fetchAll();
    $products = array_map(fn($r) => hydrateProduct($db, $r), $rows);
    jsonResponse(['success'=>true, 'products'=>$products, 'count'=>count($products)]);
}

// ========== Mutations require admin ==========
requireAdmin();
$body = getRequestBody();

function genUuid() {
    $data = random_bytes(16);
    $data[6] = chr(ord($data[6]) & 0x0f | 0x40);
    $data[8] = chr(ord($data[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

function syncImages($db, $productId, $images) {
    if (!is_array($images)) return;
    $db->prepare("DELETE FROM hamasat_product_images WHERE product_id = ?")->execute([$productId]);
    $ins = $db->prepare("INSERT INTO hamasat_product_images (id, product_id, url, storage_path, alt_text, position)
                         VALUES (?, ?, ?, ?, ?, ?)");
    foreach ($images as $i => $img) {
        $url = is_array($img) ? ($img['url'] ?? '') : $img;
        if (!$url) continue;
        $ins->execute([
            genUuid(), $productId, $url,
            is_array($img) ? ($img['storage_path'] ?? null) : null,
            is_array($img) ? ($img['alt_text']     ?? null) : null,
            $i,
        ]);
    }
}

function syncSpecs($db, $productId, $specs) {
    if (!is_array($specs)) return;
    $db->prepare("DELETE FROM hamasat_product_specs WHERE product_id = ?")->execute([$productId]);
    $ins = $db->prepare("INSERT INTO hamasat_product_specs
        (id, product_id, position, key_fr, key_ar, key_en, value_fr, value_ar, value_en)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    foreach ($specs as $i => $s) {
        $k = $s['key']   ?? ['fr'=>'','ar'=>'','en'=>''];
        $v = $s['value'] ?? ['fr'=>'','ar'=>'','en'=>''];
        $ins->execute([
            genUuid(), $productId, $i,
            $k['fr']??'', $k['ar']??'', $k['en']??'',
            $v['fr']??'', $v['ar']??'', $v['en']??'',
        ]);
    }
}

// ========== POST (create) ==========
if ($method === 'POST') {
    $newId = $body['id'] ?? genUuid();
    $name  = $body['name']        ?? ['fr'=>'','ar'=>'','en'=>''];
    $sd    = $body['shortDesc']   ?? ['fr'=>'','ar'=>'','en'=>''];
    $desc  = $body['description'] ?? ['fr'=>'','ar'=>'','en'=>''];

    try {
        $db->beginTransaction();

        $st = $db->prepare("INSERT INTO hamasat_products
            (id, slug, category_id, subcategory_id, name_fr, name_ar, name_en,
             short_desc_fr, short_desc_ar, short_desc_en,
             description_fr, description_ar, description_en,
             price, old_price, in_stock, stock_qty, badge, rating, sort_order, is_published,
             created_at, updated_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, NOW(), NOW())");
        $st->execute([
            $newId,
            $body['slug']       ?? ('product-'.substr($newId,0,8)),
            $body['category']   ?? 'iptv',
            (isset($body['subcategory']) && $body['subcategory'] !== '' ? $body['subcategory'] : null),
            $name['fr']??'', $name['ar']??'', $name['en']??'',
            $sd['fr']??'',   $sd['ar']??'',   $sd['en']??'',
            $desc['fr']??'', $desc['ar']??'', $desc['en']??'',
            (float)($body['price']    ?? 0),
            isset($body['oldPrice']) && $body['oldPrice'] !== '' ? (float)$body['oldPrice'] : null,
            !empty($body['inStock']) ? 1 : 0,
            isset($body['stockQty']) && $body['stockQty'] !== '' ? (int)$body['stockQty'] : null,
            $body['badge']      ?? null,
            (float)($body['rating']    ?? 4.5),
            (int)($body['sortOrder']   ?? 0),
            isset($body['isPublished']) ? (int)!!$body['isPublished'] : 1,
        ]);

        // Accept either `images` array or legacy `image` + `gallery`
        if (isset($body['images'])) {
            syncImages($db, $newId, $body['images']);
        } else {
            $imgs = [];
            if (!empty($body['image'])) $imgs[] = $body['image'];
            if (!empty($body['gallery']) && is_array($body['gallery'])) {
                foreach ($body['gallery'] as $g) $imgs[] = $g;
            }
            if ($imgs) syncImages($db, $newId, $imgs);
        }
        if (isset($body['specs'])) syncSpecs($db, $newId, $body['specs']);

        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        jsonResponse(['success'=>false, 'error'=>'Create failed: '.$e->getMessage()], 500);
    }

    $row = $db->prepare("SELECT * FROM hamasat_products WHERE id = ?");
    $row->execute([$newId]);
    jsonResponse(['success'=>true, 'product'=>hydrateProduct($db, $row->fetch())], 201);
}

// ========== PUT (update) ==========
if ($method === 'PUT' || $method === 'PATCH') {
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);

    $exists = $db->prepare("SELECT id FROM hamasat_products WHERE id = ?");
    $exists->execute([$id]);
    if (!$exists->fetch()) jsonResponse(['success'=>false, 'error'=>'Not found'], 404);

    try {
        $db->beginTransaction();

        $fields = [];
        $params = [];
        $map = [
        'slug'           => 'slug',
        'category'       => 'category_id',
        'subcategory'    => 'subcategory_id',
        'price'          => 'price',
        'oldPrice'       => 'old_price',
        'inStock'        => 'in_stock',
        'stockQty'       => 'stock_qty',
        'badge'          => 'badge',
        'rating'         => 'rating',
        'sortOrder'      => 'sort_order',
        'isPublished'    => 'is_published',
        ];
        foreach ($map as $in => $col) {
            if (array_key_exists($in, $body)) {
                $fields[] = "$col = ?";
                $val = $body[$in];
                if ($col === 'in_stock' || $col === 'is_published') $val = $val ? 1 : 0;
                if ($col === 'old_price' && ($val === '' || $val === null)) $val = null;
                if ($col === 'subcategory_id' && ($val === '' || $val === null)) $val = null;
                $params[] = $val;
            }
        }
        foreach (['name'=>'name','shortDesc'=>'short_desc','description'=>'description'] as $in => $prefix) {
            if (isset($body[$in]) && is_array($body[$in])) {
                foreach (['fr','ar','en'] as $lng) {
                    $fields[] = "{$prefix}_{$lng} = ?";
                    $params[] = $body[$in][$lng] ?? '';
                }
            }
        }
        if ($fields) {
            $fields[] = "updated_at = NOW()";
            $params[] = $id;
            $sql = "UPDATE hamasat_products SET ".implode(', ', $fields)." WHERE id = ?";
            $db->prepare($sql)->execute($params);
        }

        if (isset($body['images'])) {
            syncImages($db, $id, $body['images']);
        } elseif (isset($body['image']) || isset($body['gallery'])) {
            $imgs = [];
            if (!empty($body['image'])) $imgs[] = $body['image'];
            if (!empty($body['gallery']) && is_array($body['gallery'])) {
                foreach ($body['gallery'] as $g) $imgs[] = $g;
            }
            syncImages($db, $id, $imgs);
        }
        if (isset($body['specs'])) syncSpecs($db, $id, $body['specs']);

        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        jsonResponse(['success'=>false, 'error'=>'Update failed: '.$e->getMessage()], 500);
    }

    $row = $db->prepare("SELECT * FROM hamasat_products WHERE id = ?");
    $row->execute([$id]);
    jsonResponse(['success'=>true, 'product'=>hydrateProduct($db, $row->fetch())]);
}

// ========== DELETE ==========
if ($method === 'DELETE') {
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    try {
        $db->beginTransaction();
        // Explicitly remove children first in case FK cascade isn't configured
        $db->prepare("DELETE FROM hamasat_product_images WHERE product_id = ?")->execute([$id]);
        $db->prepare("DELETE FROM hamasat_product_specs  WHERE product_id = ?")->execute([$id]);
        $db->prepare("DELETE FROM hamasat_products       WHERE id = ?")->execute([$id]);
        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        jsonResponse(['success'=>false, 'error'=>'Delete failed: '.$e->getMessage()], 500);
    }
    jsonResponse(['success'=>true]);
}

jsonResponse(['success'=>false, 'error'=>'Method not allowed'], 405);
?>