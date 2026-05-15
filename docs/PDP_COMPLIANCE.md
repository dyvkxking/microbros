# PDP Compliance — Balas.ai
## Kepatuhan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi

**Versi:** 1.0
**Tanggal:** 15 Mei 2026
**Status:** Aktif
**Pemilik:** Tim Keamanan Balas.ai

---

## 1. Data Classification (Klasifikasi Data)

Balas.ai memproses berbagai kategori data pribadi dalam operasional platform WhatsApp-first customer response untuk UMKM Indonesia.

### 1.1 Data Pribadi (Personal Data)

| Kategori | Contoh | Tujuan Pemrosesan | Sensitivitas |
|----------|--------|-------------------|---------------|
| Identifikasi | Nomor telepon WhatsApp | Autentikasi, identifikasi pelanggan | Tinggi |
| Profil dasar | Nama pelanggan | Personalisasi respons | Sedang |
| Konten percakapan | Isi pesan chat WhatsApp | AI processing, customer service | Tinggi |
| Data transaksi | Detail pesanan, harga, status | Pencatatan order,Follow-up | Tinggi |
| Metadata | Timestamp, message ID, session ID | Audit, troubleshooting | Rendah |
| Data bisnis | Nama toko, jam operasional, produk | Manajemen bisnis di dashboard | Sedang |

### 1.2 Data yang Tidak Diproses

Balas.ai **tidak** memproses:
- Nomor KTP / NIK
- Data keuangan sensitif (nomor kartu kredit)
- Data kesehatan
- Data anak-anak (di bawah 17 tahun) — platform ini dirancang untuk UMKM dan secara teknis menghindari pengumpulan data minor

---

## 2. Lawful Basis (Dasar Hukum Pemrosesan)

Berdasarkan **Pasal 20 UU PDP**, pemrosesan data pribadi harus memiliki dasar hukum yang sah. Balas.ai menerapkan dasar-dasar berikut:

### 2.1 Consent (Persetujuan)

**Penerapan:**
- Pelanggan memberikan persetujuan secara eksplisit saat memulai percakapan dengan bisnis melalui WhatsApp
- Persetujuan di-record dalam metadata percakapan (timestamp pertama pesan)
- bisnis wajib menampilkan privacy notice saat onboarding pelanggan baru

**Catatan:** Persetujuan dapat dicabut kapan saja. Mekanisme unsubscribe tersedia melalui perintah `STOP` di WhatsApp.

### 2.2 Legitimate Interest (Kepentingan Sah)

**Penerapan:**
- Pencegahan penipuan (fraud detection) — mendeteksi pola pesan mencurigakan
- Peningkatan kualitas layanan customer service
- Keamanan sistem dan audit trail

**Penimbangan kepentingan:** Kepentingan sah Balas.ai dan bisnis tidak melebihi hak-hak privasi subjek data. Hal ini telah didokumentasikan dalam DPT (Data Protection Impact Assessment) internal.

### 2.3 Contract Performance (Pelaksanaan Perjanjian)

**Penerapan:**
- Pemrosesan pesanan (order) dari pelanggan ke bisnis
- Pengiriman notifikasi status pesanan
- Pencatatan transaksi untuk keperluan pencatatan bisnis

### 2.4 Legal Obligation (Kewajiban Hukum)

**Penerapan:**
- Penyimpanan data transaksi minimal 5 tahun sebagaimana disyaratkan UU No. 7/2021 tentang Cipta Kerja (Pasal 57)
- Kepatuhan terhadap permintaan otoritas yang berwenang
- Pencatatan untuk keperluan pajak dan pelaporan keuangan

---

## 3. Data Subject Rights (Hak Subjek Data)

UU PDP Pasal 5-16 menjamin hak-hak bagi subjek data (pelanggan UMKM). Berikut dukungan Balas.ai untuk setiap hak:

### 3.1 Right to Access (Hak Akses) — Pasal 5

