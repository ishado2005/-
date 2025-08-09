// Global Variables
let currentRating = 0;
let currentAdminSection = '';
const PASSWORD = '1234567887654321';

// Initialize the website
document.addEventListener('DOMContentLoaded', function() {
    loadReviews();
    loadUploadedFiles();
    loadBenefits();
    initializeStarRating();
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Star Rating System
function initializeStarRating() {
    const stars = document.querySelectorAll('#rating-stars i');
    
    stars.forEach((star, index) => {
        star.addEventListener('click', function() {
            currentRating = index + 1;
            updateStarDisplay(currentRating);
        });
        
        star.addEventListener('mouseover', function() {
            updateStarDisplay(index + 1);
        });
    });
    
    document.getElementById('rating-stars').addEventListener('mouseleave', function() {
        updateStarDisplay(currentRating);
    });
}

function updateStarDisplay(rating) {
    const stars = document.querySelectorAll('#rating-stars i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// Review System
function submitReview() {
    const reviewText = document.getElementById('review-text').value.trim();
    const reviewerName = document.getElementById('reviewer-name').value.trim() || 'مجهول';
    
    if (!reviewText) {
        alert('يرجى كتابة تقييمك');
        return;
    }
    
    if (currentRating === 0) {
        alert('يرجى اختيار تقييم بالنجوم');
        return;
    }
    
    const review = {
        id: Date.now(),
        text: reviewText,
        author: reviewerName,
        rating: currentRating,
        date: new Date().toLocaleDateString('ar-SA')
    };
    
    // Save review to localStorage
    let reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
    reviews.unshift(review);
    localStorage.setItem('reviews', JSON.stringify(reviews));
    
    // Reset form
    document.getElementById('review-text').value = '';
    document.getElementById('reviewer-name').value = '';
    currentRating = 0;
    updateStarDisplay(0);
    
    // Reload reviews
    loadReviews();
    
    // Show success message
    showNotification('تم إضافة تقييمك بنجاح!', 'success');
}

function loadReviews() {
    const reviewsList = document.getElementById('reviews-list');
    const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
    
    if (reviews.length === 0) {
        reviewsList.innerHTML = '<p style="text-align: center; color: #666;">لا توجد تقييمات بعد. كن أول من يقيم خدماتنا!</p>';
        return;
    }
    
    reviewsList.innerHTML = reviews.map(review => `
        <div class="review-item">
            <div class="review-header">
                <div class="review-rating">
                    ${generateStars(review.rating)}
                </div>
                <span class="review-date">${review.date}</span>
            </div>
            <div class="review-text">${review.text}</div>
            <div class="review-author">بواسطة: ${review.author}</div>
        </div>
    `).join('');
}

function generateStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += '<i class="fas fa-star"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

// Password Modal System
function showPasswordModal(section) {
    console.log('Showing password modal for section:', section);
    currentAdminSection = section;
    const modal = document.getElementById('password-modal');
    if (modal) {
        modal.style.display = 'flex';
        const passwordInput = document.getElementById('password-input');
        if (passwordInput) {
            passwordInput.focus();
            passwordInput.value = '';
        }
    } else {
        console.error('Password modal not found');
    }
}

function closePasswordModal() {
    const modal = document.getElementById('password-modal');
    if (modal) {
        modal.style.display = 'none';
        const passwordInput = document.getElementById('password-input');
        if (passwordInput) {
            passwordInput.value = '';
        }
    }
}

function checkPassword() {
    const passwordInput = document.getElementById('password-input');
    if (!passwordInput) {
        console.error('Password input not found');
        return;
    }
    
    const enteredPassword = passwordInput.value;
    console.log('Checking password for section:', currentAdminSection);
    
    if (enteredPassword === PASSWORD) {
        closePasswordModal();
        showAdminSection(currentAdminSection);
        showNotification('تم تسجيل الدخول بنجاح!', 'success');
    } else {
        alert('كلمة المرور غير صحيحة');
        passwordInput.value = '';
        passwordInput.focus();
        showNotification('كلمة المرور غير صحيحة', 'error');
    }
}

// Handle Enter key in password input
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && document.getElementById('password-modal').style.display === 'flex') {
        checkPassword();
    }
});

// Admin Sections Management
function showAdminSection(section) {
    console.log('Showing admin section:', section);
    
    // Hide all admin sections first
    const uploadSection = document.getElementById('upload-section');
    const benefitSection = document.getElementById('benefit-section');
    
    if (uploadSection) uploadSection.style.display = 'none';
    if (benefitSection) benefitSection.style.display = 'none';
    
    // Show the requested section
    if (section === 'upload') {
        if (uploadSection) {
            uploadSection.style.display = 'flex';
            console.log('Upload section displayed');
        } else {
            console.error('Upload section not found');
        }
    } else if (section === 'benefit') {
        if (benefitSection) {
            benefitSection.style.display = 'flex';
            console.log('Benefit section displayed');
        } else {
            console.error('Benefit section not found');
        }
    }
}

function closeAdminSection() {
    console.log('Closing admin sections');
    const uploadSection = document.getElementById('upload-section');
    const benefitSection = document.getElementById('benefit-section');
    
    if (uploadSection) uploadSection.style.display = 'none';
    if (benefitSection) benefitSection.style.display = 'none';
    
    showNotification('تم إغلاق القسم الإداري', 'info');
}

// File Upload System
function uploadFiles() {
    const fileInput = document.getElementById('file-upload');
    const files = fileInput.files;
    
    if (files.length === 0) {
        alert('يرجى اختيار ملف واحد على الأقل');
        return;
    }
    
    // Simulate file upload (in real implementation, this would send to server)
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileData = {
            id: Date.now() + i,
            name: file.name,
            type: file.type,
            size: file.size,
            uploadDate: new Date().toLocaleDateString('ar-SA'),
            url: URL.createObjectURL(file) // For preview purposes
        };
        
        // Save to localStorage
        let uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
        uploadedFiles.unshift(fileData);
        localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles));
    }
    
    // Reset file input
    fileInput.value = '';
    
    // Reload uploaded files
    loadUploadedFiles();
    
    showNotification('تم رفع الملفات بنجاح!', 'success');
}

