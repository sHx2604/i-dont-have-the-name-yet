# LocalChatVRM

LocalChatVRM adalah aplikasi web untuk chat dengan karakter 3D (VRM) langsung di browser.  
Proyek ini berbasis [ChatVRM](https://github.com/pixiv/ChatVRM) dan difokuskan untuk demo, eksperimen, serta pengembangan lokal.

## Fungsi Utama

- Menampilkan avatar VRM dan animasi idle di browser.
- Menerima input pengguna via teks atau mikrofon.
- Mengirim chat ke model lokal (LM Studio OpenAI-compatible API).
- Menghasilkan suara karakter (multi-engine TTS).
- Menjalankan lip sync dan ekspresi emosi pada avatar berdasarkan respons AI.

## Fitur

- Chat engine:
  - `LM Studio` (OpenAI-compatible `/chat/completions` streaming).
  - Mendukung `Vision` (gambar), `Tool Calling`, `Web Search Tool`, dan `RAG` berbasis knowledge base teks.
- Transkripsi suara:
  - `Whisper STT` (endpoint OpenAI-compatible `/v1/audio/transcriptions`).
  - Default integrasi: server lokal `faster-whisper` (offline).
- Pilihan bahasa Whisper:
  - `auto`, `id`, `en`, `ja`.
- Voice engine:
  - `SoVITS TTS`
  - `Kokoro TTS`
  - `Koeiromap`
  - `OpenAI Compatible TTS`
  - `ElevenLabs TTS`
  - `ComfyUI TTS`
- VRM viewer:
  - Drag and drop file `.vrm`.
  - Tombol buka VRM dari menu.
  - Fullscreen viewer di tab baru (`/viewer`).
- Penyimpanan local settings:
  - Prompt, model URL, chat history, voice config, dll disimpan di `localStorage`.
- Keamanan API key:
  - Toggle `Remember API keys on this browser`.
  - Tombol `Clear saved API keys now`.
  - Jika toggle off, API key hanya hidup di memori tab saat ini.
- Advanced AI:
  - `RAG Context`: sisipkan knowledge base teks lokal dari Settings.
  - `Vision`: kirim gambar bersama prompt (aktifkan di Settings).
  - `Tool Calling`: model bisa memanggil tool lokal `get_time`, `calculate`, `web_search`.
  - `Web Search`: aktifkan tool web search dan isi custom search endpoint bila perlu.
  - Perintah YouTube langsung:
    - Jika Web Search aktif, prompt seperti `buka youtube`, `putar video ... di youtube`, atau `open youtube` akan membuka tab baru otomatis.
    - Jika tab tidak terbuka, izinkan pop-up untuk domain aplikasi di browser.

## Prasyarat

- Node.js `22.14.0` (lihat `package.json > engines`)
- npm
- LM Studio aktif (untuk chat lokal)
- Python 3.10+ (untuk server `faster-whisper`)
- FFmpeg tersedia di PATH (dibutuhkan decoding audio Whisper)

### Instalasi

```bash
npm install
```

### Jalankan mode development

```bash
npm run dev
```

Lalu buka `http://localhost:5173`.

## Menjalankan STT Offline (faster-whisper)

Server STT lokal ada di folder `stt/` dan menyediakan endpoint:
- `POST /v1/audio/transcriptions`

### Setup server STT

```bash
cd stt
python -m pip install -r requirements.txt
```

Atau dari root project:

```bash
npm run stt:install
```

### Jalankan server STT

```bash
python faster_whisper_server.py
```

Atau dari root project:

```bash
npm run stt:serve
```

Default listen di:
- `http://127.0.0.1:8000/v1`

### Konfigurasi di aplikasi

Di menu Settings:
- `Whisper STT Base URL`: `http://127.0.0.1:8000/v1`
- `Whisper STT Model`: contoh `small`, `medium`, `large-v3`, atau model lain yang didukung `faster-whisper`
- `Whisper Language`: `auto` / `id` / `en` / `ja`

### Build production

```bash
npm run build
```

### Lint

```bash
npm run lint
```

Catatan: pada mesin dengan memori rendah, lint full project bisa berat. Alternatif: lint file spesifik.

## Cara Kerja (End-to-End)

1. Pengguna kirim input (teks/mikrofon).
2. Jika mikrofon aktif, audio direkam di browser lalu dikirim ke endpoint Whisper (`/v1/audio/transcriptions`).
3. Server `faster-whisper` mentranskripsi audio secara lokal (offline) dan mengembalikan teks.
4. Teks pengguna ditambahkan ke `chatLog`.
5. Aplikasi request stream ke LM Studio (`/chat/completions`).
6. Token respons di-buffer, dipecah per kalimat, lalu disanitasi.
7. Tiap kalimat diubah jadi `screenplay` (teks + emosi + voice engine config).
8. Modul `speakCharacter` fetch/generate audio dari engine TTS terkait.
9. Audio diputar pada model:
   - Lip sync dijalankan.
   - Ekspresi wajah di-set sesuai emosi.
10. Respons final disimpan ke `chatLog`.

## Struktur Kode Penting

- Entry dan flow utama:
  - `src/pages/index.tsx`
- Viewer 3D:
  - `src/components/vrmViewer.tsx`
  - `src/features/vrmViewer/viewer.ts`
  - `src/features/vrmViewer/model.ts`
- Chat:
  - `src/features/chat/chat.ts`
  - `src/features/chat/lmStudioChat.ts`
- Transkripsi:
  - `src/features/transcription/transcription.ts`
  - `src/features/transcription/transcriptionByWhisper.ts`
- Server STT lokal:
  - `stt/faster_whisper_server.py`
  - `stt/requirements.txt`
- TTS dan playback:
  - `src/features/messages/speakCharacter.ts`
  - `src/features/messages/messages.ts`
  - `src/features/voices/*`
- VRM animation loader:
  - `src/lib/VRMAnimation/loadVRMAnimation.ts`

## Konfigurasi Default

- LM Studio base URL: `http://localhost:1234/v1`
- LM Studio model fallback: `local-model`
- Whisper STT base URL: `http://127.0.0.1:8000/v1`
- Whisper STT model default: `small`
- Default VRM: `./AvatarSample_B.vrm`
- SoVITS base URL: `http://127.0.0.1:7860`
- ComfyUI base URL: `http://127.0.0.1:8188`

## Catatan Implementasi

- `loadVRMAnimation` sudah di-hardening:
  - Tidak crash jika `.vrma` invalid atau tidak punya data animasi.
  - Mengembalikan `null` + warning log.
- Object URL dari file VRM (`blob:`) dibersihkan otomatis saat model berganti/unmount untuk menghindari memory leak.
- API key persistence bersifat opt-in (lebih aman secara default).
- Tool calling di client melakukan loop sederhana:
  - Request awal mengizinkan tools.
  - Jika model memanggil tool, hasil tool dikirim kembali ke model untuk jawaban final.
- Web search default memakai DuckDuckGo Instant Answer API.
  - Jika browser terkena CORS, isi `Web Search Base URL` dengan proxy/search endpoint milik Anda.

## Troubleshooting Cepat

- Tidak bisa chat:
  - Pastikan LM Studio berjalan.
  - Cek endpoint dan model di Settings.
- Mikrofon tidak jalan:
  - Izinkan permission mic di browser.
  - Pastikan server `faster-whisper` aktif.
  - Pastikan `Whisper STT Base URL` benar.
  - Pastikan FFmpeg tersedia.
- Avatar tidak muncul:
  - Cek file `.vrm` valid.
  - Coba reload dan pilih model lagi.
- Suara tidak keluar:
  - Cek voice engine aktif dan endpoint API engine tersebut.
  - Cek console browser untuk detail error.

## Lisensi dan Kredit

- Basis proyek: [ChatVRM](https://github.com/pixiv/ChatVRM)
- `@pixiv/three-vrm`, Kokoro, dan dependency lain mengikuti lisensi masing-masing.
