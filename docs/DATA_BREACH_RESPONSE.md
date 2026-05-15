# Data Breach Response Procedure — Balas.ai
## Prosedur Tanggap Kebocoran Data Pribadi

**Versi:** 1.0
**Tanggal:** 15 Mei 2026
**Status:** Aktif
**Pemicu:** Terjadi atau dicurigai terjadi kebocoran data pribadi dalam sistem Balas.ai

---

## 1. Overview

Dokumen ini menjelaskan prosedur tanggap darurat (incident response) ketika terjadi atau dicurigai terjadi kebocoran data pribadi (data breach) dalam platform Balas.ai.

### 1.1 Definisi Data Breach

Data breach adalah setiap kejadian keamanan yang mengakibatkan:
- Pemusnahan data pribadi secara tidak sah
- Kehilangan data pribadi
- Pengubahan data pribadi tanpa otorisasi
- Pengungkapan / akses tidak sah terhadap data pribadi
- Penyalahgunaan data pribadi

### 1.2 Applicable Regulations

- **UU PDP Pasal 46** — Wajib notify regulator dalam 3x24 jam
- **GDPR Article 33/34** — Jika melibatkan data warga EU
- **ISO 27001** — Standar keamanan informasi

### 1.3 Responsibility Matrix

| Peran | Responsibilities |
|-------|-----------------|
| **Security Lead** | Tanggap awal, containment, investigation |
| **CTO / VP Engineering** | Keputusan escalation, komunikasi eksternal |
| **DPO (if appointed)** | Kepatuhan regulator, dokumentasi |
| **CEO / Founder** | Approval untuk komunikasi publik |
| **Legal Counsel** | Review notifikasi hukum |

---

## 2. Response Timeline

### 2.1 Timeline Wajib (UU PDP Pasal 46)

```
T+0 jam      → Penemuan atau kecurigaan breach
T+0-24 jam   → Assessment dan containment
T+0-72 jam   → WAJIB: Pemberitahuan ke BSSN/Kominfo
T+secepatnya → Pemberitahuan ke Subjek Data yang terdampak
T+7 hari     → Laporan lengkap ke regulator
```

### 2.2 Fase Response

```
Discovery (T+0)
    │
    ▼
Initial Assessment (T+0 - T+4 jam)
    │
    ▼
Containment (T+0 - T+24 jam)
    │
    ├── Notify Regulator (maksimal T+72 jam)
    │
    ▼
Investigation (T+24 - T+72 jam)
    │
    ▼
Notification to Data Subjects (T+24 - T+72 jam)
    │
    ▼
Remediation (T+72 jam - T+30 hari)
    │
    ▼
Post-Incident Review (T+30 hari)
```

---

## 3. Step-by-Step Response Procedure

### Phase 1: Discovery and Initial Assessment (T+0 - T+4 jam)

#### Step 1.1: Verify the Breach

Sebelum mengambil tindakan, konfirmasi bahwa breach benar-benar terjadi:

```
Checklist:
□ Apakah ada alert dari monitoring system?
□ Apakah ada laporan dari staff atau user?
□ Apakah ada anomali di logs?
□ Apakah ada indikasi unauthorized access?
□ Apakah ada data yang muncul di dark web / forum?
```

**Who does this:** Security Lead + on-call engineer

**Actions:**
1. Buka incident ticket di tracking system
2. Assign incident severity (Critical / High / Medium)
3. Notifikasi Security Lead via Slack/PagerDuty
4. Mulai dokumentasi incident (timeline, symptoms, scope)

#### Step 1.2: Initial Scope Assessment

Tentukan sejauh mana breach:

```
Questions to answer:
□ What type of data is affected?
□ How many data subjects are impacted?
□ Which business(es) are affected?
□ Is the breach ongoing or contained?
□ What is the likely cause?
```

**Who does this:** Security Lead + CTO

