---
type: finding
id: F-0068
app: fsr
severity: tinggi
area: aksesibilitas
status: terbuka
found: 2026-12-28
review: "[[2026-W53]]"
pr:
tags: [finding, app/fsr, ux/aksesibilitas, status/terbuka]
---
# F-0068 Teks putih di tombol teal quicklink Beranda

**Masalah.** Di Beranda, teks tombol "Buka Checklist Unit Pendingin" dan "Buka Form Persetujuan Pemasangan" putih di atas teal (kontras 2,17:1).

**Standar.** [[Warna]]

**Usulan.** Ubah warna pada `.quicklink .quicklink-head .btn, .btn *` menjadi `var(--ui-on-primary)`. (Perubahan tampilan saja; lihat [[K-0001 Evaluasi tidak mengubah informasi]].)

Terkait: [[Form Service Result]] · [[Evaluasi UI]] · [[2026-W53]] · [[F-0046 Tiga CTA teal di Beranda bersaing]]