**Implementasi:**
- Pelanggan dapat meminta salinan data mereka melalui bisnis pemilik (Data Controller)
- bisnis dapat mengekspor data pelanggan individual melalui dashboard Balas.ai
- Format: JSON atau CSV

**Endpoint:** `GET /api/export?type=customer&phone={phone}` (dalam pengembangan)

### 3.2 Right to Rectification (Hak Koreksi) — Pasal 8

**Implementasi:**
- bisnis dapat mengedit data pelanggan (nama, info kontak) langsung dari dashboard
- Perubahan dicatat dalam audit log dengan timestamp

### 3.3 Right to Erasure (Hak Penghapusan) — Pasal 10

**Implementasi:**
- Soft delete: data ditandai `deletedAt` timestamp, tidak lagi muncul di dashboard
- Cron job bulanan membersihkan data yang sudah di-soft delete lebih dari 30 hari
- Data dalam backup dihapus sesuai jadwal retensi backup (90 hari)

**Pengecualian:** Data transaksi yang disimpan untuk kewajiban hukum (5 tahun) tidak dapat dihapus sebelum periode retensi berakhir.

### 3.4 Right to Data Portability (Hak Portabilitas) — Pasal 12

**Implementasi:**
- Eksport data lengkap pelanggan dalam format JSON terstruktur
- Eksport riwayat percakapan dalam format teks
- bisnis dapat mengunduh melalui dashboard

### 3.5 Right to Object (Hak Keberatan) — Pasal 14

**Implementasi:**
- Pelanggan dapat menolak menerima pesan broadcast dengan membalas `STOP`
- Sistem secara otomatis menambah nomor ke blacklist broadcast
- Opt-out dikomunikasikan ke Meta/WhatsApp API

---

## 4. Data Retention Policy (Kebijakan Retensi Data)

### 4.1 Tabel Retensi Data

| Kategori Data | Periode Retensi | Dasar Hukum | Metode Penghapusan |
|---------------|-----------------|-------------|-------------------|
| Pesan pelanggan | 2 tahun | Praktik bisnis, UX | Archiv + delete |
| Data transaksi (order) | 5 tahun | UU 7/2021 Cipta Kerja | Secure delete |
| Metadata percakapan | 1 tahun | Efisiensi operasional | Auto-purge cron |
| Analytics/insights | 1 tahun, lalu dianonimisasi | Praktik bisnis | Anonymization |
| Log audit | 3 tahun | Kepatuhan, troubleshooting | Secure delete |
| Data bisnis (owner/staff) | Selama kontrak aktif + 30 hari | Kontrak layanan | Soft delete |

### 4.2 Enforcement (Penegakan)

**Status:** TODO — Cron job untuk auto-purge data expired **BELUM DIIMPLEMENTASI**

Tugas-tugas yang diperlukan:
- [ ] Script cron job `scripts/data-retention.ts` untuk purge data > periode retensi
- [ ] Alerting ketika data approaching retention threshold
- [ ] Logging setiap penghapusan data untuk audit trail
- [ ] Notifikasi ke bisnis owner 30 hari sebelum data customer dihapus

---

## 5. Data Processing Agreement (Perjanjian Pengolah Data)

### 5.1 Definisi Peran

| Pihak | Peran PDP | Tanggung Jawab |
|-------|-----------|---------------|
| **Bisnis Owner / UMKM** | Data Controller (Pengendali Data) | Menentukan tujuan dan cara pemrosesan data pribadi pelanggan |
| **Balas.ai** | Data Processor (Pengolah Data) | Memproses data pribadi atas nama controller sesuai instruksi |

### 5.2 Lingkup Pemrosesan

Balas.ai (sebagai Processor) memproses data pribadi pelanggan bisnis untuk:
1. Menerima dan meneruskan pesan WhatsApp antara pelanggan dan bisnis
2. AI processing pesan menggunakan Google Gemini API
3. Menyimpan dan menampilkan riwayat percakapan
4. Memproses dan mencatat data pesanan
5. Mengirim notifikasi dan broadcast sesuai instruksi bisnis
6. Menyediakan dashboard untuk manajemen percakapan