**Actions:**
1. Query database untuk menentukan scope
2. Review access logs untuk menentukan timeline
3. Identifikasi apakah breach sudah berhenti
4. Tentukan severity dan impact assessment

#### Step 1.3: Severity Classification

| Severity | Kriteria | Response Time |
|----------|----------|--------------|
| **Critical** | Mass data exposure, financial data, health data, >1000 subjects | Immediate (1 jam) |
| **High** | Significant personal data, 100-1000 subjects, ongoing | 4 jam |
| **Medium** | Limited personal data, <100 subjects, contained | 24 jam |
| **Low** | Metadata only, no personal data, isolated | 72 jam |

---

### Phase 2: Containment (T+0 - T+24 jam)

#### Step 2.1: Immediate Containment

**If breach is ONGOING:**

```
Immediate actions (first 30 minutes):
□ Revoke compromised credentials / API keys
□ Disable affected user accounts
□ Block unauthorized IP addresses
□ Isolate affected database / service
□ Enable enhanced monitoring on affected systems
```

**Who does this:** On-call engineer (with Security Lead authorization)

**Important:** Document every action taken during containment for later review.

#### Step 2.2: Preserve Evidence

**CRITICAL — Do NOT delete logs or modify systems unnecessarily:**

```
Evidence to preserve:
□ All access logs for affected systems (before and during breach)
□ Database snapshots / backups as of breach time
□ Network flow logs / API call logs
□ Screenshot of any suspicious activity
□ Any relevant application logs
□ Full timeline of events
```

**Who does this:** Security Lead + senior engineer

**Tools:**
- AWS/GCP console exports
- Database query snapshots
- Log aggregation (Datadog, Grafana, Pino logger)

#### Step 2.3: Assess Root Cause

```
Common root causes to investigate:
□ Phishing / credential theft
□ Insider threat
□ Vulnerability exploitation
□ API misconfiguration
□ Third-party vendor compromise
□ Physical security breach
```

---

### Phase 3: Regulatory Notification (T+0 - T+72 jam)

#### Step 3.1: Determine Notification Requirements

**Wajib notify jika:**
- Breach melibatkan data pribadi (nomor telepon, nama, chat content, order data)
- Jumlah subjek data yang terdampak bisa ditentukan atau tidak

**Regulator yang perlu di-notify:**

| Regulator | Alamat | Kapan |
|-----------|--------|-------|
| **BSSN** | cs@bssn.go.id | Selalu (cybersecurity incident) |
| **Kominfo / Komdigi** | pengaduan@kominfo.go.id | Jika melibatkan data pribadi |

#### Step 3.2: Prepare Regulator Notification

**Format Pemberitahuan (berdasarkan Pasal 46 ayat 3 UU PDP):**

```
SUBJEK: Pemberitahuan Kebocoran Data Pribadi — Balas.ai

1. Deskripsi Insiden
   Tanggal penemuan: [DATE]
   Tanggal估计 terjadi: [DATE]
   Deskripsi singkat: [BRIEF DESCRIPTION]

2. Jenis Data yang Terkena
   □ Data identifikasi (nomor telepon)
   □ Data profil (nama)
   □ Konten komunikasi (isi pesan)
   □ Data transaksi (order)
   □ Metadata
   □ Lainnya: [SPECIFY]

3. Jumlah Subjek Data yang Terdampak
   Jumlah估计: [NUMBER]
   Kategori: □ Pelanggan bisnis / □ Staff / □ Lainnya

4. Dampak Potensial
   [DESCRIPTION OF POTENTIAL HARM]

5. Langkah yang Sudah Diambil
   □ Containment dilakukan
   □ Evidence preserved
   □ Investigation ongoing
   □ Affected parties akan dinotifikasi

6. Kontak Respons
   Nama: [DPO/SECURITY LEAD NAME]
   Email: [EMAIL]
   Telepon: [PHONE]

7. Lampiran
   □ Timeline incident
   □ Evidence documentation
```

#### Step 3.3: Send Notification

