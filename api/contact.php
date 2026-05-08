<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$id = $_GET['id'] ?? null;

function genUuidC() {
    $data = random_bytes(16);
    $data[6] = chr(ord($data[6]) & 0x0f | 0x40);
    $data[8] = chr(ord($data[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

if ($method === 'POST') {
    $body = getRequestBody();
    $st = $db->prepare("INSERT INTO hamasat_contact_messages
        (id, full_name, email, phone, message, is_read, created_at)
        VALUES (?,?,?,?,?,0, NOW())");
    $st->execute([
        genUuidC(),
        $body['fullName'] ?? $body['full_name'] ?? '',
        $body['email']    ?? '',
        $body['phone']    ?? null,
        $body['message']  ?? '',
    ]);
    jsonResponse(['success'=>true], 201);
}

requireAdmin();

if ($method === 'GET') {
    $st = $db->query("SELECT * FROM hamasat_contact_messages ORDER BY created_at DESC");
    jsonResponse(['success'=>true, 'messages'=>$st->fetchAll()]);
}

if ($method === 'PUT' || $method === 'PATCH') {
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    $body = getRequestBody();
    $db->prepare("UPDATE hamasat_contact_messages SET is_read = ? WHERE id = ?")
       ->execute([!empty($body['is_read']) ? 1 : 0, $id]);
    jsonResponse(['success'=>true]);
}

if ($method === 'DELETE') {
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    $db->prepare("DELETE FROM hamasat_contact_messages WHERE id = ?")->execute([$id]);
    jsonResponse(['success'=>true]);
}

jsonResponse(['success'=>false, 'error'=>'Method not allowed'], 405);
?>