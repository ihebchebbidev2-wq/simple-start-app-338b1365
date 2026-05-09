<?php
require_once 'config.php';

// Public upload is allowed ONLY for payment proof screenshots
// (customers placing an order are not authenticated). All other contexts
// remain admin-only. Validation (mime sniff + 5 MB cap) still applies below.
$publicContext = ($_GET['context'] ?? '') === 'payment_proof';
if (!$publicContext) {
    requireAdmin();
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'POST') {
    jsonResponse(['success'=>false, 'error'=>'Method not allowed'], 405);
}

$dir = ensureUploadsDir();
// SVG is intentionally excluded — it can carry XSS payloads.
$allowed = ['image/jpeg'=>'jpg', 'image/png'=>'png', 'image/webp'=>'webp', 'image/gif'=>'gif'];
$maxSize = 5 * 1024 * 1024; // 5 MB
$saved = [];

// MIME detection that works without the fileinfo extension
function detectMime($path, $fallback = '') {
    if (function_exists('finfo_open')) {
        $f = finfo_open(FILEINFO_MIME_TYPE);
        if ($f) {
            $m = finfo_file($f, $path);
            finfo_close($f);
            if ($m) return $m;
        }
    }
    if (function_exists('mime_content_type')) {
        $m = @mime_content_type($path);
        if ($m) return $m;
    }
    // Fallback: sniff magic bytes
    $fh = @fopen($path, 'rb');
    if ($fh) {
        $head = fread($fh, 12);
        fclose($fh);
        if (strncmp($head, "\xFF\xD8\xFF", 3) === 0)            return 'image/jpeg';
        if (strncmp($head, "\x89PNG\r\n\x1a\n", 8) === 0)        return 'image/png';
        if (strncmp($head, "GIF87a", 6) === 0 ||
            strncmp($head, "GIF89a", 6) === 0)                   return 'image/gif';
        if (strncmp($head, "RIFF", 4) === 0 &&
            substr($head, 8, 4) === 'WEBP')                      return 'image/webp';
    }
    return $fallback;
}

// Multipart file upload(s) — field name "files[]" or "file"
if (!empty($_FILES)) {
    $files = [];
    if (isset($_FILES['files']) && is_array($_FILES['files']['name'])) {
        foreach ($_FILES['files']['name'] as $i => $name) {
            $files[] = [
                'name'     => $name,
                'tmp_name' => $_FILES['files']['tmp_name'][$i],
                'type'     => $_FILES['files']['type'][$i],
                'size'     => $_FILES['files']['size'][$i],
                'error'    => $_FILES['files']['error'][$i],
            ];
        }
    } elseif (isset($_FILES['file'])) {
        $files[] = $_FILES['file'];
    } elseif (isset($_FILES['image'])) {
        // Reference contract: single field "image"
        $files[] = $_FILES['image'];
    }

    foreach ($files as $f) {
        if ($f['error'] !== UPLOAD_ERR_OK) {
            jsonResponse(['success'=>false, 'error'=>'Upload error: '.$f['error']], 400);
        }
        if ($f['size'] > $maxSize) {
            jsonResponse(['success'=>false, 'error'=>'File too large (max 5 MB)'], 400);
        }
        $mime = detectMime($f['tmp_name'], $f['type'] ?? '');
        if (!isset($allowed[$mime])) {
            jsonResponse(['success'=>false, 'error'=>'Unsupported file type: '.$mime], 400);
        }
        $ext = $allowed[$mime];
        $filename = uniqid('img_', true) . '.' . $ext;
        $dest = $dir . '/' . $filename;
        if (!move_uploaded_file($f['tmp_name'], $dest)) {
            jsonResponse(['success'=>false, 'error'=>'Failed to save file'], 500);
        }
        @chmod($dest, 0644);
        $saved[] = [
            'filename'      => $filename,
            'storage_path'  => $filename,
            'url'           => getUploadUrl($filename),
            'size'          => $f['size'],
            'mime'          => $mime,
        ];
    }
    // Include flat url/filename for single-file callers (reference contract)
    $first = $saved[0] ?? null;
    jsonResponse([
        'success'  => true,
        'files'    => $saved,
        'url'      => $first['url'] ?? null,
        'filename' => $first['filename'] ?? null,
    ], 201);
}

// Base64 JSON upload — body { filename, data: "data:image/png;base64,..." }
$body = getRequestBody();
if (!empty($body['data'])) {
    $data = $body['data'];
    if (!preg_match('#^data:([^;]+);base64,(.+)$#', $data, $m)) {
        jsonResponse(['success'=>false, 'error'=>'Invalid data URL'], 400);
    }
    $mime = $m[1];
    if (!isset($allowed[$mime])) {
        jsonResponse(['success'=>false, 'error'=>'Unsupported file type: '.$mime], 400);
    }
    $bin = base64_decode($m[2]);
    if (!$bin) jsonResponse(['success'=>false, 'error'=>'Invalid base64'], 400);
    if (strlen($bin) > $maxSize) jsonResponse(['success'=>false, 'error'=>'File too large (max 5 MB)'], 400);

    $ext = $allowed[$mime];
    $filename = uniqid('img_', true) . '.' . $ext;
    $dest = $dir . '/' . $filename;
    if (file_put_contents($dest, $bin) === false) {
        jsonResponse(['success'=>false, 'error'=>'Failed to save file'], 500);
    }
    @chmod($dest, 0644);
    jsonResponse([
        'success' => true,
        'files'   => [[
            'filename'     => $filename,
            'storage_path' => $filename,
            'url'          => getUploadUrl($filename),
            'size'         => strlen($bin),
            'mime'         => $mime,
        ]],
    ]);
}

// DELETE-style cleanup via POST { delete: "filename.jpg" }
if (!empty($body['delete'])) {
    $name = basename($body['delete']);
    $path = $dir . '/' . $name;
    if (is_file($path)) @unlink($path);
    jsonResponse(['success'=>true]);
}

jsonResponse(['success'=>false, 'error'=>'No file provided'], 400);
?>