**BSSN:** cs@bssn.go.id
**Kominfo:** pengaduan@kominfo.go.id

**CC:** CEO, CTO, Legal Counsel

---

### Phase 4: Data Subject Notification (T+24 - T+72 jam)

#### Step 4.1: Determine Notification Scope

Notifikasi ke subjek data (pelanggan) WAJIB dilakukan jika breach kemungkinan mengakibatkan dampak negatif kepada mereka.

**Factors to consider:**
- Apakah data yang bocor bisa digunakan untuk identity theft?
- Apakah data mencakup informasi sensitif (health, financial)?
- Apakah data sudah dienkripsi atau obfuscated?
- Apakah breach melibatkan credentials yang bisa misused?

#### Step 4.2: Notification Template (Indonesian)

```
SUBJEK: Pemberitahuan tentang Insiden Keamanan Data — [NAMA BISNIS]

Yth. Bapak/Ibu [Nama Pelanggan] / Pelanggan [NAMA BISNIS],

Dengan ini kami informasikan bahwa telah terjadi insiden keamanan data
yang melibatkan data pribadi Anda.

INSIDEN:
• Tanggal penemuan: [DATE]
• Jenis data yang terdampak: [DATA TYPES]
• Dampak potensial: [POTENTIAL HARM]

LANGKAH YANG KAMI AMBIL:
• Breach telah diisolasi dan containment dilakukan
• Kami sedang melakukan investigasi menyeluruh
• Kami telah melaporkan insiden ini ke otoritas terkait

LANGKAH YANG DAPAT ANDA AMBIL:
• Jika Anda menerima pesan mencurigakan, jangan klik link yang tidak dikenal
• Jika Anda menggunakan password yang sama di tempat lain, segera ubah
• Waspadai upaya phishing yang mengaku dari [NAMA BISNIS]

KONTAK UNTUK PERTANYAAN:
Email: [SUPPORT EMAIL]
Telepon: [SUPPORT PHONE]

Kami bertanggung jawab atas pelindungan data pribadi Anda dan sedang
bekerja keras untuk memastikan insiden ini tidak terulang.

Hormat kami,
[NAMA PERUSAHAAN]
[NAMA BISNIS]

---
Dikirimkan sesuai dengan amanat UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi
```

#### Step 4.3: Notification Methods

| Metode | Kapan Digunakan |
|--------|-----------------|
| **WhatsApp Broadcast** | Untuk breach masif (>100 subjects) — gunakan channel yang sama seperti komunikasi bisnis |
| **Email** | Jika email tersedia di database |
| **Dashboard Notification** | Notifikasi di dalam dashboard bisnis |
| **Website Banner** | Untuk breach yang affect umum |

---

### Phase 5: Remediation (T+72 jam - T+30 hari)

#### Step 5.1: Technical Remediation

```
Remediation tasks:
□ Patch vulnerability that led to breach
□ Rotate all potentially compromised credentials
□ Review and tighten access controls
□ Implement additional monitoring / alerting
□ Update encryption keys if necessary
□ Review and update API security
□ Review third-party access / integrations
```

**Who does this:** Engineering team (led by Security Lead)

**Tracking:** Every remediation task should be tracked in issue tracker.

#### Step 5.2: Process Remediation

```
Process improvements:
□ Update security policies if breach exploited policy gap
□ Enhance onboarding/offboarding procedures
□ Update vendor assessment process
□ Enhance monitoring and detection capabilities
□ Update incident response plan if gaps found
```

#### Step 5.3: Validation

```
Before closing incident:
□ All remediation tasks completed
□ No ongoing suspicious activity for 14 days
□ Third-party security review completed (if needed)
□ Regulator notified of remediation completion
□ Data subjects notified of resolution
```

---

### Phase 6: Post-Incident Review (T+30 hari)

#### Step 6.1: Incident Report

Prepare comprehensive incident report including:

```
Incident Report Template:
1. Executive Summary
2. Timeline of Events
3. Root Cause Analysis
4. Impact Assessment
   - Number of affected data subjects
   - Types of data exposed
   - Potential harm
5. Response Actions Taken
   - Containment
   - Investigation
   - Notification
6. Remediation Actions
7. Lessons Learned
8. Recommendations for Prevention
```

#### Step 6.2: Lessons Learned Session

Conduct a blameless post-mortem within 30 days:

```
Attendees:
□ All responders
□ CTO / VP Engineering
□ CEO (for critical incidents)
□ Legal Counsel

Agenda:
1. What happened? (timeline)
2. What was the impact?
3. How did we respond?
4. What went well?
5. What could be improved?
6. Action items
```

#### Step 6.3: Update Documentation

```
Update as a result of incident:
□ Incident Response Plan
□ Security Runbook
□ Security Training materials
□ Vendor assessment criteria
□ Monitoring/alerting rules
```

---

## 4. Contact Information

### 4.1 Internal Contacts

| Role | Name | Phone | Email |
|------|------|-------|-------|
| Security Lead | [TBD] | [TBD] | security@balas.ai |
| CTO | [TBD] | [TBD] | cto@balas.ai |
| CEO | [TBD] | [TBD] | ceo@balas.ai |
| Legal Counsel | [TBD] | [TBD] | legal@balas.ai |

### 4.2 External Contacts

| Organization | Purpose | Contact |
|--------------|---------|---------|
| **BSSN** | Cybersecurity regulator | cs@bssn.go.id / 119 ext. 9 |
| **Kominfo/Komdigi** | Data protection regulator | pengaduan@kominfo.go.id |
| **Kepolisian (Cyber Crime)** | If criminal activity suspected | 112 (emergency) / 119 ext. 8 |
| **Google Cloud** | If breach involves GCP | https://support.google.com/cloud |
| **Meta/WhatsApp** | If breach involves WhatsApp API | https://business.facebook.com |

### 4.3 Legal Counsel (External)

| Law Firm | Contact | For |
|----------|---------|-----|
| [TBD] | [TBD] | UU PDP compliance, breach notification |

---

## 5. Templates and Forms

### 5.1 Initial Incident Report (First 4 Hours)

```
BALAS.AI — INITIAL INCIDENT REPORT
=====================================

Incident ID: [INC-XXXXX]
Date/Time Discovered: [DATE TIME]
Date/Time Reported: [DATE TIME]
Reported By: [NAME]

SEVERITY: [ ] Critical  [ ] High  [ ] Medium  [ ] Low

BREACH TYPE:
[ ] Unauthorized Access
[ ] Data Leak / Exposure
[ ] Data Loss / Deletion
[ ] Ransomware / Malware
[ ] Phishing / Social Engineering
[ ] Insider Threat
[ ] Third-Party Vendor Breach
[ ] Physical Security Breach
[ ] Other: _______________

DATA TYPES AFFECTED:
[ ] Phone Number
[ ] Name / Contact Info
[ ] Chat Content / Messages
[ ] Order / Transaction Data
[ ] Business Data
[ ] Credentials / Passwords
[ ] API Keys
[ ] Other: _______________

ESTIMATED SCOPE:
Number of Data Subjects: [NUMBER]
Number of Records: [NUMBER]
Number of Businesses: [NUMBER]

CURRENT STATUS:
[ ] Breach contained
[ ] Breach ongoing
[ ] Unknown

IMMEDIATE ACTIONS TAKEN:
1. _______________
2. _______________
3. _______________

ASSESSED ROOT CAUSE (preliminary):
[IF KNOWN]

NEXT STEPS:
□ Continue investigation
□ Enhanced monitoring
□ Prepare regulatory notification
□ Prepare data subject notification
□ Schedule incident call

Reported by: _________________  Date/Time: _________________
Reviewed by (Security Lead): _________________  Date/Time: _________________
```

### 5.2 Data Subject Notification Email Template