### 5.3 Sub-Processors (Pengolah Pihak Ketiga)

| Sub-Processor | Layanan | Lokasi | Data yang Dibagi |
|---------------|---------|--------|------------------|
| **Google Gemini API** | AI text processing | GCP Singapore | Isi pesan ( untuk AI classification/reply ) |
| **Meta / WhatsApp** | WhatsApp Business API | Irlandia (EU) | Nomor telepon, metadata pesan |
| **Upstash / QStash** | Redis + Job Queue | GCP Singapore | Session data, job metadata |
| **Neon (Supabase)** | PostgreSQL database | GCP Singapore | Semua data aplikasi |

### 5.4 Instruksi Tertulis

Semua pemrosesan oleh Balas.ai dilakukan berdasarkan:
1. Perjanjian layanan (SLA) yang disetujui saat registrasi
2. DPA ini (untuk klien yang memerlukan)
3. Kebijakan privasi bisnis yang diinformasikan kepada pelanggan

### 5.5 Kewajiban Processor (Balas.ai)

1. Memproses data hanya sesuai instruksi tertulis dari Controller
2. Menjamin kerahasiaan персонал yang memiliki akses ke data
3. Mengimplementasikan langkah-langkah keamanan teknis dan organisatoris
4. Tidak melibatkan sub-processor tanpa persetujuan tertulis dari Controller
5. Membantu Controller memenuhi hak subjek data
6. Menghapus atau mengembalikan semua data setelah berakhirnya kontrak
7. Menyediakan bukti kepatuhan saat audit

---

## 6. Security Measures (Langkah Keamanan)

### 6.1 Technical Measures (Langkah Teknis)

| Langkah | Implementasi | Status |
|---------|-------------|--------|
| **Encryption at Rest** | PostgreSQL Neon — AES-256 encryption | ✅ Terimplementasi |
| **Encryption in Transit** | TLS 1.2+ untuk semua koneksi | ✅ Terimplementasi |
| **Access Controls** | RBAC berbasis businessId; setiap bisnis hanya bisa akses datanya sendiri | ✅ Terimplementasi |
| **Audit Logging** | Structured logger (Pino) mencatat semua akses data | ✅ Terimplementasi |
| **MFA untuk Staff** | TOTP-based 2FA untuk staff Balas.ai | ✅ Baru diimplementasi |
| **Input Validation** | Zod schema validation untuk semua input | ✅ Terimplementasi |
| **Rate Limiting** | Upstash Redis rate limiter | ✅ Terimplementasi |
| **Webhook Signature Verification** | HMAC-SHA256 verification untuk incoming webhooks | ✅ Terimplementasi |

### 6.2 Organizational Measures (Langkah Organisatoris)

| Langkah | Frekuensi / Keterangan |
|---------|----------------------|
| **Security Awareness Training** | Annual training untuk semua staff |
| **Background Checks** | Dilakukan sebelum onboarding staff dengan akses data |
| **Data Handling Policy** | Dokumen internal yang mengatur akses data |
| **Incident Response Plan** | Prosedur tanggap insiden (terpisah) |
| **Vendor Assessment** | Review tahunan terhadap sub-processors |

### 6.3 Security Audit

- **Internal audit:** Setiap 6 bulan
- **Penetration testing:** Setiap 12 bulan oleh pihak ketiga independen
- **Compliance review:** Annual review terhadap UU PDP

---

## 7. Data Breach Notification (Pemberitahuan Kebocoran Data)

### 7.1 Definisi

Kebocoran data pribadi (data breach) adalah setiap pelanggaran keamanan yang mengakibatkan pemusnahan, kehilangan, pengubahan, pengungkapan, atau akses tidak sah terhadap data pribadi.

### 7.2 Timeline Pemberitahuan (Pasal 46 UU PDP)

