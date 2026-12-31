# Form Service Result (checklistUnit)

Form web statis MODENA Technical Support. `index.html` dibangun dari config JSON dan disajikan GitHub Pages.

## Peta repo
| Path | Isi |
| --- | --- |
| `config/*.json` | Data form: units, checklists, equipment, projects, survey, installation, accessories (aksesori RO per model untuk Instalasi), home. Yang biasa diedit. Instalasi tipe unit `rac` (Residential Air Conditioner, hanya Instalasi) dan `stove_oven` (Kompor / Oven, Maintenance + Instalasi) memakai template yang sama ("template pilihan", daftar `CHOICE_UNITS` di `tools/lib.mjs`) dengan salinan config masing-masing. File `*-stove.json` (`installation-stove`, `models-stove`, `accessories-stove`, `readiness-stove`, `product-stove`, `process-stove`, `mount-stove`, `check-stove`, `test-stove`) boleh diubah sendiri. Daftar kelompok pilihan per tipe unit (key, file, awalan nomor, judul) ada di `CHOICE_UNITS.groups`; Kompor / Oven: "Kesiapan Kabinet & Lokasi" (K, `readiness-stove`), "Pemeriksaan awal & Kelengkapan" (P, `product-stove`), "Pemeriksaan Keselamatan" (S, `process-stove`), "Pemasangan Unit" (M, `mount-stove`), "Pemeriksaan" (C, `check-stove`), "Uji fungsi" (U, `test-stove`), pilihan "OK"/"NG"/"N/A". Mengganti susunan item Kompor / Oven membuat jawaban draft lama salah posisi: naikkan versi `sv` di `data()` pada template. Format file, berlaku untuk keduanya: `installation-rac.json`, `accessories-rac.json`, `models-rac.json`, `readiness-rac.json`, `product-rac.json`, `process-rac.json` dan `test-rac.json` (kelompok "Kesiapan Lokasi" (K1-K8), "Kelengkapan dan Kondisi Produk" (P1-P5), "Proses Instalasi" (I1-I8) dan "Uji fungsi" (U1-U5) di Instalasi template pilihan, tampil berurutan sebelum kelompok instalasi lain: item `{text, desc?, options:[sesuai, ada temuan, "N/A"]}` dengan pilihan jawaban sendiri. Tabel aksesori menempel pada item `product-*.json` yang diawali "Kelengkapan aksesori". `installation-rac.json` berbentuk array kelompok `[{group, items:[teks]}]` (beda dari `installation.json` milik RO yang array teks); TDS opsional: 0 atau 2 item diawali "Nilai TDS"); field `installPrep` (opsional) di `units.json` mengganti daftar Persiapan instalasi unit itu; field `modes` di `units.json` menentukan pekerjaan yang tersedia per tipe unit |
| `src/` | Template aplikasi |
| `tools/build.mjs`, `tools/lib.mjs` | Validasi + build `index.html` |
| `tools/mcp-server.mjs` | MCP server `fsr-config` (lihat bawah) |
| `tools/make-preview.mjs` | Preview dengan Bootstrap inline |
| `tools/verify-equivalence.mjs` | Cek hasil build |
| `knowledge/` | Vault catatan (keputusan, temuan, review, standar UI) |
| `index.html` | HASIL build. Jangan diedit manual |

## Cara kerja
- Ubah `config/`, lalu `npm run build`. Build menolak config yang tidak valid.
- MCP: `npm install` sekali. `.mcp.json` di root mendaftarkan server `fsr-config`, jadi Claude Code langsung menemukannya saat dibuka di folder ini. Panggil tool `overview` dulu.

## Aturan
- Push ke `main` = langsung live di GitHub Pages. Kerja di branch dari `main` terbaru, buka PR ke `main`. Jangan buat branch dari branch PR lain.
- Repo publik: jangan commit data konsumen, nomor HP, password, atau key.
- Model unit Instalasi Kompor / Oven berupa isian bebas (`freeModel: true` di `CHOICE_UNITS`, tools/lib.mjs); tabel aksesori tampil bila teks model cocok dengan `models-stove.json`.
