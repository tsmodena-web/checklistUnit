---
type: finding
id: F-0072
app: fsr
severity: rendah
area: komponen
status: terbuka
found: 2026-12-28
review: "[[2026-W53]]"
pr:
tags: [finding, app/fsr, ui/komponen, status/terbuka]
---
# F-0072 Tautan Form Persetujuan di Instalasi biru Bootstrap

**Masalah.** Di Instalasi langkah 1, tautan "Buka Form Persetujuan Pemasangan" berwarna biru Bootstrap (4,19:1) dengan tinggi 38px.

**Standar.** [[Warna]]

**Usulan.** Pakai `--ui-primary-ink` bergaris bawah dan min-height 44px. (Perubahan tampilan saja; lihat [[K-0001 Evaluasi tidak mengubah informasi]].)

Terkait: [[Form Service Result]] · [[Evaluasi UI]] · [[2026-W53]] · [[F-0048 Beberapa kontrol di bawah 44px]]
