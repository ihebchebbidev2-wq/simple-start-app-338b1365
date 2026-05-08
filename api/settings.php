<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$key = $_GET['key'] ?? null;

if ($method === 'GET') {
    if ($key) {
        $st = $db->prepare("SELECT * FROM hamasat_settings WHERE `key` = ?");
        $st->execute([$key]);
        $row = $st->fetch();
        if (!$row) jsonResponse(['success'=>false, 'error'=>'Not found'], 404);
        $row['value'] = json_decode($row['value'], true);
        jsonResponse(['success'=>true, 'setting'=>$row]);
    }
    $rows = $db->query("SELECT * FROM hamasat_settings")->fetchAll();
    foreach ($rows as &$r) $r['value'] = json_decode($r['value'], true);
    jsonResponse(['success'=>true, 'settings'=>$rows]);
}

requireAdmin();
$body = getRequestBody();

if ($method === 'PUT' || $method === 'POST' || $method === 'PATCH') {
    $k = $key ?: ($body['key'] ?? null);
    if (!$k) jsonResponse(['success'=>false, 'error'=>'key required'], 400);
    $val = json_encode($body['value'] ?? $body, JSON_UNESCAPED_UNICODE);
    $st = $db->prepare("INSERT INTO hamasat_settings (`key`, `value`, updated_at) VALUES (?, ?, NOW())
                        ON DUPLICATE KEY UPDATE `value` = VALUES(`value`), updated_at = NOW()");
    $st->execute([$k, $val]);
    jsonResponse(['success'=>true]);
}

if ($method === 'DELETE') {
    if (!$key) jsonResponse(['success'=>false, 'error'=>'key required'], 400);
    $db->prepare("DELETE FROM hamasat_settings WHERE `key` = ?")->execute([$key]);
    jsonResponse(['success'=>true]);
}

jsonResponse(['success'=>false, 'error'=>'Method not allowed'], 405);
?>