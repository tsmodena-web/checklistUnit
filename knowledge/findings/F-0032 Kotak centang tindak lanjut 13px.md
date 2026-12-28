---
type: finding
id: F-0032
app: fsr
severity: sedang
area: aksesibilitas
status: di-pr
found: 2026-11-23
review: "[[2026-W48]]"
pr: https://github.com/tsmodena-web/checklistUnit/pull/3
tags: [finding, app/fsr, ux/aksesibilitas, status/di-pr]
---
# F-0032 Kotak centang tindak lanjut 13px

**Masalah.** Kotak centang tindak lanjut hanya 13px sehingga sulit disentuh di HP 390px.

**Standar.** [[Aksesibilitas]]

**Usulan.** Perbesar kotak centang dan area sentuhnya hingga minimal 44px lewat CSS. (Perubahan tampilan saja; lihat [[K-0001 Evaluasi tidak mengubah informasi]].)

**Status.** Diperbaiki di PR: https://github.com/tsmodena-web/checklistUnit/pull/3

Terkait: [[Form Service Result]] · [[Evaluasi UI]] · [[2026-W48]]

Diamati lagi: [[2026-W53]]
