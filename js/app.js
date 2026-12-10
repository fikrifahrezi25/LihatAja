/**
 * app.js - Main Application Logic & UI Coordination
 * Coordinates camera, API, speech, and UI interactions
 */

class LihatAjaApp {
    constructor() {
        this.currentMode = 'default';
        this.isProcessing = false;
        this.currentResult = null;
        this.voiceTranscript = '';
        this.historyKey = 'lihataja_history';
        this.maxHistoryItems = 20;
        
        this.init();
    }

    async init() {
        console.log('Initializing LihatAja app...');
        
        // Initialize camera
        await this.initCamera();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load history
        this.loadHistory();
        
        // Load settings
        this.loadSettings();
        
        console.log('LihatAja app initialized');
    }

    async initCamera() {
        const success = await cameraManager.init();
        
        if (success) {
            document.getElementById('cameraHint').textContent = 'Ketuk layar untuk memotret';
            speechManager.speak('LihatAja siap. Ketuk layar untuk memotret dan menganalisis.');
        } else {
            document.getElementById('cameraHint').textContent = 'Kamera tidak tersedia';
        }
    }

    setupEventListeners() {
        // Camera tap-to-capture
        const cameraContainer = document.getElementById('cameraContainer');
        cameraContainer.addEventListener('click', () => this.handleCapture());
        cameraContainer.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.handleCapture();
            }
        });

        // Mode selector buttons
        const modeBtns = document.querySelectorAll('.mode-btn');
        modeBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleModeChange(btn.dataset.mode));
        });

        // Voice recording button
        const voiceBtn = document.getElementById('voiceBtn');
        voiceBtn.addEventListener('click', () => this.handleVoiceRecording());

        // Speech controls
        document.getElementById('replayBtn').addEventListener('click', () => this.replaySpeech());
        document.getElementById('stopSpeechBtn').addEventListener('click', () => this.toggleSpeech());
        document.getElementById('speechRate').addEventListener('change', (e) => {
            speechManager.setSpeechRate(e.target.value);
        });

        // Action buttons
        document.getElementById('newCaptureBtn').addEventListener('click', () => this.showCameraView());
        document.getElementById('saveHistoryBtn').addEventListener('click', () => this.saveToHistory());

        // History
        document.getElementById('clearHistoryBtn').addEventListener('click', () => this.clearHistory());

        // Settings
        document.getElementById('settingsBtn').addEventListener('click', () => this.openSettings());
        document.getElementById('closeSettingsBtn').addEventListener('click', () => this.closeSettings());
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        
        // Settings controls
        document.getElementById('modelSelect').addEventListener('change', (e) => {
            pollinationsAPI.setModel(e.target.value);
            this.saveSettings();
        });
        
        document.getElementById('imageQualitySelect').addEventListener('change', (e) => {
            cameraManager.setImageQuality(e.target.value);
            this.saveSettings();
        });
        
        document.getElementById('soundEffectsToggle').addEventListener('change', (e) => {
            speechManager.setSoundEnabled(e.target.checked);
            this.saveSettings();
        });
        
        document.getElementById('vibrationToggle').addEventListener('change', (e) => {
            speechManager.setVibrationEnabled(e.target.checked);
            this.saveSettings();
        });
    }

    handleModeChange(mode) {
        this.currentMode = mode;
        
        // Update UI
        document.querySelectorAll('.mode-btn').forEach(btn => {
            const isActive = btn.dataset.mode === mode;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-checked', isActive);
        });

        // Show/hide voice section for voice mode
        const voiceSection = document.getElementById('voiceSection');
        if (mode === 'voice') {
            voiceSection.style.display = 'block';
            document.getElementById('voiceStatus').textContent = 'Tekan tombol mikrofon dan berbicara';
        } else {
            voiceSection.style.display = 'none';
        }

        // Announce mode change
        const modeLabels = {
            default: 'Jelaskan Sekitar',
            ocr: 'Baca Teks',
            color: 'Cek Warna',
            voice: 'Tanya Bebas'
        };
        
        speechManager.speak(`Mode ${modeLabels[mode]} dipilih`);
        speechManager.playBeep(1000, 100);
        speechManager.vibrate(50);
    }

    async handleCapture() {
        if (this.isProcessing) return;

        // Check auth
        if (!pollinationsAuth.isAuthenticated()) {
            this.showError('Silakan hubungkan Pollinations Pay terlebih dahulu');
            speechManager.speak('Silakan hubungkan Pollinations Pay terlebih dahulu');
            return;
        }

        // For voice mode, check if transcript exists
        if (this.currentMode === 'voice' && !this.voiceTranscript) {
            speechManager.speak('Silakan rekam pertanyaan Anda terlebih dahulu');
            this.showError('Silakan rekam pertanyaan Anda terlebih dahulu');
            return;
        }

        this.isProcessing = true;

        // Show loading
        this.showLoading(true);
        
        // Play capture feedback
        speechManager.playCaptureSound();
        speechManager.vibrateCapture();

        try {
            // Capture image
            const base64Image = cameraManager.captureImage();
            
            if (!base64Image) {
                throw new Error('Gagal mengambil foto');
            }

            // Show processing feedback
            document.getElementById('cameraHint').textContent = 'Menganalisis...';
            speechManager.speak('Menganalisis gambar');
            speechManager.playProcessingSound();

            // Send to API
            const result = await pollinationsAPI.analyzeImage(
                base64Image,
                this.currentMode,
                this.voiceTranscript
            );

            // Store result
            this.currentResult = {
                mode: this.currentMode,
                text: result,
                timestamp: new Date().toISOString(),
                voiceQuery: this.currentMode === 'voice' ? this.voiceTranscript : null
            };

            // Show result
            this.showResult(result);

            // Speak result
            speechManager.speak(result);

            // Success feedback
            speechManager.playSuccessSound();
            speechManager.vibrateSuccess();

            // Reset voice transcript
            this.voiceTranscript = '';

        } catch (error) {
            console.error('Capture/Analysis error:', error);
            this.showError(error.message);
            speechManager.speak('Gagal menganalisis. ' + error.message);
            speechManager.playErrorSound();
            speechManager.vibrateError();
            
            // Reset to camera view
            this.showLoading(false);
            document.getElementById('cameraHint').textContent = 'Ketuk layar untuk memotret';
        } finally {
            this.isProcessing = false;
        }
    }

    handleVoiceRecording() {
        const voiceBtn = document.getElementById('voiceBtn');
        const voiceStatus = document.getElementById('voiceStatus');
        const voiceTranscriptEl = document.getElementById('voiceTranscript');

        if (voiceBtn.classList.contains('recording')) {
            // Stop recording
            speechManager.stopRecording();
            voiceBtn.classList.remove('recording');
            voiceBtn.textContent = '🎤';
            voiceStatus.textContent = 'Tekan tombol mikrofon dan berbicara';
        } else {
            // Start recording
            voiceBtn.classList.add('recording');
            voiceBtn.textContent = '⏹️';
            voiceStatus.textContent = 'Mendengarkan... Silakan berbicara';
            voiceTranscriptEl.textContent = '';
            
            speechManager.playBeep(800, 100);
            speechManager.vibrate(100);

            speechManager.startRecording(
                (transcript) => {
                    // Success
                    this.voiceTranscript = transcript;
                    voiceTranscriptEl.textContent = `"${transcript}"`;
                    voiceStatus.textContent = 'Pertanyaan terekam. Ketuk layar kamera untuk memotret.';
                    voiceBtn.classList.remove('recording');
                    voiceBtn.textContent = '🎤';
                    
                    speechManager.playSuccessSound();
                    speechManager.vibrate(50);
                    speechManager.speak('Pertanyaan terekam. Ketuk layar kamera untuk memotret.');
                },
                (error) => {
                    // Error
                    voiceStatus.textContent = error;
                    voiceBtn.classList.remove('recording');
                    voiceBtn.textContent = '🎤';
                    
                    speechManager.playErrorSound();
                    speechManager.vibrateError();
                    this.showError(error);
                }
            );
        }
    }

    showResult(text) {
        // Hide camera, show result
        document.getElementById('cameraSection').style.display = 'none';
        document.getElementById('resultSection').style.display = 'block';
        
        // Update result text
        document.getElementById('resultText').textContent = text;
        
        // Scroll to result
        document.getElementById('resultSection').scrollIntoView({ behavior: 'smooth' });
    }

    showCameraView() {
        document.getElementById('resultSection').style.display = 'none';
        document.getElementById('cameraSection').style.display = 'block';
        document.getElementById('cameraHint').textContent = 'Ketuk layar untuk memotret';
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    showLoading(show) {
        document.getElementById('loadingIndicator').style.display = show ? 'flex' : 'none';
    }

    replaySpeech() {
        if (this.currentResult) {
            speechManager.speak(this.currentResult.text);
        }
    }

    toggleSpeech() {
        const btn = document.getElementById('stopSpeechBtn');
        
        if (speechManager.isSpeaking()) {
            speechManager.stopSpeech();
            btn.textContent = '▶️ Lanjutkan';
        } else {
            this.replaySpeech();
            btn.textContent = '⏸️ Jeda';
        }
    }

    // ===== History Management =====

    saveToHistory() {
        if (!this.currentResult) return;

        const history = this.getHistory();
        history.unshift(this.currentResult);

        // Keep only last N items
        if (history.length > this.maxHistoryItems) {
            history.splice(this.maxHistoryItems);
        }

        localStorage.setItem(this.historyKey, JSON.stringify(history));
        this.loadHistory();
        
        this.showSuccess('Disimpan ke riwayat');
        speechManager.playBeep(1200, 100);
    }

    getHistory() {
        try {
            const history = localStorage.getItem(this.historyKey);
            return history ? JSON.parse(history) : [];
        } catch (error) {
            console.error('Error loading history:', error);
            return [];
        }
    }

    loadHistory() {
        const history = this.getHistory();
        const historyList = document.getElementById('historyList');

        if (history.length === 0) {
            historyList.innerHTML = '<p class="empty-state">Belum ada riwayat analisis</p>';
            return;
        }

        const modeLabels = {
            default: '🔍 Jelaskan',
            ocr: '📝 Baca Teks',
            color: '🎨 Warna',
            voice: '🎤 Tanya'
        };

        historyList.innerHTML = history.map((item, index) => {
            const date = new Date(item.timestamp);
            const timeStr = date.toLocaleString('id-ID', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
            });

            return `
                <div class="history-item" data-index="${index}" role="button" tabindex="0">
                    <div class="history-header">
                        <span class="history-mode">${modeLabels[item.mode] || '🔍'}</span>
                        <span class="history-time">${timeStr}</span>
                    </div>
                    <p class="history-text">${item.text}</p>
                </div>
            `;
        }).join('');

        // Add click handlers
        historyList.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                this.playHistoryItem(history[index]);
            });
            
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const index = parseInt(item.dataset.index);
                    this.playHistoryItem(history[index]);
                }
            });
        });
    }

    playHistoryItem(item) {
        speechManager.speak(item.text);
        speechManager.playBeep(1000, 100);
    }

    clearHistory() {
        if (confirm('Hapus semua riwayat analisis?')) {
            localStorage.removeItem(this.historyKey);
            this.loadHistory();
            this.showSuccess('Riwayat dihapus');
        }
    }

    // ===== Settings =====

    openSettings() {
        document.getElementById('settingsModal').style.display = 'flex';
    }

    closeSettings() {
        document.getElementById('settingsModal').style.display = 'none';
    }

    toggleTheme() {
        document.body.classList.toggle('theme-yellow');
        const isYellow = document.body.classList.contains('theme-yellow');
        localStorage.setItem('lihataja_theme', isYellow ? 'yellow' : 'dark');
        
        speechManager.speak(isYellow ? 'Tema kuning aktif' : 'Tema gelap aktif');
    }

    loadSettings() {
        // Load theme
        const theme = localStorage.getItem('lihataja_theme');
        if (theme === 'yellow') {
            document.body.classList.add('theme-yellow');
        }

        // Load model
        const model = localStorage.getItem('lihataja_model');
        if (model) {
            pollinationsAPI.setModel(model);
            document.getElementById('modelSelect').value = model;
        }

        // Load image quality
        const quality = localStorage.getItem('lihataja_image_quality');
        if (quality) {
            cameraManager.setImageQuality(quality);
            document.getElementById('imageQualitySelect').value = quality;
        }

        // Load sound/vibration settings
        const soundEnabled = localStorage.getItem('lihataja_sound_enabled');
        if (soundEnabled !== null) {
            const enabled = soundEnabled === 'true';
            speechManager.setSoundEnabled(enabled);
            document.getElementById('soundEffectsToggle').checked = enabled;
        }

        const vibrationEnabled = localStorage.getItem('lihataja_vibration_enabled');
        if (vibrationEnabled !== null) {
            const enabled = vibrationEnabled === 'true';
            speechManager.setVibrationEnabled(enabled);
            document.getElementById('vibrationToggle').checked = enabled;
        }
    }

    saveSettings() {
        localStorage.setItem('lihataja_model', pollinationsAPI.getModel());
        localStorage.setItem('lihataja_image_quality', cameraManager.getImageQuality());
        localStorage.setItem('lihataja_sound_enabled', speechManager.getSoundEnabled());
        localStorage.setItem('lihataja_vibration_enabled', speechManager.getVibrationEnabled());
    }

    // ===== Toast Messages =====

    showError(message) {
        const toast = document.getElementById('errorToast');
        const messageEl = document.getElementById('errorMessage');
        
        messageEl.textContent = message;
        toast.style.display = 'block';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 5000);
    }

    showSuccess(message) {
        const toast = document.getElementById('successToast');
        const messageEl = document.getElementById('successMessage');
        
        messageEl.textContent = message;
        toast.style.display = 'block';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.lihatAjaApp = new LihatAjaApp();
});
