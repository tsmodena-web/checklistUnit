# Form Service Result (checklistUnit)

Form web statis MODENA Technical Support. `index.html` dibangun dari config JSON dan disajikan GitHub Pages.

## Peta repo
| Path | Isi |
| --- | --- |
| `config/*.json` | Data form: units, checklists, equipment, projects, survey, installation, accessories (aksesori RO per model untuk Instalasi), home. Yang biasa diedit. Tipe unit `rac` (Residential Air Conditioner, hanya Instalasi) memakai salinan terpisah: `installation-rac.json`, `accessories-rac.json`, `models-rac.json`, `readiness-rac.json` dan `product-rac.json` (kelompok "Kesiapan Lokasi" (K1-K8) dan "Kelengkapan dan Kondisi Produk" (P1-P5) di Instalasi rac, tampil sebelum kelompok instalasi lain: item `{text, desc?, options:[sesuai, ada temuan, "N/A"]}` dengan pilihan jawaban sendiri; terpisah dari `installation-rac.json`. Tabel aksesori rac menempel pada item `product-rac.json` yang diawali "Kelengkapan aksesori". Posisi item TDS (`Nilai TDS...`) dan panduan tegangan (`Stop kontak...`) di `installation-rac.json` dicari lewat teks, bukan indeks tetap; jangan ubah awalan teks itu); field `modes` di `units.json` menentukan pekerjaan yang tersedia per tipe unit |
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
