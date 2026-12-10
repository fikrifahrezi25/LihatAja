/**
 * speech.js - Text-to-Speech & Speech-to-Text & Audio Effects
 * Uses Web Speech API and Web Audio API
 */

class SpeechManager {
    constructor() {
        this.synthesis = window.speechSynthesis;
        this.recognition = null;
        this.audioContext = null;
        this.currentUtterance = null;
        this.speechRate = 1.0;
        this.soundEnabled = true;
        this.vibrationEnabled = true;
        
        this.initRecognition();
        this.initAudioContext();
    }

    // ===== Text-to-Speech =====
    
    speak(text, options = {}) {
        if (!text || text.trim() === '') return;

        // Cancel any ongoing speech
        this.stopSpeech();

        // Create utterance
        this.currentUtterance = new SpeechSynthesisUtterance(text);
        this.currentUtterance.lang = 'id-ID';
        this.currentUtterance.rate = options.rate || this.speechRate;
        this.currentUtterance.pitch = options.pitch || 1.0;
        this.currentUtterance.volume = options.volume || 1.0;

        // Event handlers
        this.currentUtterance.onstart = () => {
            console.log('Speech started');
        };

        this.currentUtterance.onend = () => {
            console.log('Speech ended');
            this.currentUtterance = null;
        };

        this.currentUtterance.onerror = (event) => {
            console.error('Speech error:', event);
            this.currentUtterance = null;
        };

        // Speak
        this.synthesis.speak(this.currentUtterance);
    }

    stopSpeech() {
        if (this.synthesis.speaking) {
            this.synthesis.cancel();
        }
        this.currentUtterance = null;
    }

    pauseSpeech() {
        if (this.synthesis.speaking && !this.synthesis.paused) {
            this.synthesis.pause();
        }
    }

    resumeSpeech() {
        if (this.synthesis.paused) {
            this.synthesis.resume();
        }
    }

    isSpeaking() {
        return this.synthesis.speaking;
    }

    setSpeechRate(rate) {
        this.speechRate = parseFloat(rate);
    }

    // ===== Speech-to-Text =====

    initRecognition() {
        // Check for Web Speech API support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.warn('Speech Recognition not supported in this browser');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.lang = 'id-ID';
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.maxAlternatives = 1;
    }

    startRecording(onResult, onError) {
        if (!this.recognition) {
            onError('Peramban Anda tidak mendukung pengenalan suara');
            return;
        }

        this.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            console.log('Speech recognized:', transcript);
            onResult(transcript);
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            let errorMessage = 'Gagal mengenali suara';
            
            switch (event.error) {
                case 'no-speech':
                    errorMessage = 'Tidak ada suara yang terdeteksi';
                    break;
                case 'audio-capture':
                    errorMessage = 'Mikrofon tidak dapat diakses';
                    break;
                case 'not-allowed':
                    errorMessage = 'Izin mikrofon ditolak';
                    break;
                case 'network':
                    errorMessage = 'Koneksi internet bermasalah';
                    break;
            }
            
            onError(errorMessage);
        };

        this.recognition.onend = () => {
            console.log('Speech recognition ended');
        };

        try {
            this.recognition.start();
            console.log('Speech recognition started');
        } catch (error) {
            console.error('Failed to start recognition:', error);
            onError('Gagal memulai pengenalan suara');
        }
    }

    stopRecording() {
        if (this.recognition) {
            try {
                this.recognition.stop();
            } catch (error) {
                console.error('Error stopping recognition:', error);
            }
        }
    }

    // ===== Audio Effects (Web Audio API) =====

    initAudioContext() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
        }
    }

    playBeep(frequency = 800, duration = 200, volume = 0.3) {
        if (!this.soundEnabled || !this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration / 1000);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration / 1000);
        } catch (error) {
            console.error('Error playing beep:', error);
        }
    }

    playSuccessSound() {
        this.playBeep(1000, 150, 0.2);
        setTimeout(() => this.playBeep(1200, 150, 0.2), 150);
    }

    playErrorSound() {
        this.playBeep(400, 300, 0.3);
    }

    playCaptureSound() {
        this.playBeep(1500, 100, 0.25);
    }

    playProcessingSound() {
        this.playBeep(600, 100, 0.2);
    }

    // ===== Haptic Feedback =====

    vibrate(pattern = 100) {
        if (!this.vibrationEnabled) return;
        
        if ('vibrate' in navigator) {
            navigator.vibrate(pattern);
        }
    }

    vibrateSuccess() {
        this.vibrate([50, 50, 50]);
    }

    vibrateError() {
        this.vibrate([100, 50, 100]);
    }

    vibrateCapture() {
        this.vibrate(100);
    }

    // ===== Settings =====

    setSoundEnabled(enabled) {
        this.soundEnabled = enabled;
    }

    setVibrationEnabled(enabled) {
        this.vibrationEnabled = enabled;
    }

    getSoundEnabled() {
        return this.soundEnabled;
    }

    getVibrationEnabled() {
        return this.vibrationEnabled;
    }
}

// Initialize global speech manager
const speechManager = new SpeechManager();
