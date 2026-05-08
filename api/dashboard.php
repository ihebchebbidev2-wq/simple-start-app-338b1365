<?php
require_once 'config.php';
requireAdmin();

$db = getDB();

$totals = $db->query("SELECT
    (SELECT COUNT(*) FROM hamasat_orders)                                AS total_orders,
    (SELECT COUNT(*) FROM hamasat_orders WHERE status='pending')         AS pending_orders,
    (SELECT COUNT(*) FROM hamasat_orders WHERE status='confirmed')       AS confirmed_orders,
    (SELECT COUNT(*) FROM hamasat_orders WHERE status='shipped')         AS shipped_orders,
    (SELECT COUNT(*) FROM hamasat_orders WHERE status='delivered')       AS delivered_orders,
    (SELECT COALESCE(SUM(total),0) FROM hamasat_orders WHERE status IN ('confirmed','shipped','delivered')) AS revenue,
    (SELECT COUNT(*) FROM hamasat_products)                              AS total_products,
    (SELECT COUNT(*) FROM hamasat_products WHERE in_stock=0)             AS out_of_stock,
    (SELECT COUNT(*) FROM hamasat_contact_messages WHERE is_read=0)      AS unread_messages
")->fetch();

$recent = $db->query("SELECT id, order_number, customer_full_name, total, status, created_at
                      FROM hamasat_orders ORDER BY created_at DESC LIMIT 10")->fetchAll();

$daily = $db->query("SELECT DATE(created_at) AS day, COUNT(*) AS orders, COALESCE(SUM(total),0) AS revenue
                     FROM hamasat_orders WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                     GROUP BY DATE(created_at) ORDER BY day ASC")->fetchAll();

jsonResponse([
    'success' => true,
    'kpis'    => [
        'totalOrders'     => (int)$totals['total_orders'],
        'pendingOrders'   => (int)$totals['pending_orders'],
        'confirmedOrders' => (int)$totals['confirmed_orders'],
        'shippedOrders'   => (int)$totals['shipped_orders'],
        'deliveredOrders' => (int)$totals['delivered_orders'],
        'revenueTnd'      => (float)$totals['revenue'],
        'totalProducts'   => (int)$totals['total_products'],
        'outOfStock'      => (int)$totals['out_of_stock'],
        'unreadMessages'  => (int)$totals['unread_messages'],
    ],
    'recentOrders' => $recent,
    'daily'        => $daily,
]);
?>