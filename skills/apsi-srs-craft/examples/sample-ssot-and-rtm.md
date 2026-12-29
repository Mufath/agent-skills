# Contoh SSOT Registry & RTM (Illustrative Sample: Peminjaman Ruang Kampus)

> Contoh keluaran ilustratif dari template `apsi-srs-craft` (`assets/index-ssot-template.qmd` & `references/ssot-and-traceability.md`). Status **`[AS-BUILT]`** menandakan fitur sudah ada di kode, sedangkan **`[PLANNED PATCH]`** menandakan rencana perbaikan yang belum diimplementasikan.

## Daftar Peran dan Aktor Eksternal

| ID SSOT | Nama Peran / Aktor | Basis Implementasi Aktual |
| :--- | :--- | :--- |
| `ROL-01` | Mahasiswa | Pengguna terautentikasi SSO yang mengajukan jadwal pinjam ruang. |
| `ROL-02` | Admin Sarpras | Operator yang menyetujui atau menolak pengajuan ruangan. |
| `EXT-01` | SSO Kampus (OIDC) | Penyedia identitas login dan validasi status mahasiswa aktif. |

## Peta Modul, Fitur, Use Case, dan Proses DFD

| ID Modul | Nama Modul | ID Fitur | ID Use Case | ID Proses DFD |
| :--- | :--- | :--- | :--- | :--- |
| `MOD-01` | Autentikasi SSO | `FR-01` | `UC-01` | `P-1.0` |
| `MOD-02` | Pengajuan Pinjam Ruang | `FR-02`, `FR-03` | `UC-02`, `UC-03` | `P-2.0` |
| `MOD-03` | Persetujuan & Audit Admin | `FR-04` | `UC-04` | `P-3.0` |

## Matriks Traceability (RTM) & Temuan Audit

| ID Fitur | Status | Use Case | Endpoint / Lokasi | ID Audit | Kasus Uji |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `FR-01` | `[AS-BUILT]` | `UC-01` | `GET /api/auth/callback` | `-` | `TC-FR-01` |
| `FR-02` | `[AS-BUILT]` | `UC-02` | `POST /api/bookings` | `AUD-01` | `TC-FR-02` |
| `FR-03` | `[PLANNED PATCH]` | `UC-03` | `POST /api/bookings` | `AUD-01` | `TC-AUD-01` |
| `FR-04` | `[AS-BUILT]` | `UC-04` | `PATCH /api/admin/bookings/:id` | `-` | `TC-FR-04` |

### Registri Audit (`AUD-01`)
- **Tingkat Risiko:** Kritis
- **Temuan:** Dua mahasiswa dapat mengirim jadwal bentrok secara bersamaan (race condition tanpa constraint overlap di basis data).
- **Solusi Terencana (`[PLANNED PATCH]`):** Tambahkan *exclusion constraint* / transaksi serializable pada `(room_id, slot_date, slot_time)` serta uji konkurensi `TC-AUD-01`.
