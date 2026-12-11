<?php

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['message' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data) || !isset($data['score'])) {
    http_response_code(400);
    echo json_encode(['message' => 'Invalid data']);
    exit;
}

$score = filter_var($data['score'], FILTER_VALIDATE_INT);
if ($score === false || $score < 0 || $score > 100000) {
    http_response_code(400);
    echo json_encode(['message' => 'Invalid score']);
    exit;
}

$player = isset($data['player']) ? substr(strip_tags((string)$data['player']), 0, 40) : 'player';
$partner = isset($data['partner']) ? substr(strip_tags((string)$data['partner']), 0, 40) : 'partner';
$entry = [
    'player' => $player,
    'partner' => $partner,
    'score' => $score,
    'saved_at' => gmdate('c')
];

$file = __DIR__ . '/scores.json';
$existing = [];
if (is_file($file)) {
    $decoded = json_decode((string)file_get_contents($file), true);
    if (is_array($decoded)) $existing = $decoded;
}
$existing[] = $entry;

if (file_put_contents($file, json_encode($existing, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX) === false) {
    http_response_code(500);
    echo json_encode(['message' => 'nie można zapisać.']);
    exit;
}

echo json_encode(['message' => 'Twój wynik sie zapisał. Dzieki za gre misiak! ♡']);




header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$uploadDir = __DIR__ . '/uploads/';
$photosFile = __DIR__ . '/photos.json';

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

function getPhotos($file) {
    if (!is_file($file)) return [];

    $photos = json_decode(file_get_contents($file), true);

    return is_array($photos) ? $photos : [];
}

// POBIERANIE ZAPISANYCH ZDJĘĆ
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode(getPhotos($photosFile));
    exit;
}

// DODAWANIE ZDJĘĆ
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    if (!isset($_FILES['photos'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Nie wybrano zdjęć.']);
        exit;
    }

    $photos = getPhotos($photosFile);
    $saved = [];

    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/gif' => 'gif',
        'image/webp' => 'webp'
    ];

    $finfo = new finfo(FILEINFO_MIME_TYPE);

    foreach ($_FILES['photos']['tmp_name'] as $i => $tmp) {

        if ($_FILES['photos']['error'][$i] !== UPLOAD_ERR_OK) {
            continue;
        }

        if ($_FILES['photos']['size'][$i] > 8 * 1024 * 1024) {
            continue;
        }

        $mime = $finfo->file($tmp);

        if (!isset($allowed[$mime])) {
            continue;
        }

        $filename = bin2hex(random_bytes(16)) . '.' . $allowed[$mime];

        if (move_uploaded_file($tmp, $uploadDir . $filename)) {

            $path = 'uploads/' . $filename;

            $photos[] = $path;
            $saved[] = $path;
        }
    }

    if (count($saved) > 0) {
        file_put_contents(
            $photosFile,
            json_encode($photos, JSON_PRETTY_PRINT),
            LOCK_EX
        );
    }

    echo json_encode([
        'success' => true,
        'saved' => $saved,
        'photos' => $photos
    ]);

    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
