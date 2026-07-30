<?php
require_once __DIR__ . '/auth.php';

/**
 * File uploads — replaces cloud storage buckets.
 * POST   multipart/form-data: file, bucket   -> { url, path }
 * DELETE ?bucket=services&name=abc.jpg
 */
function handle_upload(string $method): void
{
    require_admin();

    $allowedBuckets = ['services', 'sliders', 'branding', 'posts', 'projects', 'pages'];

    if ($method === 'POST') {
        $bucket = preg_replace('/[^a-z0-9_-]/i', '', $_POST['bucket'] ?? 'uploads');
        if (!in_array($bucket, $allowedBuckets, true)) $bucket = 'uploads';

        if (empty($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
            json_error('No file uploaded', 400, 'no_file');
        }
        $file = $_FILES['file'];
        if ($file['size'] > 10 * 1024 * 1024) json_error('File is larger than 10 MB', 413);

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime  = $finfo->file($file['tmp_name']);
        $map   = [
            'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp',
            'image/gif'  => 'gif', 'image/svg+xml' => 'svg', 'image/x-icon' => 'ico',
            'image/vnd.microsoft.icon' => 'ico',
        ];
        if (!isset($map[$mime])) json_error('Only image files are allowed', 415, 'bad_type');

        $dir = UPLOAD_DIR . '/' . $bucket;
        if (!is_dir($dir) && !mkdir($dir, 0755, true)) json_error('Upload folder is not writable', 500);

        $name = time() . '-' . bin2hex(random_bytes(6)) . '.' . $map[$mime];
        if (!move_uploaded_file($file['tmp_name'], "$dir/$name")) json_error('Could not save the file', 500);

        json_out(['data' => [
            'url'    => UPLOAD_URL . "/$bucket/$name",
            'path'   => "$bucket/$name",
            'bucket' => $bucket,
            'name'   => $name,
        ], 'error' => null], 201);
    }

    if ($method === 'DELETE') {
        $bucket = preg_replace('/[^a-z0-9_-]/i', '', $_GET['bucket'] ?? '');
        $name   = basename($_GET['name'] ?? '');
        if (!$bucket || !$name) json_error('bucket and name are required');
        $target = UPLOAD_DIR . "/$bucket/$name";
        if (is_file($target)) @unlink($target);
        json_out(['data' => ['ok' => true], 'error' => null]);
    }

    json_error('Method not allowed', 405);
}
