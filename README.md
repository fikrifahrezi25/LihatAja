# LihatAja 👁️

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

**Asisten Visual Berbasis AI untuk Tunanetra dan Penyandang Gangguan Penglihatan**

LihatAja adalah aplikasi web progresif (PWA) yang menggunakan teknologi AI vision models dari Pollinations.AI untuk membantu pengguna tunanetra atau gangguan penglihatan memahami lingkungan sekitar mereka melalui kamera smartphone.

Built for **Pollinations Quest #20023 [pollinations/pollinations#20023](https://github.com/pollinations/pollinations/issues/20022): Point your camera and learn what you see**

---

## 🌟 Fitur Utama

### 1. **Tap-Anywhere Camera**
- Ketuk di mana saja pada layar kamera untuk mengambil foto dan langsung menganalisis
- Tidak perlu mencari tombol kecil - seluruh area kamera adalah tombol

### 2. **4 Mode Analisis**
- **🔍 Jelaskan Sekitar**: Deskripsi lengkap objek, posisi, warna, dan potensi bahaya
- **📝 Baca Teks (OCR)**: Membaca tulisan, label, dokumen, nominal uang
- **🎨 Cek Warna**: Identifikasi warna dan motif pakaian/benda
- **🎤 Tanya Bebas**: Tanya pertanyaan spesifik tentang foto menggunakan suara

### 3. **Text-to-Speech Otomatis**
- Pembacaan hasil analisis otomatis dalam bahasa Indonesia
- Kontrol kecepatan bicara (0.8x, 1.0x, 1.2x)
- Tombol replay dan pause/resume

### 4. **Umpan Balik Audio & Haptic**
- Efek suara beep saat aksi (capture, processing, success/error)
- Getaran (vibration) untuk konfirmasi aksi
- Dapat dinonaktifkan di pengaturan

### 5. **Riwayat Lokal**
- Menyimpan 20 hasil analisis terakhir
- Dapat diputar ulang suaranya kapan saja
- Tersimpan di perangkat (tidak butuh internet untuk membuka riwayat)

### 6. **Aksesibilitas Penuh**
- High Contrast Dark Mode (default)
- High Contrast Yellow Mode
- Tombol besar ramah jempol
- Full ARIA labels untuk screen reader
- Keyboard navigation support

---

## 🚀 Cara Menggunakan

### Langkah 1: Buka Aplikasi
1. Buka `index.html` di browser mobile atau desktop
2. Aplikasi akan otomatis meminta izin kamera
3. **Izinkan akses kamera** agar aplikasi dapat berfungsi

### Langkah 2: Hubungkan Pollinations Pay
1. Klik tombol **"Hubungkan Pollinations Pay"** di header
2. Anda akan diarahkan ke halaman login Pollinations.AI
3. Login dengan akun Pollinations Anda (atau buat akun baru)
4. Setelah login, Anda akan diarahkan kembali ke LihatAja
5. Status akan berubah menjadi **"🟢 Terhubung ke Pollinations Pay"**

> **Catatan**: Pastikan akun Pollinations Pay Anda memiliki saldo Pollen yang cukup. Setiap analisis akan mendeduct saldo.

### Langkah 3: Pilih Mode Analisis
- Ketuk salah satu dari 4 tombol mode di bawah kamera:
  - **Jelaskan Sekitar** (default)
  - **Baca Teks**
  - **Cek Warna**
  - **Tanya Bebas** (perlu rekam suara dulu)

### Langkah 4: Ambil Foto & Analisis
1. Arahkan kamera ke objek/tulisan/pemandangan yang ingin dianalisis
2. **Ketuk layar kamera** di mana saja
3. Aplikasi akan:
   - Mengambil foto
   - Mengirim ke Pollinations AI Vision
   - Menampilkan hasil analisis
   - **Membacakan hasil secara otomatis**