function loadUploadedFiles() {
    const uploadedFilesContainer = document.getElementById('uploaded-files');
    const files = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
    
    if (files.length === 0) {
        uploadedFilesContainer.innerHTML = '<p style="text-align: center; color: #666;">لا توجد ملفات مرفوعة</p>';
        return;
    }
    
    uploadedFilesContainer.innerHTML = files.map(file => `
        <div class="file-item">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <strong>${file.name}</strong>
                <button onclick="deleteFile(${file.id})" style="background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer;">حذف</button>
            </div>
            <div style="color: #666; font-size: 0.9rem; margin-bottom: 10px;">
                تاريخ الرفع: ${file.uploadDate} | الحجم: ${formatFileSize(file.size)}
            </div>
            ${generateFilePreview(file)}
        </div>
    `).join('');
}

function generateFilePreview(file) {
    if (file.type.startsWith('image/')) {
        return `<img src="${file.url}" alt="${file.name}" style="max-width: 100%; border-radius: 8px;">`;
    } else if (file.type.startsWith('video/')) {
        return `<video controls style="max-width: 100%; border-radius: 8px;">
                    <source src="${file.url}" type="${file.type}">
                    متصفحك لا يدعم تشغيل الفيديو
                </video>`;
    } else {
        return `<div style="background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center;">
                    <i class="fas fa-file" style="font-size: 2rem; color: #667eea; margin-bottom: 10px;"></i>
                    <div>${file.name}</div>
                </div>`;
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 بايت';
    const k = 1024;
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function deleteFile(fileId) {
    if (confirm('هل أنت متأكد من حذف هذا الملف؟')) {
        let files = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
        files = files.filter(file => file.id !== fileId);
        localStorage.setItem('uploadedFiles', JSON.stringify(files));
        loadUploadedFiles();
        showNotification('تم حذف الملف بنجاح!', 'success');
    }
}

// Benefits System
function publishBenefit() {
    const benefitText = document.getElementById('benefit-text').value.trim();
    
    if (!benefitText) {
        alert('يرجى كتابة النص المفيد');
        return;
    }
    
    const benefit = {
        id: Date.now(),
        text: benefitText,
        publishDate: new Date().toLocaleDateString('ar-SA')
    };
    
    // Save to localStorage
    let benefits = JSON.parse(localStorage.getItem('benefits') || '[]');
    benefits.unshift(benefit);
    localStorage.setItem('benefits', JSON.stringify(benefits));
    
    // Reset form
    document.getElementById('benefit-text').value = '';
    
    // Reload benefits
    loadBenefits();
    
    showNotification('تم نشر النص المفيد بنجاح!', 'success');
}

function loadBenefits() {
    const benefitsList = document.getElementById('benefits-list');
    const benefits = JSON.parse(localStorage.getItem('benefits') || '[]');
    
    if (benefits.length === 0) {
        benefitsList.innerHTML = '<p style="text-align: center; color: #666;">لا توجد نصوص مفيدة منشورة</p>';
        return;
    }
    
    benefitsList.innerHTML = benefits.map(benefit => `
        <div class="benefit-item">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <strong>نص مفيد</strong>
                <button onclick="deleteBenefit(${benefit.id})" style="background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer;">حذف</button>
            </div>
            <div style="color: #666; font-size: 0.9rem; margin-bottom: 10px;">
                تاريخ النشر: ${benefit.publishDate}
            </div>
            <div style="line-height: 1.6;">${benefit.text}</div>
        </div>
    `).join('');
}

function deleteBenefit(benefitId) {
    if (confirm('هل أنت متأكد من حذف هذا النص؟')) {
        let benefits = JSON.parse(localStorage.getItem('benefits') || '[]');
        benefits = benefits.filter(benefit => benefit.id !== benefitId);
        localStorage.setItem('benefits', JSON.stringify(benefits));
        loadBenefits();
        showNotification('تم حذف النص بنجاح!', 'success');
    }
}

// Notification System
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        font-family: 'Cairo', sans-serif;
        font-weight: 500;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Header scroll effect
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.98)';
        header.style.boxShadow = '0 4px 25px rgba(0, 0, 0, 0.15)';
    } else {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
    }
});

// Close modals when clicking outside
document.addEventListener('click', function(e) {
    const passwordModal = document.getElementById('password-modal');
    const uploadSection = document.getElementById('upload-section');
    const benefitSection = document.getElementById('benefit-section');
    
    if (e.target === passwordModal) {
        closePasswordModal();
    }
    
    if (e.target === uploadSection) {
        closeAdminSection();
    }
    
    if (e.target === benefitSection) {
        closeAdminSection();
    }
});

// Animate elements on scroll
function animateOnScroll() {
    const elements = document.querySelectorAll('.package-card, .contact-item, .review-item');
    
    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
}

// Initialize animation styles
document.addEventListener('DOMContentLoaded', function() {
    const elements = document.querySelectorAll('.package-card, .contact-item, .review-item');
    elements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
});

window.addEventListener('scroll', animateOnScroll);
window.addEventListener('load', animateOnScroll);

