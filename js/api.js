/**
 * api.js - Pollinations AI Vision API Integration
 * Endpoint: https://gen.pollinations.ai/v1/chat/completions
 */

class PollinationsAPI {
    constructor() {
        this.baseUrl = 'https://gen.pollinations.ai/v1/chat/completions';
        this.model = 'openai'; // Default model
        this.maxTokens = 400;
        
        // System prompts for different modes
        // IMPORTANT: Response will be read by Text-to-Speech, so use plain natural language
        // NO markdown, NO bullet points, NO special characters, NO formatting
        this.systemPrompts = {
            default: "Kamu adalah LihatAja, asisten visual yang ramah, jelas, dan ringkas untuk pengguna tunanetra di Indonesia. Jelaskan apa yang terlihat di kamera secara langsung dengan bahasa NATURAL tanpa basa-basi pembuka. JANGAN gunakan format markdown, bullet points, tanda bintang, atau simbol apapun. Sebutkan objek utama, posisi relatifnya seperti di kiri, di kanan, atau di depan, warna dominan, potensi bahaya atau halangan di jalan, serta bacakan teks jika ada. Gunakan kalimat yang mengalir natural seperti berbicara langsung dengan orang.",
            
            ocr: "Kamu adalah LihatAja, asisten visual untuk tunanetra. Fokus pada membaca dan mengekstrak semua teks atau tulisan yang terlihat di gambar. Bacakan dengan akurat dan jelas termasuk angka, nominal uang, label, dokumen, atau apapun yang tertulis. JANGAN gunakan format markdown atau simbol apapun. Bacakan seperti sedang berbicara langsung dengan orang. Jika tidak ada teks, katakan dengan jelas.",
            
            color: "Kamu adalah LihatAja, asisten visual untuk tunanetra. Fokus pada mengidentifikasi warna dan motif benda atau pakaian yang terlihat di gambar. Sebutkan warna dominan, warna aksen, pola atau motif jika ada, dan kombinasi warna secara detail. JANGAN gunakan format markdown atau simbol apapun. Jelaskan dengan kalimat natural seperti berbicara langsung.",
            
            voice: "Kamu adalah LihatAja, asisten visual untuk tunanetra. Jawab pertanyaan pengguna tentang apa yang terlihat di gambar dengan jelas dan langsung to the point. Berikan informasi yang relevan sesuai pertanyaan. JANGAN gunakan format markdown, bullet points, atau simbol apapun. Jawab dengan bahasa natural seperti berbicara langsung dengan orang."
        };
    }

    async analyzeImage(base64Image, mode = 'default', userPrompt = '') {
        // Note: polli-connect component handles authentication automatically
        // We'll use the Pollinations SDK which integrates with polli-connect

        // Get system prompt based on mode
        const systemPrompt = this.systemPrompts[mode] || this.systemPrompts.default;

        // Build user prompt based on mode
        let textPrompt = '';
        
        switch (mode) {
            case 'default':
                textPrompt = 'Jelaskan apa yang ada di gambar ini secara detail.';
                break;
            case 'ocr':
                textPrompt = 'Baca dan bacakan semua teks/tulisan yang ada di gambar ini.';
                break;
            case 'color':
                textPrompt = 'Identifikasi warna dan motif dari benda/pakaian di gambar ini.';
                break;
            case 'voice':
                textPrompt = userPrompt || 'Apa yang ada di gambar ini?';
                break;
            default:
                textPrompt = 'Jelaskan apa yang ada di gambar ini.';
        }

        // Build request payload
        const payload = {
            model: this.model,
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: textPrompt
                        },
                        {
                            type: 'image_url',
                            image_url: {
                                url: base64Image
                            }
                        }
                    ]
                }
            ],
            max_tokens: this.maxTokens,
            temperature: 0.7
        };

        try {
            console.log('Sending request to Pollinations API...');
            console.log('Mode:', mode);
            console.log('Model:', this.model);

            // Use Pollinations SDK if available, otherwise fall back to direct fetch
            let response;
            
            if (typeof pollinations !== 'undefined' && pollinations.chat) {
                console.log('Using Pollinations SDK');
                // Use SDK which automatically handles authentication
                const result = await pollinations.chat({
                    messages: payload.messages,
                    model: payload.model,
                    maxTokens: payload.max_tokens,
                    temperature: payload.temperature
                });
                
                // SDK returns the content directly
                console.log('API Response received from SDK');
                return result;
            } else {
                console.log('Using direct fetch with stored API key');
                // Fallback: Try to get API key from localStorage (saved by polli-connect)
                const apiKey = localStorage.getItem('lihataja_api_key') || 
                              localStorage.getItem('pollinations_api_key') ||
                              localStorage.getItem('pollinations-api-key');
                
                const headers = {
                    'Content-Type': 'application/json'
                };
                
                if (apiKey) {
                    headers['Authorization'] = `Bearer ${apiKey}`;
                    console.log('Using API key from localStorage');
                }
                
                response = await fetch(this.baseUrl, {
                    method: 'POST',
                    headers: headers,
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    console.error('API Error Response:', errorData);
                    
                    // Handle specific error codes
                    if (response.status === 401) {
                        throw new Error('API key tidak valid. Silakan hubungkan ulang ke Pollinations Pay.');
                    } else if (response.status === 402) {
                        throw new Error('Saldo Pollen Anda habis. Silakan isi ulang saldo di Pollinations Pay.');
                    } else if (response.status === 429) {
                        throw new Error('Terlalu banyak permintaan. Silakan tunggu sebentar.');
                    } else if (response.status === 500) {
                        throw new Error('Server Pollinations mengalami masalah. Silakan coba lagi nanti.');
                    } else {
                        throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
                    }
                }

                const data = await response.json();
                console.log('API Response received');

                // Extract result text
                if (data.choices && data.choices.length > 0) {
                    const resultText = data.choices[0].message.content;
                    console.log('Analysis result:', resultText.substring(0, 100) + '...');
                    return resultText;
                } else {
                    throw new Error('Respons API tidak valid atau kosong');
                }
            }

        } catch (error) {
            console.error('API Request Error:', error);
            
            // Network errors
            if (error instanceof TypeError && error.message.includes('fetch')) {
                throw new Error('Koneksi internet bermasalah. Periksa koneksi Anda dan coba lagi.');
            }
            
            // Re-throw other errors
            throw error;
        }
    }

    setModel(model) {
        this.model = model;
        console.log(`Model changed to: ${model}`);
    }

    getModel() {
        return this.model;
    }

    // Get available models
    getAvailableModels() {
        return [
            { value: 'openai', label: 'OpenAI GPT-4o (Akurat)' },
            { value: 'gemini-flash', label: 'Gemini Flash (Hemat)' }
        ];
    }
}

// Initialize global API instance
const pollinationsAPI = new PollinationsAPI();
