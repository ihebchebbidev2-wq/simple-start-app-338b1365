<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? 'login';

if ($method === 'POST' && $action === 'login') {
    $body = getRequestBody();
    $pw = $body['password'] ?? '';
    if ($pw === ADMIN_PASSWORD) {
        jsonResponse([
            'success' => true,
            'token'   => ADMIN_TOKEN,
            'role'    => 'admin',
        ]);
    }
    jsonResponse(['success' => false, 'error' => 'Mot de passe incorrect'], 401);
}

if ($method === 'GET' && $action === 'verify') {
    jsonResponse([
        'success' => isAdmin(),
        'role'    => isAdmin() ? 'admin' : null,
    ]);
}

jsonResponse(['success' => false, 'error' => 'Invalid request'], 400);
?>