### Langkah 5: Kelola Hasil
- **Ulangi Suara**: Dengarkan lagi hasil analisis
- **Jeda/Lanjutkan**: Kontrol pembacaan suara
- **Foto Baru**: Kembali ke kamera untuk foto baru
- **Simpan**: Simpan hasil ke riwayat lokal

---

## 🎤 Mode Tanya Bebas (Voice Input)

Mode ini memungkinkan Anda bertanya pertanyaan spesifik tentang foto:

1. Pilih mode **"🎤 Tanya Bebas"**
2. Tekan tombol **mikrofon besar** di tengah
3. **Berbicara** pertanyaan Anda dalam bahasa Indonesia, contoh:
   - "Apakah ini uang seratus ribu atau lima puluh ribu?"
   - "Warna apa baju ini?"
   - "Ada tulisan apa di sini?"
   - "Apakah jalan ini aman untuk dilalui?"
4. Pertanyaan akan muncul di layar
5. **Ketuk layar kamera** untuk mengambil foto
6. AI akan menjawab pertanyaan Anda berdasarkan foto

---

## ⚙️ Pengaturan

Tekan tombol **⚙️ Pengaturan** di header untuk mengatur:

### Model AI
- **OpenAI GPT-4o** (Akurat, lebih mahal)
- **Gemini Flash** (Hemat biaya, cukup akurat)

### Kualitas Gambar
- **Rendah (0.6)**: Hemat bandwidth & saldo, kurang detail
- **Standar (0.8)**: Rekomendasi - balance antara kualitas & biaya
- **Tinggi (1.0)**: Detail maksimal, lebih mahal

### Efek Suara & Getaran
- Aktifkan/nonaktifkan efek suara beep
- Aktifkan/nonaktifkan getaran (haptic feedback)

### Tema
- Tekan tombol **🌓** di header untuk ganti tema:
  - **Dark Mode** (kontras tinggi hitam-putih)
  - **Yellow Mode** (kontras tinggi hitam-kuning untuk low vision)

---

## 📱 Install sebagai PWA (Progressive Web App)

LihatAja dapat diinstall di smartphone Anda seperti aplikasi native:

### Android (Chrome/Edge):
1. Buka aplikasi di browser
2. Tap menu (⋮) > **"Add to Home screen"** atau **"Install app"**
3. Konfirmasi install
4. Ikon LihatAja akan muncul di home screen

### iOS (Safari):
1. Buka aplikasi di Safari
2. Tap tombol **Share** (kotak dengan panah ke atas)
3. Pilih **"Add to Home Screen"**
4. Konfirmasi dan selesai

Setelah diinstall, LihatAja akan buka dalam mode fullscreen tanpa UI browser.

---

## 🔧 Teknologi yang Digunakan

### Frontend
- **HTML5**: Struktur semantik dengan fokus aksesibilitas
- **CSS3**: Mobile-first responsive design, high contrast themes
- **Vanilla JavaScript (ES6+)**: Modular, no frameworks/libraries

### APIs & Services
- **Pollinations.AI Vision API**: `POST https://gen.pollinations.ai/v1/chat/completions`
- **WebRTC getUserMedia**: Akses kamera (facingMode: environment)
- **Web Speech API**: 
  - `speechSynthesis` untuk Text-to-Speech (TTS)
  - `SpeechRecognition` untuk Speech-to-Text (STT)
- **Web Audio API**: Efek suara beep tanpa file audio eksternal
- **Vibration API**: Haptic feedback
- **LocalStorage**: Penyimpanan token, riwayat, dan pengaturan

### Vision Models
- **OpenAI GPT-4o / GPT-4o-mini**: Model utama dengan akurasi tinggi
- **Gemini Flash**: Model alternatif hemat biaya

---

## 📂 Struktur File

