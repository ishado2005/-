<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Configuration
$password = '1234567887654321';
$data_dir = 'data/';

// Create data directory if it doesn't exist
if (!file_exists($data_dir)) {
    mkdir($data_dir, 0777, true);
}

// Function to validate password
function validatePassword($input_password) {
    global $password;
    return $input_password === $password;
}

// Function to get JSON data from file
function getJsonData($filename) {
    global $data_dir;
    $file_path = $data_dir . $filename;
    
    if (file_exists($file_path)) {
        return json_decode(file_get_contents($file_path), true) ?: [];
    }
    
    return [];
}

// Function to save JSON data to file
function saveJsonData($filename, $data) {
    global $data_dir;
    $file_path = $data_dir . $filename;
    
    return file_put_contents($file_path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// Get request parameters
$action = $_GET['action'] ?? '';

switch ($action) {
    case 'reviews':
        handleReviews();
        break;
        
    case 'benefits':
        handleBenefits();
        break;
        
    default:
        http_response_code(400);
        echo json_encode(['error' => 'إجراء غير صحيح']);
        break;
}

function handleReviews() {
    global $password;
    
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Get all reviews
        $reviews = getJsonData('reviews.json');
        echo json_encode($reviews, JSON_UNESCAPED_UNICODE);
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Add new review
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input) {
            http_response_code(400);
            echo json_encode(['error' => 'بيانات غير صحيحة']);
            return;
        }
        
        // Validate required fields
        if (empty($input['text']) || empty($input['rating'])) {
            http_response_code(400);
            echo json_encode(['error' => 'النص والتقييم مطلوبان']);
            return;
        }
        
        // Validate rating
        if ($input['rating'] < 1 || $input['rating'] > 5) {
            http_response_code(400);
            echo json_encode(['error' => 'التقييم يجب أن يكون بين 1 و 5']);
            return;
        }
        
        // Create review object
        $review = [
            'id' => time(),
            'text' => htmlspecialchars($input['text'], ENT_QUOTES, 'UTF-8'),
            'author' => htmlspecialchars($input['author'] ?? 'مجهول', ENT_QUOTES, 'UTF-8'),
            'rating' => (int)$input['rating'],
            'date' => date('Y-m-d H:i:s'),
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
        ];
        
        // Get existing reviews
        $reviews = getJsonData('reviews.json');
        
        // Add new review to the beginning
        array_unshift($reviews, $review);
        
        // Save reviews
        if (saveJsonData('reviews.json', $reviews)) {
            echo json_encode(['success' => true, 'review' => $review], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'فشل في حفظ التقييم']);
        }
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        // Delete review (admin only)
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !validatePassword($input['password'] ?? '')) {
            http_response_code(401);
            echo json_encode(['error' => 'كلمة المرور غير صحيحة']);
            return;
        }
        
        $review_id = $input['id'] ?? 0;
        $reviews = getJsonData('reviews.json');
        
        // Filter out the review to delete
        $reviews = array_filter($reviews, function($review) use ($review_id) {
            return $review['id'] != $review_id;
        });
        
        // Re-index array
        $reviews = array_values($reviews);
        
        if (saveJsonData('reviews.json', $reviews)) {
            echo json_encode(['success' => true], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'فشل في حذف التقييم']);
        }
    }
}

function handleBenefits() {
    global $password;
    
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Get all benefits
        $benefits = getJsonData('benefits.json');
        echo json_encode($benefits, JSON_UNESCAPED_UNICODE);
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Add new benefit (admin only)
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !validatePassword($input['password'] ?? '')) {
            http_response_code(401);
            echo json_encode(['error' => 'كلمة المرور غير صحيحة']);
            return;
        }
        
        // Validate required fields
        if (empty($input['text'])) {
            http_response_code(400);
            echo json_encode(['error' => 'النص مطلوب']);
            return;
        }
        
        // Create benefit object
        $benefit = [
            'id' => time(),
            'text' => htmlspecialchars($input['text'], ENT_QUOTES, 'UTF-8'),
            'date' => date('Y-m-d H:i:s'),
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
        ];
        
        // Get existing benefits
        $benefits = getJsonData('benefits.json');
        
        // Add new benefit to the beginning
        array_unshift($benefits, $benefit);
        
        // Save benefits
        if (saveJsonData('benefits.json', $benefits)) {
            echo json_encode(['success' => true, 'benefit' => $benefit], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'فشل في حفظ النص']);
        }
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        // Delete benefit (admin only)
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !validatePassword($input['password'] ?? '')) {
            http_response_code(401);
            echo json_encode(['error' => 'كلمة المرور غير صحيحة']);
            return;
        }
        
        $benefit_id = $input['id'] ?? 0;
        $benefits = getJsonData('benefits.json');
        
        // Filter out the benefit to delete
        $benefits = array_filter($benefits, function($benefit) use ($benefit_id) {
            return $benefit['id'] != $benefit_id;
        });
        
        // Re-index array
        $benefits = array_values($benefits);
        
        if (saveJsonData('benefits.json', $benefits)) {
            echo json_encode(['success' => true], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'فشل في حذف النص']);
        }
    }
}
?>