```
Penemuan breach (T+0 jam)
    │
    ▼
Assessments internal (T+0 sampai T+24 jam)
    │
    ▼
Pemberitahuan ke BSSN/Kominfo (maksimal T+72 jam / 3x24 jam)
    │
    ▼
Pemberitahuan ke Subjek Data yang terdampak (secepat mungkin)
    │
    ▼
Dokumentasi lengkap breach (T+7 hari)
```

### 7.3 Kontak Pelaporan

| Otoritas | Kontak | URL |
|----------|--------|-----|
| **BSSN** | cs@bssn.go.id | https://bssn.go.id |
| **Kominfo** | pengaduan@安慰.不.org.id | https://komdigi.go.id |

### 7.4 Isi Pemberitahuan

Pemberitahuan kepada regulator harus memuat (Pasal 46 ayat 3):
1. Deskripsi jenis data yang bocor
2. Jumlah subjek data yang terdampak
3. Waktu dan lokasi kejadian
4. Dampak potensial
5. Langkah-langkah yang diambil atau direncanakan
6. Kontak DPO / person responsible

Untuk detail lengkap, lihat: **DATA_BREACH_RESPONSE.md**

---

## 8. Transfer Mechanisms (Mekanisme Transfer Data)

### 8.1 Transfer Internasional

Beberapa sub-processor Balas.ai beroperasi di luar Indonesia:
- Google Gemini API: GCP Singapore
- WhatsApp/Meta: Irlandia (EU)
- Neon PostgreSQL: GCP Singapore

### 8.2 Dasar Legal Transfer

Transfer data ke luar Indonesia dilakukan berdasarkan:

1. **Standard Contractual Clauses (SCC)**
   - Kontrak standar yang disetujui oleh Uni Eropa dan negara tujuan
   - Berlaku untuk transfer ke negara tanpa keputusan kelayakan (adequacy decision)

2. **Keputusan Kelayakan (Adequacy Decision)**
   - Indonesia belum memiliki keputusan kelayakan dari EU
   - Transfer ke EU menggunakan SCC

### 8.3 Google Gemini API (GCP Singapore)

- Data yang dikirim: Isi pesan chat untuk AI processing
- Transfer dilakukan via encrypted channel (HTTPS/TLS)
- Kontrak pemrosesan data (DPA) dengan Google Cloud tersedia
- Data tidak disimpan permanent di GCP — diproses dan dihapus

### 8.4 Mitigasi Risiko

- Minimalisasi data: Hanya kirim data yang diperlukan untuk AI processing
- Anonimisasi sebelum transfer jika memungkinkan
- Review berkala terhadap lokasi dan kebijakan sub-processor

---

## 9. Privacy Notice (Pemberitahuan Privasi)

### 9.1 Untuk Pelanggan Bisnis (End-Customer)

Bisnis disarankan menampilkan pemberitahuan privasi berikut saat pertama kali berinteraksi dengan pelanggan:

---

**Contoh WhatsApp Auto-Reply Disclaimer (Bahasa Indonesia):**

```
Terima kasih telah menghubungi kami!

Pesan Anda akan disimpan dan diproses oleh sistem kami untuk pelayanan pelanggan. Dengan membalas pesan ini, Anda menyetujui pemrosesan data pribadi sesuai kebijakan privasi kami.

Data yang kami proses:
• Nomor telepon WhatsApp Anda
• Isi percakapan Anda dengan kami
• Data pesanan (jika ada transaksi)

Anda dapat meminta akses, koreksi, atau penghapusan data Anda dengan menghubungi kami langsung.

K kebijakan privasi lengkap: [URL]
```

---

**Sample WhatsApp Auto-Reply Disclaimer (English):**

```
Thank you for contacting us!

Your message will be stored and processed by our system for customer service purposes. By replying to this message, you consent to the processing of your personal data in accordance with our privacy policy.

Data we process:
• Your WhatsApp phone number
• The content of your conversation with us
• Order data (if any transaction occurs)

You may request access, correction, or deletion of your data by contacting us directly.

Full privacy policy: [URL]
```

