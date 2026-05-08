<?php
require_once 'config.php';

jsonResponse([
    'success'   => true,
    'name'      => 'HamaElectroSat API',
    'version'   => '1.0.0',
    'endpoints' => [
        'POST /auth.php?action=login'              => 'Login with { password }',
        'GET  /auth.php?action=verify'             => 'Verify token',
        'GET  /products.php'                       => 'List products (filters: category, search, limit, offset)',
        'GET  /products.php?id=...'                => 'Single product by id',
        'GET  /products.php?slug=...'              => 'Single product by slug',
        'POST /products.php'                       => 'Create product (admin)',
        'PUT  /products.php?id=...'                => 'Update product (admin)',
        'DELETE /products.php?id=...'              => 'Delete product (admin)',
        'GET  /orders.php'                         => 'List orders (admin)',
        'POST /orders.php'                         => 'Create order (public)',
        'PUT  /orders.php?id=...'                  => 'Update order status (admin)',
        'DELETE /orders.php?id=...'                => 'Delete order (admin)',
        'GET  /categories.php'                     => 'List categories',
        'POST/PUT/DELETE /categories.php'          => 'Manage categories (admin)',
        'GET  /settings.php'                       => 'List settings',
        'PUT  /settings.php?key=...'               => 'Update setting (admin)',
        'POST /contact.php'                        => 'Submit contact message (public)',
        'GET/PUT/DELETE /contact.php'              => 'Manage messages (admin)',
        'POST /upload.php'                         => 'Upload image — multipart files[] OR JSON { data: dataURL }',
        'GET  /dashboard.php'                      => 'Admin KPIs',
        'GET  /install.php?confirm=Hama2026'       => 'One-time DB installer',
        'POST /seed.php'                           => 'Bulk-import default catalog (admin, idempotent)',
        'POST /flouci.php?action=create'           => 'Create Flouci payment session for an order',
        'GET  /flouci.php?action=verify'           => 'Verify Flouci payment status (webhook + return URL)',
    ],
    'auth' => [
        'header' => 'Authorization: Bearer <token>  OR  X-Auth-Token: <token>',
        'login'  => 'POST /auth.php?action=login with body { "password": "Hama2026" }',
    ],
]);
?>