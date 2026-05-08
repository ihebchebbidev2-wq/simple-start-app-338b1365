<?php
error_reporting(E_ALL);
ini_set('display_errors', 0);

// CORS — allow all origins
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin, X-Auth-Token");
header("Access-Control-Max-Age: 86400");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

class Database {
    private $host = "luccybcdb.mysql.db";
    private $username = "luccybcdb";
    private $password = "Dadouhibou2025";
    private $database = "luccybcdb";
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->database . ";charset=utf8mb4",
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'error' => 'Database connection failed'
            ]);
            exit;
        }
        return $this->conn;
    }
}

function jsonResponse($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function getRequestBody() {
    return json_decode(file_get_contents('php://input'), true) ?: [];
}

function getDB() {
    $db = new Database();
    return $db->getConnection();
}

// Ensure uploads directory exists — creates at php/uploads/
function ensureUploadsDir() {
    $dir = __DIR__ . '/uploads';
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
    return $dir;
}

// Build full public URL for an uploaded file
function getUploadUrl($filename) {
    $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'];
    // SCRIPT_NAME is e.g. "/api/upload.php" → dir = "/api"
    $apiDir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
    if ($apiDir === '' || $apiDir === '.' || $apiDir === '/') $apiDir = '';
    return $protocol . '://' . $host . $apiDir . '/uploads/' . $filename;
}

// ---------------------------------------------------------------------------
// Admin auth helpers (hardcoded password — same as the frontend backoffice)
// ---------------------------------------------------------------------------
define('ADMIN_PASSWORD', 'Hama2026');
define('ADMIN_TOKEN',    'hama-admin-' . md5('Hama2026-electrosmart-backoffice'));

function getAuthToken() {
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $headers = array_change_key_case($headers, CASE_LOWER);
    if (!empty($headers['authorization'])) {
        return trim(str_ireplace('Bearer', '', $headers['authorization']));
    }
    if (!empty($headers['x-auth-token'])) {
        return trim($headers['x-auth-token']);
    }
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        return trim(str_ireplace('Bearer', '', $_SERVER['HTTP_AUTHORIZATION']));
    }
    if (!empty($_SERVER['HTTP_X_AUTH_TOKEN'])) {
        return trim($_SERVER['HTTP_X_AUTH_TOKEN']);
    }
    if (!empty($_GET['token'])) return $_GET['token'];
    return null;
}

function requireAdmin() {
    if (getAuthToken() !== ADMIN_TOKEN) {
        jsonResponse(['success' => false, 'error' => 'Unauthorized'], 401);
    }
}

function isAdmin() {
    return getAuthToken() === ADMIN_TOKEN;
}
?>