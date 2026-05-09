<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$id = $_GET['id'] ?? null;
$orderNumber = $_GET['order_number'] ?? null;

function genUuidO() {
    $data = random_bytes(16);
    $data[6] = chr(ord($data[6]) & 0x0f | 0x40);
    $data[8] = chr(ord($data[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

function hydrateOrder($db, $row) {
    $it = $db->prepare("SELECT * FROM hamasat_order_items WHERE order_id = ?");
    $it->execute([$row['id']]);
    $items = array_map(function($i){
        return [
            'id'           => $i['id'],
            'productId'    => $i['product_id'],
            'productName'  => $i['product_name'],
            'productImage' => $i['product_image'],
            'unitPrice'    => (float)$i['unit_price'],
            'quantity'     => (int)$i['quantity'],
            'lineTotal'    => (float)$i['line_total'],
        ];
    }, $it->fetchAll());

    // Flouci removed — no payment metadata is attached to orders.
    $flouci = null;

    return [
        'id'           => $row['id'],
        'orderNumber'  => $row['order_number'],
        'userId'       => $row['user_id'],
        'customer'     => [
            'fullName' => $row['customer_full_name'],
            'email'    => $row['customer_email'],
            'phone'    => $row['customer_phone'],
        ],
        'shipping'     => [
            'address'     => $row['shipping_address'],
            'city'        => $row['shipping_city'],
            'governorate' => $row['shipping_governorate'],
            'postal'      => $row['shipping_postal'],
            'notes'       => $row['shipping_notes'],
        ],
        'payment'      => $row['payment_method'],
        'status'       => $row['status'],
        'subtotal'     => (float)$row['subtotal'],
        'shippingCost' => (float)$row['shipping_cost'],
        'total'        => (float)$row['total'],
        'paymentProof' => $row['payment_proof_url'] ?? null,
        'items'        => $items,
        'flouci'       => $flouci,
        'createdAt'    => $row['created_at'],
        'updatedAt'    => $row['updated_at'],
    ];
}

// ========== GET ==========
if ($method === 'GET') {
    requireAdmin();

    if ($id || $orderNumber) {
        $sql = $id ? "SELECT * FROM hamasat_orders WHERE id = ?" : "SELECT * FROM hamasat_orders WHERE order_number = ?";
        $st = $db->prepare($sql);
        $st->execute([$id ?: $orderNumber]);
        $row = $st->fetch();
        if (!$row) jsonResponse(['success'=>false, 'error'=>'Not found'], 404);
        jsonResponse(['success'=>true, 'order'=>hydrateOrder($db, $row)]);
    }

    $status = $_GET['status'] ?? null;
    $search = $_GET['search'] ?? null;
    $from   = $_GET['from']   ?? null;
    $to     = $_GET['to']     ?? null;
    $limit  = (int)($_GET['limit']  ?? 200);
    $offset = (int)($_GET['offset'] ?? 0);

    $where = []; $params = [];
    if ($status) { $where[] = "status = ?"; $params[] = $status; }
    if ($search) {
        $where[] = "(order_number LIKE ? OR customer_full_name LIKE ? OR customer_phone LIKE ? OR customer_email LIKE ?)";
        $like = "%$search%";
        array_push($params, $like, $like, $like, $like);
    }
    if ($from) { $where[] = "created_at >= ?"; $params[] = $from . " 00:00:00"; }
    if ($to)   { $where[] = "created_at <= ?"; $params[] = $to   . " 23:59:59"; }

    $sql = "SELECT * FROM hamasat_orders"
         . (count($where) ? " WHERE ".implode(' AND ', $where) : "")
         . " ORDER BY created_at DESC LIMIT $limit OFFSET $offset";
    $st = $db->prepare($sql);
    $st->execute($params);
    $rows = array_map(fn($r) => hydrateOrder($db, $r), $st->fetchAll());
    jsonResponse(['success'=>true, 'orders'=>$rows, 'count'=>count($rows)]);
}

// ========== POST (create — public, customers can place orders) ==========
if ($method === 'POST') {
    $body = getRequestBody();
    $newId = genUuidO();
    $orderNum = $body['orderNumber'] ?? ('ES-' . strtoupper(substr(bin2hex(random_bytes(5)), 0, 8)));

    $cust = $body['customer'] ?? [];
    $ship = $body['shipping'] ?? [];
    $items = $body['items']   ?? [];

    if (!is_array($items) || count($items) === 0) {
        jsonResponse(['success'=>false, 'error'=>'Order must have at least one item'], 400);
    }
    if (empty($cust['fullName']) || empty($cust['phone'])) {
        jsonResponse(['success'=>false, 'error'=>'Customer name and phone are required'], 400);
    }

    // Always recompute money server-side — never trust client totals.
    $subtotal = 0;
    foreach ($items as $i) {
        $subtotal += ((float)($i['unitPrice'] ?? $i['price'] ?? 0)) * (int)($i['quantity'] ?? 1);
    }
    $shippingCost = (float)($body['shippingCost'] ?? 0);
    $total = $subtotal + $shippingCost;

    // Accept either 'cod' (cash on delivery) or 'online' (Flouci virement).
    $payment = ($body['payment'] ?? 'cod') === 'online' ? 'online' : 'cod';
    $paymentProof = isset($body['paymentProof']) ? substr((string)$body['paymentProof'], 0, 500) : null;

    $st = $db->prepare("INSERT INTO hamasat_orders
        (id, order_number, user_id,
         customer_full_name, customer_email, customer_phone,
         shipping_address, shipping_city, shipping_governorate, shipping_postal, shipping_notes,
         payment_method, status, subtotal, shipping_cost, total, payment_proof_url, created_at, updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, NOW(), NOW())");
    $st->execute([
        $newId, $orderNum, $body['userId'] ?? null,
        $cust['fullName'] ?? '', $cust['email'] ?? '', $cust['phone'] ?? '',
        $ship['address'] ?? '', $ship['city'] ?? '', $ship['governorate'] ?? '', $ship['postal'] ?? '', $ship['notes'] ?? null,
        $payment,
        $body['status']  ?? 'pending',
        $subtotal, $shippingCost, $total, $paymentProof,
    ]);

    $ins = $db->prepare("INSERT INTO hamasat_order_items
        (id, order_id, product_id, product_name, product_image, unit_price, quantity, line_total)
        VALUES (?,?,?,?,?,?,?,?)");
    foreach ($items as $i) {
        $unit = (float)($i['unitPrice'] ?? $i['price'] ?? 0);
        $qty  = (int)($i['quantity'] ?? 1);
        $ins->execute([
            genUuidO(), $newId,
            $i['productId']    ?? $i['id'] ?? null,
            $i['productName']  ?? $i['name'] ?? '',
            $i['productImage'] ?? $i['image'] ?? null,
            $unit, $qty, $unit * $qty,
        ]);
    }

    $row = $db->prepare("SELECT * FROM hamasat_orders WHERE id = ?");
    $row->execute([$newId]);
    jsonResponse(['success'=>true, 'order'=>hydrateOrder($db, $row->fetch())], 201);
}

// ========== PUT (update status / fields) — admin ==========
if ($method === 'PUT' || $method === 'PATCH') {
    requireAdmin();
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    $body = getRequestBody();

    $fields = []; $params = [];
    $allowedStatuses = ['pending','confirmed','shipped','delivered','cancelled'];
    $allowedPayments = ['cod','online'];
    if (isset($body['status'])) {
        if (!in_array($body['status'], $allowedStatuses, true)) {
            jsonResponse(['success'=>false, 'error'=>'Invalid status'], 400);
        }
        $fields[] = "status = ?"; $params[] = $body['status'];
    }
    if (isset($body['payment'])) {
        if (!in_array($body['payment'], $allowedPayments, true)) {
            jsonResponse(['success'=>false, 'error'=>'Invalid payment method'], 400);
        }
        $fields[] = "payment_method = ?"; $params[] = $body['payment'];
    }
    if ($fields) {
        $fields[] = "updated_at = NOW()";
        $params[] = $id;
        $db->prepare("UPDATE hamasat_orders SET ".implode(', ', $fields)." WHERE id = ?")->execute($params);
    }
    $row = $db->prepare("SELECT * FROM hamasat_orders WHERE id = ?");
    $row->execute([$id]);
    $r = $row->fetch();
    if (!$r) jsonResponse(['success'=>false, 'error'=>'Not found'], 404);
    jsonResponse(['success'=>true, 'order'=>hydrateOrder($db, $r)]);
}

// ========== DELETE — admin ==========
if ($method === 'DELETE') {
    requireAdmin();
    if (!$id) jsonResponse(['success'=>false, 'error'=>'id required'], 400);
    $db->prepare("DELETE FROM hamasat_orders WHERE id = ?")->execute([$id]);
    jsonResponse(['success'=>true]);
}

jsonResponse(['success'=>false, 'error'=>'Method not allowed'], 405);
?>