```
SUBJEK: Pemberitahuan Penting tentang Keamanan Data Anda

Yth. Bapak/Ibu,

Kami menyampaikan pemberitahuan penting mengenai keamanan data pribadi Anda.

APA YANG TERJADI?
Pada tanggal [DATE], kami mendeteksi adanya insiden keamanan yang
melibatkan data pribadi pelanggan kami, termasuk data Anda.

DATA APA YANG TERKENA?
• [DATA TYPE 1]
• [DATA TYPE 2]
• [DATA TYPE 3]

APA YANG KAMI LAKUKAN?
• Kami telah segera mengisolasi sistem yang terdampak
• Kami telah melapor ke otoritas terkait (BSSN dan Kominfo)
• Kami sedang melakukan investigasi menyeluruh dengan bantuan ahli keamanan

APA YANG PERLU ANDA LAKUKAN?
1. Waspadai pesan mencurigakan yang mengaku dari kami
2. Jangan bagikan kode OTP atau password kepada siapa pun
3. Jika Anda menggunakan password yang sama di layanan lain, harap ubah

APLIKASI ATAU FITUR APA SAJA YANG TERKENA?
[DESCRIPTION OF AFFECTED SERVICES]

KONTAK UNTUK PERTANYAAN
Tim Keamanan Balas.ai
Email: security@balas.ai
Telepon: [PHONE]

Kami sangat抱歉 atas ketidaknyamanan ini. Keamanan data Anda adalah
prioritas utama kami, dan kami terus bekerja untuk meningkatkan sistem
keamanan kami.

Hormat kami,

Tim Keamanan [NAMA BISNIS] / Balas.ai

---
Dikirimkan sesuai dengan amanat UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.
Tanggal通知: [DATE]
```

---

## 6. Quick Reference Card

### Emergency Contacts

```
═══════════════════════════════════════════════════════
DATA BREACH EMERGENCY — QUICK REFERENCE
═══════════════════════════════════════════════════════

IMMEDIATE (First 30 minutes):
1. Telp Security Lead: [PHONE]
2. Dokumentasikan apa yang Anda tahu
3. JANGAN hapus atau ubah sistem evidence
4. Jika breach ongoing → isolate affected systems

WITHIN 4 HOURS:
□ Incident ticket created
□ Security Lead notified
□ Initial scope assessment done
□ Severity assigned

WITHIN 72 HOURS (MANDATORY):
□ Notify BSSN: cs@bssn.go.id
□ Notify Kominfo: pengaduan@kominfo.go.id
□ Notify affected data subjects
□ Document everything

DOCUMENTATION REQUIRED:
□ Timeline of events
□ Actions taken
□ Evidence preserved
□ Notifications sent
□ Remediation plan

═══════════════════════════════════════════════════════
```

---

## 7. Definitions

| Term | Definition |
|------|------------|
| Breach | Security incident resulting in destruction, loss, alteration, unauthorized disclosure of, or access to personal data |
| Containment | Actions taken to stop the breach from spreading or continuing |
| Data Subject | Individual whose personal data is affected by the breach |
| DPO | Data Protection Officer — person responsible for data protection compliance |
| Incident | Any unplanned event that threatens the security of data or systems |
| PII | Personally Identifiable Information — any data that can identify an individual |
| RTO | Recovery Time Objective — how long it should take to recover from a breach |
| Scope | The extent of the breach — which data, systems, and users are affected |

---

## 8. Review and Maintenance

| Activity | Frequency | Owner |
|----------|-----------|-------|
| Review and update this document | Annual or after major incident | Security Lead |
| Conduct breach response drill | Annual | Security Lead |
| Update contact information | Quarterly | HR / Security |
| Review and update templates | Annual | Legal + Security |

---

*Dokumen ini terakhir diperbarui: 15 Mei 2026*
*Pemilik dokumen: Tim Keamanan Balas.ai*
*Untuk pertanyaan terkait dokumen ini, hubungi security@balas.ai*
