---
type: decision
id: K-0004
date: 2026-12-17
status: berlaku
menggantikan: "[[K-0003 Standar UI mengikuti Legion]] (bagian warna primer)"
tags: [decision, ui, ui/warna]
---
# K-0004 Aksen teal MODENA

**Keputusan.** Ketiga web checklist mengikuti design system **MODENA PPT & Web** (https://claude.ai/artifact/9TctatagU3qeDmM9m8cGzq): teal MODENA `#3CC1C9` jadi satu-satunya aksen, netral tetap Legion, huruf Inter. Primer ungu Legion (`#7839EE`, dari [[K-0003 Standar UI mengikuti Legion]]) tidak dipakai lagi.

**Aturan turunan.**
- Teks di atas teal selalu gelap (`#101828`), bukan putih.
- Teal sebagai warna teks hanya untuk ≥24px; teks/ikon kecil beraksen memakai `#002B35`.
- Status dan level risiko memakai warna status Legion dan selalu berlabel teks, bukan teal.
- Identitas mode FSR (hijau/oranye/biru) hanya sebagai penanda kecil.

**Sumber token.** `knowledge/_agen/standar-ui-v1.css` (blok v3, identik di ketiga app). Ringkasan di brief agen.

**Alasan.** Seragam dengan Checklist Config Manager v1.1–1.2 dan semua web artifact MODENA TS. Hanya tampilan; tidak ada teks, data, atau output yang berubah ([[K-0001 Evaluasi tidak mengubah informasi]]).

Terkait: [[Standar UI]], [[Warna]], [[Keputusan]]
