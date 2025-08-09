<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Configuration
$password = '1234567887654321';
$upload_dir = 'uploads/';
$max_file_size = 50 * 1024 * 1024; // 50MB
$allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/avi', 'video/mov'];

// Create upload directory if it doesn't exist
if (!file_exists($upload_dir)) {
    mkdir($upload_dir, 0777, true);
}

// Function to validate password
function validatePassword($input_password) {
    global $password;
    return $input_password === $password;
}

// Function to generate unique filename
function generateUniqueFilename($original_name) {
    $extension = pathinfo($original_name, PATHINFO_EXTENSION);
    $name = pathinfo($original_name, PATHINFO_FILENAME);
    $unique_name = $name . '_' . time() . '_' . uniqid() . '.' . $extension;
    return $unique_name;
}

// Function to validate file type
function isValidFileType($file_type) {
    global $allowed_types;
    return in_array($file_type, $allowed_types);
}

// Function to format file size
function formatFileSize($bytes) {
    if ($bytes >= 1073741824) {
        return number_format($bytes / 1073741824, 2) . ' GB';
    } elseif ($bytes >= 1048576) {
        return number_format($bytes / 1048576, 2) . ' MB';
    } elseif ($bytes >= 1024) {
        return number_format($bytes / 1024, 2) . ' KB';
    } else {
        return $bytes . ' bytes';
    }
}

// Handle file upload
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Check password
    if (!isset($_POST['password']) || !validatePassword($_POST['password'])) {
        http_response_code(401);
        echo json_encode(['error' => 'كلمة المرور غير صحيحة']);
        exit;
    }
    
    // Check if files were uploaded
    if (!isset($_FILES['files']) || empty($_FILES['files']['name'][0])) {
        http_response_code(400);
        echo json_encode(['error' => 'لم يتم اختيار أي ملفات']);
        exit;
    }
    
    $uploaded_files = [];
    $errors = [];
    
    // Process each uploaded file
    for ($i = 0; $i < count($_FILES['files']['name']); $i++) {
        $file_name = $_FILES['files']['name'][$i];
        $file_tmp = $_FILES['files']['tmp_name'][$i];
        $file_size = $_FILES['files']['size'][$i];
        $file_type = $_FILES['files']['type'][$i];
        $file_error = $_FILES['files']['error'][$i];
        
        // Check for upload errors
        if ($file_error !== UPLOAD_ERR_OK) {
            $errors[] = "خطأ في رفع الملف: $file_name";
            continue;
        }
        
        // Check file size
        if ($file_size > $max_file_size) {
            $errors[] = "الملف $file_name كبير جداً. الحد الأقصى " . formatFileSize($max_file_size);
            continue;
        }
        
        // Check file type
        if (!isValidFileType($file_type)) {
            $errors[] = "نوع الملف $file_name غير مدعوم";
            continue;
        }
        
        // Generate unique filename
        $unique_filename = generateUniqueFilename($file_name);
        $file_path = $upload_dir . $unique_filename;
        
        // Move uploaded file
        if (move_uploaded_file($file_tmp, $file_path)) {
            $uploaded_files[] = [
                'original_name' => $file_name,
                'filename' => $unique_filename,
                'path' => $file_path,
                'size' => $file_size,
                'type' => $file_type,
                'upload_date' => date('Y-m-d H:i:s')
            ];
            
            // Save file info to JSON database
            $files_db = 'data/uploaded_files.json';
            if (!file_exists('data/')) {
                mkdir('data/', 0777, true);
            }
            
            $existing_files = [];
            if (file_exists($files_db)) {
                $existing_files = json_decode(file_get_contents($files_db), true) ?: [];
            }
            
            $existing_files[] = [
                'id' => time() . $i,
                'original_name' => $file_name,
                'filename' => $unique_filename,
                'path' => $file_path,
                'size' => $file_size,
                'type' => $file_type,
                'upload_date' => date('Y-m-d H:i:s')
            ];
            
            file_put_contents($files_db, json_encode($existing_files, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        } else {
            $errors[] = "فشل في حفظ الملف: $file_name";
        }
    }
    
    // Return response
    $response = [
        'success' => count($uploaded_files) > 0,
        'uploaded_files' => $uploaded_files,
        'errors' => $errors
    ];
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
}

// Handle GET request to list files
elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $files_db = 'data/uploaded_files.json';
    
    if (file_exists($files_db)) {
        $files = json_decode(file_get_contents($files_db), true) ?: [];
        echo json_encode($files, JSON_UNESCAPED_UNICODE);
    } else {
        echo json_encode([]);
    }
}

else {
    http_response_code(405);
    echo json_encode(['error' => 'طريقة الطلب غير مدعومة']);
}
?>