```
app/
├── index.html              # Main HTML structure
├── manifest.json           # PWA manifest
├── README.md              # Dokumentasi ini
├── css/
│   └── style.css          # Responsive styles with themes
└── js/
    ├── auth.js            # Pollinations Pay OAuth & token management
    ├── camera.js          # Camera access & image compression
    ├── api.js             # Pollinations API integration
    ├── speech.js          # TTS, STT, audio effects, vibration
    └── app.js             # Main app logic & UI coordination
```

---

## 🔒 Privasi & Keamanan

- **Tidak ada server backend**: Semua berjalan di browser Anda
- **Token tersimpan lokal**: API key Pollinations disimpan di `localStorage` browser
- **Foto tidak disimpan**: Foto hanya dikirim ke Pollinations API, tidak disimpan di perangkat
- **Riwayat lokal**: Hasil analisis (teks) disimpan di perangkat, bukan di server
- **HTTPS required**: Kamera dan mikrofon hanya berfungsi di koneksi HTTPS atau localhost

---

## ⚠️ Troubleshooting

### Kamera tidak bisa diakses
- **Pastikan** browser memiliki izin kamera
- **Periksa** apakah aplikasi lain sedang menggunakan kamera
- **Gunakan HTTPS** atau buka di localhost (HTTP tidak diizinkan browser)

### Mikrofon tidak bekerja (Mode Tanya Bebas)
- **Izinkan** akses mikrofon di browser
- **Periksa** koneksi internet (Speech Recognition butuh internet)
- **Gunakan Chrome/Edge**: Safari iOS memiliki keterbatasan Web Speech API

### Analisis gagal / Error 402
- **Saldo Pollen habis**: Isi ulang saldo di [pollinations.ai](https://pollinations.ai)
- **Koneksi internet bermasalah**: Periksa koneksi Anda

### Text-to-Speech tidak berbunyi
- **Periksa volume** perangkat Anda
- **Aktifkan** efek suara di pengaturan
- **iOS**: Interaksi user (tap) diperlukan sebelum suara pertama

### Aplikasi lemot / loading lama
- **Turunkan kualitas gambar** di pengaturan (pilih "Rendah")
- **Gunakan model hemat** (Gemini Flash)
- **Periksa koneksi internet**

---

## 💰 Biaya Penggunaan

LihatAja menggunakan sistem **Bring Your Own Pollen (BYOP)** dari Pollinations.AI:

- **Anda perlu akun Pollinations Pay** dengan saldo Pollen
- **Setiap analisis vision** akan mendeduct saldo Anda
- Biaya bervariasi tergantung:
  - Model yang dipilih (OpenAI lebih mahal dari Gemini)
  - Ukuran gambar (kualitas tinggi lebih mahal)
  - Panjang respons (max_tokens: 400)

> Lihat dokumentasi Pollinations.AI untuk detail harga: [pollinations.ai/pricing](https://pollinations.ai)

---

## 🎯 Target Pengguna

LihatAja dirancang khusus untuk:
- 👨‍🦯 **Tunanetra** (buta total atau low vision)
- 👵 **Lansia** dengan gangguan penglihatan
- 🧑‍🦽 **Penyandang disabilitas visual**
- 👨‍👩‍👧 **Keluarga & pendamping** tunanetra

---

## 📄 Lisensi

Aplikasi ini dibuat untuk **Pollinations.AI Quest** dan bersifat open-source untuk tujuan edukasi dan aksesibilitas.

---

## 🙏 Kredit

- **Pollinations.AI**: Vision AI API & Pollinations Pay infrastructure
- **OpenAI & Google**: Vision models (GPT-4o, Gemini Flash)
- **Web Speech API**: Browser-native TTS & STT
- **MDN Web Docs**: Dokumentasi WebRTC, Web Audio, dan APIs lainnya

---

## 📞 Support & Kontribusi

Jika menemukan bug atau punya saran:
1. Buat issue di repository
2. Atau kirim pull request dengan perbaikan

---

**Dibuat dengan ❤️ untuk meningkatkan aksesibilitas digital**

*LihatAja - Mata Digital untuk Semua*
