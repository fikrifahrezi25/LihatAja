/**
 * camera.js - Camera Access & Image Capture with Compression
 * Uses WebRTC getUserMedia API
 */

class CameraManager {
    constructor() {
        this.stream = null;
        this.videoElement = document.getElementById('cameraVideo');
        this.canvasElement = document.getElementById('captureCanvas');
        this.isInitialized = false;
        this.imageQuality = 0.8;
        this.maxImageSize = 1024; // Max width/height in pixels
    }

    async init() {
        if (this.isInitialized) return true;

        try {
            // Request camera permission (back camera on mobile)
            const constraints = {
                video: {
                    facingMode: 'environment', // Back camera
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                },
                audio: false
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            
            // Attach stream to video element
            this.videoElement.srcObject = this.stream;
            
            // Wait for video to be ready
            await new Promise((resolve) => {
                this.videoElement.onloadedmetadata = () => {
                    resolve();
                };
            });

            this.isInitialized = true;
            console.log('Camera initialized successfully');
            return true;

        } catch (error) {
            console.error('Camera initialization error:', error);
            this.handleCameraError(error);
            return false;
        }
    }

    handleCameraError(error) {
        let errorMessage = 'Gagal mengakses kamera';
        
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
            errorMessage = 'Izin kamera ditolak. Silakan aktifkan izin kamera di pengaturan browser Anda.';
            speechManager.speak(errorMessage);
        } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
            errorMessage = 'Kamera tidak ditemukan pada perangkat Anda.';
            speechManager.speak(errorMessage);
        } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
            errorMessage = 'Kamera sedang digunakan oleh aplikasi lain.';
            speechManager.speak(errorMessage);
        } else {
            errorMessage = 'Terjadi kesalahan saat mengakses kamera: ' + error.message;
            speechManager.speak(errorMessage);
        }

        this.showError(errorMessage);
    }

    captureImage() {
        if (!this.isInitialized || !this.videoElement.videoWidth) {
            console.error('Camera not ready for capture');
            return null;
        }

        try {
            // Get video dimensions
            const videoWidth = this.videoElement.videoWidth;
            const videoHeight = this.videoElement.videoHeight;

            // Calculate scaled dimensions (maintain aspect ratio)
            let width = videoWidth;
            let height = videoHeight;

            if (width > this.maxImageSize || height > this.maxImageSize) {
                if (width > height) {
                    height = Math.round((height / width) * this.maxImageSize);
                    width = this.maxImageSize;
                } else {
                    width = Math.round((width / height) * this.maxImageSize);
                    height = this.maxImageSize;
                }
            }

            // Set canvas size
            this.canvasElement.width = width;
            this.canvasElement.height = height;

            // Draw video frame to canvas
            const ctx = this.canvasElement.getContext('2d');
            ctx.drawImage(this.videoElement, 0, 0, width, height);

            // Convert to base64 JPEG with compression
            const base64Image = this.canvasElement.toDataURL('image/jpeg', this.imageQuality);

            console.log(`Image captured: ${width}x${height}, quality: ${this.imageQuality}`);
            
            // Calculate approximate size
            const sizeKB = Math.round((base64Image.length * 3) / 4 / 1024);
            console.log(`Approximate image size: ${sizeKB} KB`);

            return base64Image;

        } catch (error) {
            console.error('Image capture error:', error);
            this.showError('Gagal mengambil foto: ' + error.message);
            return null;
        }
    }

    setImageQuality(quality) {
        this.imageQuality = parseFloat(quality);
        console.log(`Image quality set to: ${this.imageQuality}`);
    }

    getImageQuality() {
        return this.imageQuality;
    }

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
            this.videoElement.srcObject = null;
            this.isInitialized = false;
            console.log('Camera stopped');
        }
    }

    async switchCamera() {
        // Stop current camera
        this.stopCamera();

        // Try to switch between front and back camera
        try {
            const currentFacingMode = this.stream?.getVideoTracks()[0]?.getSettings()?.facingMode || 'environment';
            const newFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';

            const constraints = {
                video: {
                    facingMode: newFacingMode,
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                },
                audio: false
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.videoElement.srcObject = this.stream;

            await new Promise((resolve) => {
                this.videoElement.onloadedmetadata = resolve;
            });

            this.isInitialized = true;
            console.log(`Switched to ${newFacingMode} camera`);

        } catch (error) {
            console.error('Failed to switch camera:', error);
            // Fall back to default camera
            await this.init();
        }
    }

    showError(message) {
        const errorToast = document.getElementById('errorToast');
        const errorMessage = document.getElementById('errorMessage');
        
        errorMessage.textContent = message;
        errorToast.style.display = 'block';
        
        setTimeout(() => {
            errorToast.style.display = 'none';
        }, 5000);
    }
}

// Initialize global camera manager
const cameraManager = new CameraManager();
