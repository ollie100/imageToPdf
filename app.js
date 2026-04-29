/**
 * 图片转PDF工具 - 应用逻辑
 * Image to PDF Converter
 */

(function() {
    'use strict';

    // DOM Elements
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    const imageSection = document.getElementById('imageSection');
    const imageGrid = document.getElementById('imageGrid');
    const countBadge = document.getElementById('countBadge');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const generateBtn = document.getElementById('generateBtn');
    const modal = document.getElementById('modal');
    const modalImage = document.getElementById('modalImage');
    const modalClose = document.getElementById('modalClose');
    const toastContainer = document.getElementById('toastContainer');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    const progressBar = document.getElementById('progressBar');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');

    // State
    let images = [];
    let pdfBlob = null;

    // Constants
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    const SUPPORTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

    /**
     * Initialize the application
     */
    function init() {
        setupEventListeners();
    }

    /**
     * Setup all event listeners
     */
    function setupEventListeners() {
        // Upload zone click
        uploadZone.addEventListener('click', () => fileInput.click());

        // File input change
        fileInput.addEventListener('change', handleFileSelect);

        // Drag and drop events
        uploadZone.addEventListener('dragover', handleDragOver);
        uploadZone.addEventListener('dragleave', handleDragLeave);
        uploadZone.addEventListener('drop', handleDrop);

        // Prevent default drag behavior on window
        window.addEventListener('dragover', (e) => e.preventDefault());
        window.addEventListener('drop', (e) => e.preventDefault());

        // Clear all button
        clearAllBtn.addEventListener('click', clearAllImages);

        // Generate PDF button
        generateBtn.addEventListener('click', generatePDF);

        // Modal events
        modalClose.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        // Keyboard events
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });
    }

    /**
     * Handle drag over event
     */
    function handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        uploadZone.classList.add('drag-over');
    }

    /**
     * Handle drag leave event
     */
    function handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        uploadZone.classList.remove('drag-over');
    }

    /**
     * Handle drop event
     */
    function handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        uploadZone.classList.remove('drag-over');

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            processFiles(files);
        }
    }

    /**
     * Handle file input change
     */
    function handleFileSelect(e) {
        const files = e.target.files;
        if (files.length > 0) {
            processFiles(files);
        }
        // Reset file input to allow selecting same files again
        fileInput.value = '';
    }

    /**
     * Process selected files
     */
    function processFiles(files) {
        const validFiles = [];
        const errors = [];

        for (const file of files) {
            // Check file type
            if (!SUPPORTED_TYPES.includes(file.type)) {
                errors.push(`"${file.name}" 格式不支持`);
                continue;
            }

            // Check file size
            if (file.size > MAX_FILE_SIZE) {
                errors.push(`"${file.name}" 超过10MB限制`);
                continue;
            }

            validFiles.push(file);
        }

        // Show errors
        if (errors.length > 0) {
            showToast(errors.join('，'), 'error');
        }

        // Process valid files
        if (validFiles.length > 0) {
            readFilesAsDataURL(validFiles);
        }
    }

    /**
     * Read files as Data URLs
     */
    function readFilesAsDataURL(files) {
        let loadedCount = 0;

        files.forEach((file, index) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    images.push({
                        id: Date.now() + index,
                        name: file.name,
                        type: file.type,
                        size: file.size,
                        dataUrl: e.target.result,
                        width: img.width,
                        height: img.height,
                        objectUrl: URL.createObjectURL(file)
                    });

                    loadedCount++;
                    if (loadedCount === files.length) {
                        updateUI();
                        if (validFilesLength(files) > 0) {
                            showToast(`成功添加 ${validFilesLength(files)} 张图片`, 'success');
                        }
                    }
                };
                img.onerror = () => {
                    loadedCount++;
                    showToast(`"${file.name}" 读取失败`, 'error');
                    if (loadedCount === files.length) {
                        updateUI();
                    }
                };
                img.src = e.target.result;
            };

            reader.onerror = () => {
                loadedCount++;
                showToast(`"${file.name}" 读取失败`, 'error');
                if (loadedCount === files.length) {
                    updateUI();
                }
            };

            reader.readAsDataURL(file);
        });
    }

    function validFilesLength(files) {
        return files.filter(f => SUPPORTED_TYPES.includes(f.type) && f.size <= MAX_FILE_SIZE).length;
    }

    /**
     * Update UI based on current state
     */
    function updateUI() {
        // Update count badge
        countBadge.textContent = images.length;

        // Toggle compact mode
        if (images.length > 0) {
            uploadZone.classList.add('compact');
            imageSection.classList.add('has-images');
            generateBtn.disabled = false;
            clearAllBtn.disabled = false;
        } else {
            uploadZone.classList.remove('compact');
            imageSection.classList.remove('has-images');
            generateBtn.disabled = true;
            clearAllBtn.disabled = true;
            pdfBlob = null;
        }

        // Render image grid
        renderImageGrid();
    }

    /**
     * Render image grid
     */
    function renderImageGrid() {
        imageGrid.innerHTML = '';

        images.forEach((img, index) => {
            const card = document.createElement('div');
            card.className = 'image-card';
            card.dataset.id = img.id;

            card.innerHTML = `
                <img src="${img.objectUrl}" alt="${img.name}" title="${img.name}">
                <button class="delete-btn" title="删除">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                </button>
                <span class="order-badge">${index + 1}</span>
            `;

            // Image click to preview
            const imgEl = card.querySelector('img');
            imgEl.addEventListener('click', () => openModal(img.dataUrl));

            // Delete button
            const deleteBtn = card.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeImage(img.id);
            });

            imageGrid.appendChild(card);
        });
    }

    /**
     * Remove image by ID
     */
    function removeImage(id) {
        const index = images.findIndex(img => img.id === id);
        if (index > -1) {
            // Revoke object URL to free memory
            URL.revokeObjectURL(images[index].objectUrl);
            images.splice(index, 1);
            updateUI();
            showToast('已删除图片', 'success');
        }
    }

    /**
     * Clear all images
     */
    function clearAllImages() {
        if (images.length === 0) return;

        // Revoke all object URLs
        images.forEach(img => URL.revokeObjectURL(img.objectUrl));
        images = [];
        pdfBlob = null;
        updateUI();
        showToast('已清空所有图片', 'success');
    }

    /**
     * Open modal with image
     */
    function openModal(src) {
        modalImage.src = src;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Close modal
     */
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    /**
     * Generate PDF from images
     */
    async function generatePDF() {
        if (images.length === 0) return;

        // Show loading
        showLoading(true);
        loadingText.textContent = '正在生成 PDF...';
        progressFill.style.width = '0%';
        progressText.textContent = '0%';

        try {
            const { jsPDF } = window.jspdf;

            // A4 dimensions in mm (竖向)
            const pageWidth = 210;
            const pageHeight = 297;
            const margin = 15;

            // Create PDF - 所有页面都是竖向
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const totalImages = images.length;

            for (let i = 0; i < totalImages; i++) {
                const img = images[i];

                // Update progress
                const progress = Math.round(((i + 1) / totalImages) * 100);
                progressFill.style.width = `${progress}%`;
                progressText.textContent = `${progress}%`;
                loadingText.textContent = `正在处理第 ${i + 1} / ${totalImages} 张图片...`;

                // Calculate image dimensions to fit on page
                const imgWidth = img.width;
                const imgHeight = img.height;

                // 新增页面（除第一张外）
                if (i > 0) {
                    pdf.addPage();
                }

                // Calculate available space
                const availableWidth = pageWidth - (margin * 2);
                const availableHeight = pageHeight - (margin * 2);

                // Calculate scaled dimensions - 尽量填满页面但保持比例
                let finalWidth, finalHeight;
                const widthRatio = availableWidth / imgWidth;
                const heightRatio = availableHeight / imgHeight;
                const ratio = Math.min(widthRatio, heightRatio);

                finalWidth = imgWidth * ratio;
                finalHeight = imgHeight * ratio;

                // 居中计算
                const x = (pageWidth - finalWidth) / 2;
                const y = (pageHeight - finalHeight) / 2;

                // Add image to PDF
                try {
                    // Determine image format for jsPDF
                    let format = 'JPEG';
                    if (img.type === 'image/png') format = 'PNG';
                    else if (img.type === 'image/gif') format = 'GIF';
                    else if (img.type === 'image/webp') format = 'WEBP';

                    pdf.addImage(img.dataUrl, format, x, y, finalWidth, finalHeight);
                } catch (imgError) {
                    console.error('Error adding image:', imgError);
                    // Try with JPEG compression as fallback
                    pdf.addImage(img.dataUrl, 'JPEG', x, y, finalWidth, finalHeight);
                }

                // Small delay to prevent UI freeze
                await new Promise(resolve => setTimeout(resolve, 50));
            }

            // Generate blob
            pdfBlob = pdf.output('blob');

            // Update UI
            loadingText.textContent = 'PDF 生成完成！';
            progressFill.style.width = '100%';
            progressText.textContent = '100%';

            // Auto download
            setTimeout(() => {
                downloadPDF();
                showLoading(false);
                showToast('PDF 已生成并下载', 'success');
            }, 500);

        } catch (error) {
            console.error('PDF generation error:', error);
            showLoading(false);
            showToast('生成失败，请重试', 'error');
        }
    }

    /**
     * Download generated PDF
     */
    function downloadPDF() {
        if (!pdfBlob) return;

        const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
        const filename = `images-${timestamp}.pdf`;

        const url = URL.createObjectURL(pdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * Show/hide loading overlay
     */
    function showLoading(show) {
        if (show) {
            loadingOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            loadingOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    /**
     * Show toast notification
     */
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icon = type === 'success'
            ? `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>`
            : `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>`;

        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <span class="toast-message">${message}</span>
        `;

        toastContainer.appendChild(toast);

        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.classList.add('removing');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 200);
        }, 3000);
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