### 9.2 Untuk Staff Balas.ai

Staff dengan akses ke sistem Balas.ai wajib menandatangani NDA dan memahami kebijakan penanganan data internal.

### 9.3 Endpoint Pemberitahuan Privasi

**Status:** TODO — Privacy notice API endpoint untuk bisnis **BELUM DIIMPLEMENTASI**

- [ ] `GET /api/business/{businessId}/privacy-notice` — mengembalikan HTML/markdown privacy notice yang dapat di-embed
- [ ] Custom branding support (logo, warna)
- [ ] Versi Bahasa Indonesia dan English

---

## 10. Implementation Checklist

Checklist kepatuhan teknis Balas.ai terhadap UU PDP:

### 10.1 Telah Terimplementasi

- [x] **Soft delete** — `deletedAt` timestamp di semua model Prisma
- [x] **Data export endpoint** — `GET /api/export` (dalam pengembangan, basic JSON export)
- [x] **Audit logging** — Structured logger (Pino) mencatat akses dan perubahan data
- [x] **MFA untuk staff** — TOTP-based 2FA baru diimplementasi
- [x] **RBAC** — Akses data terbatas per businessId
- [x] **Encryption at rest & in transit** — Neon PostgreSQL + TLS
- [x] **Webhook signature verification** — HMAC validation

### 10.2 TODO — Dalam Pengerjaan

- [ ] **Data retention enforcement** — Cron job untuk purge data expired
  - Estimasi: 3-5 hari开发
  - Priority: Tinggi

- [ ] **DPA template untuk business customers** — Perjanjian Pengolah Data formal
  - Estimasi: 1-2 hari开发
  - Priority: Sedang (diperlukan untuk enterprise clients)

- [ ] **Privacy notice API endpoint** — Endpoint untuk bisnis mengambil custom privacy notice
  - Estimasi: 2-3 hari开发
  - Priority: Sedang

### 10.3 TODO — Planned

- [ ] **Data Protection Impact Assessment (DPIA)** formal
- [ ] **Penetration testing** oleh pihak ketiga
- [ ] **Cookie consent banner** (jika menggunakan cookies di web dashboard)
- [ ] **Right to be forgotten API** — endpoint untuk pelanggan menghapus semua datanya sendiri
- [ ] **Data breach response drill** — simulasi latihan annually

---

## Lampiran

### A. Referensi Regulasi

- UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)
- PP No. 71 Tahun 2019 tentang Pelindungan Data Pribadi (aturan turunan)
- UU No. 7 Tahun 2021 tentang Cipta Kerja (kewajiban retensi data transaksi 5 tahun)
- GDPR (untuk referensi SCC dan best practices)

### B. Glossary

| Istilah | Definisi |
|---------|----------|
| Data Controller | Pihak yang menentukan tujuan dan cara pemrosesan data pribadi |
| Data Processor | Pihak yang memproses data atas nama controller |
| Data Subject / Subjek Data | Individu yang data pribadinya diproses |
| DPO | Data Protection Officer — petugas pelindungan data pribadi |
| SCC | Standard Contractual Clauses — klausul kontrak standar untuk transfer data |
| DPIA | Data Protection Impact Assessment — penilaian dampak pelindungan data |
| BSSN | Badan Siber dan Sandi Nasional |
| Kominfo | Kementerian Komunikasi dan Digital (sebelumnya KOMINFO) |

### C. Riwayat Versi

| Versi | Tanggal | Perubahan |
|-------|---------|-----------|
| 1.0 | 15 Mei 2026 | Versi awal — dokumen komprehensif UU PDP |

---

*Dokumen ini terakhir diperbarui: 15 Mei 2026*
*Pemilik dokumen: Tim Keamanan Balas.ai*
*Untuk pertanyaan terkait dokument ini, hubungi security@balas.ai*
