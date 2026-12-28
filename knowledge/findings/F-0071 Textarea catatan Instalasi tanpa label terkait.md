---
type: finding
id: F-0071
app: fsr
severity: sedang
area: aksesibilitas
status: terbuka
found: 2026-12-28
review: "[[2026-W53]]"
pr:
tags: [finding, app/fsr, ux/aksesibilitas, status/terbuka]
---
# F-0071 Textarea catatan Instalasi tanpa label terkait

**Masalah.** Di Instalasi, textarea `#notes` tidak punya label terkait; hanya ada h2 dan placeholder.

**Standar.** [[Aksesibilitas]]

**Usulan.** Hubungkan textarea ke h2 lewat `aria-labelledby` tanpa mengubah teks. (Perubahan tampilan saja; lihat [[K-0001 Evaluasi tidak mengubah informasi]].)

Terkait: [[Form Service Result]] · [[Evaluasi UI]] · [[2026-W53]]
