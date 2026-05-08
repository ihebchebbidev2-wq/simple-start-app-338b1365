<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$id = $_GET['id'] ?? null;

function categoryToApi(array $r): array {
    return [
        'id'         => $r['id'],
        'name'       => ['fr'=>$r['name_fr']??'', 'ar'=>$r['name_ar']??'', 'en'=>$r['name_en']??''],
        'tagline'    => ['fr'=>$r['tagline_fr']??'', 'ar'=>$r['tagline_ar']??'', 'en'=>$r['tagline_en']??''],
        'description'=> ['fr'=>$r['description_fr']??'', 'ar'=>$r['description_ar']??'', 'en'=>$r['description_en']??''],
        'image'      => $r['image_url'] ?? '',
        'imagePath'  => $r['image_path'] ?? null,
        'sortOrder'  => (int)($r['sort_order'] ?? 0),
        'isDigital'  => !empty($r['is_digital']),
        'createdAt'  => $r['created_at'] ?? null,
    ];
}

if ($method === 'GET') {
    $st = $db->query("SELECT * FROM hamasat_categories ORDER BY sort_order ASC");
    $rows = array_map('categoryToApi', $st->fetchAll());
    jsonResponse(['success'=>true, 'categories'=>$rows]);
}

requireAdmin();
$body = getRequestBody();

// Accept either flat fields (name_fr) or nested objects (name: {fr,ar,en}).
$pickLang = function(string $key) use ($body): array {
    $obj = $body[$key] ?? null;
    if (is_array($obj)) {
        return [$obj['fr'] ?? '', $obj['ar'] ?? '', $obj['en'] ?? ''];
    }
    return [
        $body[$key.'_fr'] ?? '',
        $body[$key.'_ar'] ?? '',
        $body[$key.'_en'] ?? '',
    ];
};
// Image inputs. We need to distinguish "field omitted" (keep existing)
// from "field explicitly null/empty" (clear it on the row).
$imageProvided     = array_key_exists('image', $body) || array_key_exists('image_url', $body);
$imagePathProvided = array_key_exists('imagePath', $body) || array_key_exists('image_path', $body);
$image      = $body['image']     ?? $body['image_url']  ?? null;
$imagePath  = $body['imagePath'] ?? $body['image_path'] ?? null;
// Treat empty string as a clear request.
if ($imageProvided     && $image     === '') $image     = null;
if ($imagePathProvided && $imagePath === '') $imagePath = null;
// A "reset" flag from the client wipes both regardless of the values sent.
$resetImage = !empty($body['resetImage']);
if ($resetImage) {
    $imageProvided = true;     $image = null;
    $imagePathProvided = true; $imagePath = null;
}

if ($method === 'POST') {
    if (empty($body['id'])) {
        jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    }
    [$nf,$na,$ne] = $pickLang('name');
    [$tf,$ta,$te] = $pickLang('tagline');
    [$df,$da,$de] = $pickLang('description');
    $st = $db->prepare("INSERT INTO hamasat_categories
        (id, name_fr, name_ar, name_en, tagline_fr, tagline_ar, tagline_en,
         description_fr, description_ar, description_en, image_url, image_path, sort_order, is_digital, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?, NOW())");
    $st->execute([
        $body['id'], $nf, $na, $ne, $tf, $ta, $te,
        $df, $da, $de, $image, $imagePath, (int)($body['sortOrder'] ?? $body['sort_order'] ?? 0),
        !empty($body['isDigital']) ? 1 : 0,
    ]);
    $row = $db->prepare("SELECT * FROM hamasat_categories WHERE id=?");
    $row->execute([$body['id']]);
    jsonResponse(['success'=>true, 'category'=>categoryToApi($row->fetch())], 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    [$nf,$na,$ne] = $pickLang('name');
    [$tf,$ta,$te] = $pickLang('tagline');
    [$df,$da,$de] = $pickLang('description');
    // Build the SET clause dynamically so we only touch image columns when
    // the client actually sent them (allows explicit NULL to clear them).
    $sets = [
        'name_fr=?', 'name_ar=?', 'name_en=?',
        'tagline_fr=?', 'tagline_ar=?', 'tagline_en=?',
        'description_fr=?', 'description_ar=?', 'description_en=?',
        'sort_order=?',
    ];
    $params = [
        $nf, $na, $ne, $tf, $ta, $te, $df, $da, $de,
        (int)($body['sortOrder'] ?? $body['sort_order'] ?? 0),
    ];
    if ($imageProvided)     { $sets[] = 'image_url=?';  $params[] = $image; }
    if ($imagePathProvided) { $sets[] = 'image_path=?'; $params[] = $imagePath; }
    if (array_key_exists('isDigital', $body)) {
        $sets[] = 'is_digital=?';
        $params[] = !empty($body['isDigital']) ? 1 : 0;
    }
    $params[] = $id;
    $st = $db->prepare("UPDATE hamasat_categories SET " . implode(', ', $sets) . " WHERE id=?");
    $st->execute($params);
    $row = $db->prepare("SELECT * FROM hamasat_categories WHERE id=?");
    $row->execute([$id]);
    jsonResponse(['success'=>true, 'category'=>categoryToApi($row->fetch())]);
}

if ($method === 'DELETE') {
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    // Block delete if products still reference this category.
    $cnt = $db->prepare("SELECT COUNT(*) FROM hamasat_products WHERE category_id=?");
    $cnt->execute([$id]);
    if ((int)$cnt->fetchColumn() > 0) {
        jsonResponse(['success'=>false, 'error'=>'Category has products. Reassign them first.'], 409);
    }
    $db->prepare("DELETE FROM hamasat_categories WHERE id=?")->execute([$id]);
    jsonResponse(['success'=>true]);
}

jsonResponse(['success'=>false, 'error'=>'Method not allowed'], 405);
?>