<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$id = $_GET['id'] ?? null;
$categoryId = $_GET['category_id'] ?? $_GET['category'] ?? null;

function genUuidSc() {
    $data = random_bytes(16);
    $data[6] = chr(ord($data[6]) & 0x0f | 0x40);
    $data[8] = chr(ord($data[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

function subToApi(array $r): array {
    return [
        'id'         => $r['id'],
        'categoryId' => $r['category_id'],
        'slug'       => $r['slug'],
        'name'       => ['fr'=>$r['name_fr']??'', 'ar'=>$r['name_ar']??'', 'en'=>$r['name_en']??''],
        'sortOrder'  => (int)($r['sort_order'] ?? 0),
        'createdAt'  => $r['created_at'] ?? null,
    ];
}

if ($method === 'GET') {
    if ($categoryId) {
        $st = $db->prepare("SELECT * FROM hamasat_subcategories WHERE category_id = ? ORDER BY sort_order ASC, name_fr ASC");
        $st->execute([$categoryId]);
    } else {
        $st = $db->query("SELECT * FROM hamasat_subcategories ORDER BY category_id ASC, sort_order ASC");
    }
    $rows = array_map('subToApi', $st->fetchAll());
    jsonResponse(['success'=>true, 'subcategories'=>$rows]);
}

requireAdmin();
$body = getRequestBody();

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

if ($method === 'POST') {
    $cat  = $body['categoryId'] ?? $body['category_id'] ?? $body['category'] ?? null;
    if (!$cat) jsonResponse(['success'=>false, 'error'=>'categoryId required'], 400);

    [$nf,$na,$ne] = $pickLang('name');
    if ($nf === '' && $na === '' && $ne === '') {
        jsonResponse(['success'=>false, 'error'=>'name required'], 400);
    }

    $slug = trim((string)($body['slug'] ?? ''));
    if ($slug === '') {
        $base = strtolower($nf ?: $ne ?: $na);
        $base = preg_replace('/[^a-z0-9]+/i', '-', $base);
        $slug = trim($base, '-');
        if ($slug === '') $slug = 'sub-' . substr(genUuidSc(), 0, 8);
    }

    // Ensure slug uniqueness within the category.
    $check = $db->prepare("SELECT COUNT(*) FROM hamasat_subcategories WHERE category_id = ? AND slug = ?");
    $check->execute([$cat, $slug]);
    if ((int)$check->fetchColumn() > 0) {
        $slug .= '-' . substr(genUuidSc(), 0, 4);
    }

    $newId = $body['id'] ?? genUuidSc();
    $st = $db->prepare("INSERT INTO hamasat_subcategories
        (id, category_id, slug, name_fr, name_ar, name_en, sort_order, created_at)
        VALUES (?,?,?,?,?,?,?, NOW())");
    try {
        $st->execute([$newId, $cat, $slug, $nf, $na, $ne, (int)($body['sortOrder'] ?? $body['sort_order'] ?? 0)]);
    } catch (Throwable $e) {
        jsonResponse(['success'=>false, 'error'=>'Create failed: '.$e->getMessage()], 500);
    }
    $row = $db->prepare("SELECT * FROM hamasat_subcategories WHERE id = ?");
    $row->execute([$newId]);
    jsonResponse(['success'=>true, 'subcategory'=>subToApi($row->fetch())], 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    [$nf,$na,$ne] = $pickLang('name');
    $sets = [];
    $params = [];
    if ($nf !== '' || isset($body['name'])) { $sets[]='name_fr=?'; $params[]=$nf; }
    if ($na !== '' || isset($body['name'])) { $sets[]='name_ar=?'; $params[]=$na; }
    if ($ne !== '' || isset($body['name'])) { $sets[]='name_en=?'; $params[]=$ne; }
    if (isset($body['sortOrder']) || isset($body['sort_order'])) {
        $sets[]='sort_order=?';
        $params[]=(int)($body['sortOrder'] ?? $body['sort_order']);
    }
    if (isset($body['slug']) && trim((string)$body['slug']) !== '') {
        $sets[]='slug=?'; $params[]=trim((string)$body['slug']);
    }
    if (isset($body['categoryId']) || isset($body['category_id'])) {
        $sets[]='category_id=?';
        $params[]=$body['categoryId'] ?? $body['category_id'];
    }
    if (!$sets) jsonResponse(['success'=>false, 'error'=>'nothing to update'], 400);
    $params[] = $id;
    try {
        $db->prepare("UPDATE hamasat_subcategories SET ".implode(', ', $sets)." WHERE id = ?")->execute($params);
    } catch (Throwable $e) {
        jsonResponse(['success'=>false, 'error'=>'Update failed: '.$e->getMessage()], 500);
    }
    $row = $db->prepare("SELECT * FROM hamasat_subcategories WHERE id = ?");
    $row->execute([$id]);
    $r = $row->fetch();
    if (!$r) jsonResponse(['success'=>false, 'error'=>'Not found'], 404);
    jsonResponse(['success'=>true, 'subcategory'=>subToApi($r)]);
}

if ($method === 'DELETE') {
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    // Detach products first (FK is ON DELETE SET NULL but be explicit).
    $db->prepare("UPDATE hamasat_products SET subcategory_id = NULL WHERE subcategory_id = ?")->execute([$id]);
    $db->prepare("DELETE FROM hamasat_subcategories WHERE id = ?")->execute([$id]);
    jsonResponse(['success'=>true]);
}

jsonResponse(['success'=>false, 'error'=>'Method not allowed'], 405);
?>
