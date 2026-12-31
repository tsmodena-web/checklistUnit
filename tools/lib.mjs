// Shared helpers: load/save/validate config and render index.html from the template.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Tipe unit yang memakai "template pilihan" untuk Instalasi (asalnya Residential Air Conditioner). Tiap tipe punya
// salinan config sendiri: config/<nama>-<suffix>.json, dibaca sebagai cfg.<nama><Suffix> (mis. readinessStove).
// `groups`: kelompok dengan pilihan jawaban sendiri, berurutan sesuai tampilan. `key` = nama data di draft & laporan,
// `file` = config/<file>-<suffix>.json, `prefix` = awalan nomor (unik per unit).
// Sisanya teks yang tampil di form untuk tipe unit itu.
const choiceGroup = (key, prefix, title, noun, file = key) => ({ key, file, prefix, title, noun });
const TEST_GROUP = choiceGroup('test', 'U', 'Uji fungsi', 'Uji fungsi');
export const CHOICE_UNITS = {
  rac: { suffix: 'rac', groups: [
    choiceGroup('readiness', 'K', 'Kesiapan Lokasi', 'Kesiapan lokasi'),
    choiceGroup('product', 'P', 'Kelengkapan dan Kondisi Produk', 'Kelengkapan dan kondisi produk'),
    choiceGroup('process', 'I', 'Proses Instalasi', 'Proses instalasi'),
    TEST_GROUP,
  ], modelPrompt: 'Pilih model RA', modelList: 'pilihan RO', unknownModel: 'Model RO belum ada dalam acuan filter.' },
  stove_oven: { suffix: 'stove', groups: [
    choiceGroup('readiness', 'K', 'Kesiapan Kabinet & Lokasi', 'Kesiapan kabinet & lokasi'),
    choiceGroup('product', 'P', 'Pemeriksaan awal & Kelengkapan', 'Pemeriksaan awal & kelengkapan'),
    choiceGroup('process', 'S', 'Pemeriksaan Keselamatan', 'Pemeriksaan keselamatan'),
    choiceGroup('mount', 'M', 'Pemasangan Unit', 'Pemasangan unit'),
    choiceGroup('check', 'C', 'Pemeriksaan', 'Pemeriksaan'),
    TEST_GROUP,
  ], freeModel: true, modelPrompt: 'Pilih model unit', modelList: 'pilihan model unit', unknownModel: 'Model belum ada di pilihan.' },
};
const partKey = (part, suffix) => part + suffix[0].toUpperCase() + suffix.slice(1);
const templateFiles = Object.fromEntries(Object.values(CHOICE_UNITS).flatMap(({ suffix, groups }) =>
  ['installation', 'accessories', 'models', ...groups.map((g) => g.file)].map((part) => [partKey(part, suffix), `config/${part}-${suffix}.json`])));

export const FILES = {
  units: 'config/units.json',
  checklists: 'config/checklists.json',
  survey: 'config/survey.json',
  installation: 'config/installation.json',
  accessories: 'config/accessories.json',
  ...templateFiles,
  equipment: 'config/equipment.json',
  projects: 'config/projects.json',
  home: 'config/home.json',
};
export const TEMPLATE = 'src/index.template.html';
export const OUTPUT = 'index.html';

const abs = (rel, root = ROOT) => path.join(root, rel);

export function readJson(rel, root = ROOT) {
  return JSON.parse(fs.readFileSync(abs(rel, root), 'utf8'));
}

// Pretty JSON where short "rows" stay on one line, so git diffs show one item per line.
function hasObject(v) {
  if (Array.isArray(v)) return v.some(hasObject);
  return v !== null && typeof v === 'object';
}
export function fmt(v, ind = 0) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  const pad = '  '.repeat(ind);
  if (Array.isArray(v)) {
    if (!v.length) return '[]';
    const flat = JSON.stringify(v);
    if (!hasObject(v) && flat.length <= 200) return flat;
    return '[\n' + v.map((x) => pad + '  ' + fmt(x, ind + 1)).join(',\n') + '\n' + pad + ']';
  }
  const keys = Object.keys(v);
  if (!keys.length) return '{}';
  return '{\n' + keys.map((k) => pad + '  ' + JSON.stringify(k) + ': ' + fmt(v[k], ind + 1)).join(',\n') + '\n' + pad + '}';
}

export function loadConfig(root = ROOT) {
  const cfg = {};
  for (const [name, rel] of Object.entries(FILES)) cfg[name] = readJson(rel, root);
  return cfg;
}

export function saveConfig(name, value, root = ROOT) {
  if (!FILES[name]) throw new Error(`Unknown config "${name}". Valid: ${Object.keys(FILES).join(', ')}`);
  fs.writeFileSync(abs(FILES[name], root), fmt(value) + '\n');
}

// ---------- validation ----------
const ID_RE = /^[a-z][a-z0-9_]*$/;
const ICON_RE = /^[a-z0-9-]+$/;
const UNIT_MODES = ['maintenance', 'installation', 'survey'];
const SURVEY_TYPES = ['select', 'number', 'quantity', 'yesno'];
const isStr = (s) => typeof s === 'string' && s.trim().length > 0;

function validateAccessories(accessories, name, keys, modelList, errors) {
  const normKey = (m) => { const v = String(m || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return keys.find((k) => v.startsWith(k)) || ''; };
  if (!Array.isArray(accessories)) { errors.push(`${name}: harus array [{model, items}]`); return; }
  const seenKeys = new Set();
  accessories.forEach((a, ai) => {
    const w = `${name}[${ai}]` + (a && a.model ? ` "${a.model}"` : '');
    if (!a || !isStr(a.model)) { errors.push(`${w}.model kosong`); return; }
    const k = normKey(a.model);
    if (!k) errors.push(`${w}.model harus salah satu model di pilihan Model unit (${modelList})`);
    else if (seenKeys.has(k)) errors.push(`${w}.model duplikat`);
    else seenKeys.add(k);
    if (!Array.isArray(a.items) || !a.items.length) { errors.push(`${w}.items minimal 1 aksesori`); return; }
    a.items.forEach((r, ri) => {
      const wr = `${w}.items[${ri}]`;
      if (!Array.isArray(r) || r.length !== 3) { errors.push(`${wr}: harus [aksesori, qty, unit]`); return; }
      if (!isStr(r[0])) errors.push(`${wr}: nama aksesori kosong`);
      if (!(Number(r[1]) > 0)) errors.push(`${wr} "${r[0]}": qty harus angka lebih dari 0`);
      if (!isStr(r[2])) errors.push(`${wr} "${r[0]}": unit kosong`);
    });
  });
}

// Template pilihan (rac, stove_oven): salinan config terpisah dari RO untuk Instalasi.
function validateChoiceUnit(cfg, unitId, { suffix, groups }, errors, warnings) {
  const part = (p) => cfg[partKey(p, suffix)];
  const installation = part('installation'), accessories = part('accessories'), models = part('models'), product = part('product');
  const unit = cfg.units && cfg.units[unitId];
  if (unit && !(Array.isArray(unit.modes) && unit.modes.includes('installation'))) errors.push(`units.${unitId}.modes harus memuat "installation"`);
  if (!Array.isArray(installation) || !installation.length) errors.push(`installation-${suffix}: harus array kelompok [{group, items}], minimal 1`);
  else {
    installation.forEach((g, i) => {
      const w = `installation-${suffix}[${i}]`;
      if (!g || typeof g !== 'object' || Array.isArray(g)) { errors.push(`${w}: harus object {group, items}`); return; }
      if (!isStr(g.group)) errors.push(`${w}.group kosong`);
      if (!Array.isArray(g.items) || !g.items.length || !g.items.every(isStr)) errors.push(`${w}.items harus array teks, minimal 1, tanpa teks kosong`);
    });
    // TDS opsional. Bila dipakai harus sepasang (air masuk dan keluaran); logika mencarinya lewat teks.
    const tds = installation.flatMap((g) => (g && Array.isArray(g.items) ? g.items : [])).filter((t) => /^Nilai TDS/.test(t)).length;
    if (tds !== 0 && tds !== 2) errors.push(`installation-${suffix}: item yang diawali "Nilai TDS" harus 0 atau 2 (air masuk dan keluaran), ditemukan ${tds}`);
  }
  // Kelompok dengan pilihan jawaban sendiri (CHOICE_UNITS.groups).
  // Pilihan ke-1 = OK, ke-2 = NG, ke-3 = NA.
  for (const { file } of groups) validateChoiceGroup(part(file), `${file}-${suffix}`, errors);
  // Tabel aksesori menempel pada item "Kelengkapan aksesori" di product-<suffix>.
  if (Array.isArray(product) && !product.some((r) => r && typeof r.text === 'string' && /^Kelengkapan aksesori/i.test(r.text))) warnings.push(`product-${suffix}: tidak ada item yang diawali "Kelengkapan aksesori", daftar aksesori tidak akan tampil di form`);
  const keys = [];
  if (!Array.isArray(models) || !models.length) errors.push(`models-${suffix}: harus array [{label, key}], minimal 1`);
  else models.forEach((m, i) => {
    if (!m || !isStr(m.label)) errors.push(`models-${suffix}[${i}].label kosong`);
    if (!m || !/^[A-Z0-9]+$/.test(m.key || '')) errors.push(`models-${suffix}[${i}].key harus huruf besar/angka tanpa spasi (awalan nama model tanpa spasi, mis. RO5110)`);
    else if (keys.includes(m.key)) errors.push(`models-${suffix}[${i}].key "${m.key}" duplikat`);
    else keys.push(m.key);
  });
  validateAccessories(accessories, `accessories-${suffix}`, keys, (Array.isArray(models) ? models : []).map((m) => m && m.label).join(', '), errors);
}

function validateChoiceGroup(list, name, errors) {
  if (!Array.isArray(list) || !list.length) errors.push(`${name}: harus array [{text, desc?, options}], minimal 1`);
  else list.forEach((r, i) => {
    const w = `${name}[${i}]` + (r && r.text ? ` "${r.text}"` : '');
    if (!r || typeof r !== 'object' || Array.isArray(r)) { errors.push(`${w}: harus object {text, desc?, options}`); return; }
    if (!isStr(r.text)) errors.push(`${w}.text kosong`);
    if (r.desc !== undefined && typeof r.desc !== 'string') errors.push(`${w}.desc harus teks (opsional)`);
    const o = r.options;
    if (!Array.isArray(o) || o.length !== 3 || !o.every(isStr)) errors.push(`${w}.options harus tepat 3 teks tidak kosong [sesuai, ada temuan, "N/A"]`);
    else {
      if (new Set(o.map((x) => x.trim())).size !== 3) errors.push(`${w}.options tidak boleh ada yang sama`);
      if (o[2].trim() !== 'N/A') errors.push(`${w}.options pilihan ke-3 harus "N/A"`);
    }
  });
}

export function validate(cfg) {
  const errors = [];
  const warnings = [];
  const { units, checklists, survey, installation, projects, home, equipment, accessories } = cfg;

  if (!units || typeof units !== 'object' || Array.isArray(units)) errors.push('units: harus object {id: {...}}');
  else {
    for (const [id, u] of Object.entries(units)) {
      if (!ID_RE.test(id)) errors.push(`units.${id}: id harus huruf kecil/angka/underscore, diawali huruf`);
      if (!isStr(u.label)) errors.push(`units.${id}.label kosong`);
      if (!isStr(u.icon) || !ICON_RE.test(u.icon)) errors.push(`units.${id}.icon harus nama Bootstrap Icon (mis. "snow")`);
      if (!Array.isArray(u.prep) || !u.prep.every(isStr)) errors.push(`units.${id}.prep harus array teks`);
      if (u.installPrep !== undefined && (!Array.isArray(u.installPrep) || !u.installPrep.length || !u.installPrep.every(isStr))) errors.push(`units.${id}.installPrep harus array teks (opsional; daftar Persiapan instalasi untuk unit ini)`);
      if (u.modes !== undefined && !(Array.isArray(u.modes) && u.modes.length && u.modes.every((m) => UNIT_MODES.includes(m)))) errors.push(`units.${id}.modes harus array berisi ${UNIT_MODES.join('/')} (opsional; tanpa modes = hanya Maintenance, kecuali ro)`);
    }
    if (!units.ro) errors.push('units.ro wajib ada (form Survey dan Instalasi hanya untuk RO)');
  }

  if (!checklists || typeof checklists !== 'object') errors.push('checklists: harus object {unitId: [[kelompok, item, acuan], ...]}');
  else if (units && typeof units === 'object') {
    for (const [id, u] of Object.entries(units)) {
      if (u && Array.isArray(u.modes) && !u.modes.includes('maintenance')) continue;
      if (!checklists[id]) errors.push(`checklists.${id}: unit "${id}" belum punya checklist`);
    }
    for (const [id, rows] of Object.entries(checklists)) {
      if (!units[id]) errors.push(`checklists.${id}: tidak ada unit dengan id ini di units.json`);
      if (!Array.isArray(rows) || !rows.length) { errors.push(`checklists.${id}: minimal 1 baris`); continue; }
      rows.forEach((r, i) => {
        if (!Array.isArray(r) || r.length !== 3 || !r.every(isStr)) errors.push(`checklists.${id}[${i}]: harus [kelompok, item, acuan] dan tidak boleh kosong`);
      });
    }
  }

  if (Array.isArray(checklists && checklists.ro) && checklists.ro.length !== 20) {
    errors.push(`checklists.ro: harus tetap 20 baris (sekarang ${checklists.ro.length}). Kode memakai 12 baris inti + 7 filter + 1 baris Informasi Produk; ubah teks boleh, tambah/hapus baris tidak.`);
  }
  if (!Array.isArray(equipment) || !equipment.length) errors.push('equipment: harus array [kelompok, item, acuan]');
  else equipment.forEach((r, i) => {
    if (!Array.isArray(r) || r.length !== 3 || !r.every(isStr)) errors.push(`equipment[${i}]: harus [kelompok, item, acuan] dan tidak boleh kosong`);
    else if (!r.some((x) => x.includes('PAM JAYA'))) warnings.push(`equipment[${i}]: tidak memuat token "PAM JAYA" (diganti otomatis jadi nama project)`);
  });

  if (!Array.isArray(survey)) errors.push('survey: harus array [judulSeksi, [baris...]]');
  else survey.forEach((sec, si) => {
    if (!Array.isArray(sec) || !isStr(sec[0]) || !Array.isArray(sec[1])) { errors.push(`survey[${si}]: harus [judul, [baris...]]`); return; }
    sec[1].forEach((r, ri) => {
      if (!Array.isArray(r) || r.length < 4 || !isStr(r[0])) errors.push(`survey[${si}][${ri}]: baris tidak valid`);
      else if (!SURVEY_TYPES.includes(r[3])) errors.push(`survey[${si}][${ri}] "${r[0]}": tipe "${r[3]}" tidak dikenal (${SURVEY_TYPES.join('/')})`);
      else if (r[3] === 'select' && !(Array.isArray(r[4]) && r[4].length && r[4].every(isStr))) errors.push(`survey[${si}][${ri}] "${r[0]}": tipe select butuh daftar opsi di posisi ke-5`);
    });
  });

  if (!Array.isArray(installation) || !installation.every(isStr) || !installation.length) errors.push('installation: harus array teks, minimal 1');
  else if (!installation.some((t) => /^Kelengkapan aksesori/i.test(t))) warnings.push('installation: tidak ada item yang diawali "Kelengkapan aksesori", daftar aksesori RO tidak akan tampil di form');

  // Aksesori RO per model (form Instalasi): [{model, items: [[aksesori, qty, unit], ...]}]
  validateAccessories(accessories, 'accessories', ['RO9115', 'RO8115', 'RO8101', 'RO5110', 'RO67SUV'], 'RO 9115, RO 8115, RO 8101, RO 5110 TEWH, RO 67 SUV', errors);

  for (const [unitId, unit] of Object.entries(CHOICE_UNITS)) validateChoiceUnit(cfg, unitId, unit, errors, warnings);

  if (!Array.isArray(projects)) errors.push('projects: harus array [{id, label}]');
  else {
    const seen = new Set();
    projects.forEach((p, i) => {
      if (!p || !ID_RE.test(p.id || '')) errors.push(`projects[${i}].id tidak valid`);
      else if (['regular', 'other'].includes(p.id)) errors.push(`projects[${i}].id "${p.id}" dipakai sistem`);
      else if (seen.has(p.id)) errors.push(`projects[${i}].id "${p.id}" duplikat`);
      else seen.add(p.id);
      if (!isStr(p && p.label)) errors.push(`projects[${i}].label kosong`);
    });
    for (const needed of ['pam_jaya', 'scb']) {
      if (!projects.some((p) => p.id === needed)) warnings.push(`project "${needed}" tidak ada; migrasi draft lama dan aturan khusus PAM Jaya masih merujuk id ini`);
    }
  }

  if (!home || !Array.isArray(home.intro) || !home.intro.length || !home.intro.every((p) => isStr(p.text))) errors.push('home.intro: harus array paragraf {text, icon?}');
  const q = home && home.quicklink;
  if (q && q.enabled !== false) {
    for (const k of ['icon', 'title', 'subtitle', 'buttonLabel', 'url', 'flowSummary', 'flowAria']) if (!isStr(q[k])) errors.push(`home.quicklink.${k} kosong`);
    if (isStr(q.url) && !/^https:\/\//.test(q.url)) errors.push('home.quicklink.url harus diawali https://');
    const f = q.flow || {};
    for (const k of ['start', 'question', 'yesLabel', 'yes', 'noLabel', 'no']) if (!isStr(f[k])) errors.push(`home.quicklink.flow.${k} kosong`);
  }
  const r = home && home.risk;
  if (r) {
    for (const k of ['icon', 'title', 'subtitle', 'buttonLabel', 'url']) if (!isStr(r[k])) errors.push(`home.risk.${k} kosong`);
    if (isStr(r.url) && !/^https:\/\//.test(r.url)) errors.push('home.risk.url harus diawali https://');
  }
  for (const rel of [TEMPLATE]) if (!fs.existsSync(abs(rel))) errors.push(`${rel} tidak ditemukan`);
  return { errors, warnings };
}

// ---------- rendering ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsLit = (v) => JSON.stringify(v).replace(/<\//g, '<\\/').split(String.fromCharCode(0x2028)).join('\\u2028').split(String.fromCharCode(0x2029)).join('\\u2029');

// Tiny markup for config text: **bold**, [label](url). Everything else is escaped.
export function md(text) {
  return esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      const u = url.replace(/&amp;/g, '&');
      if (!/^(https:\/\/|#)/.test(u)) return label;
      return u.startsWith('#')
        ? `<a href="${esc(u)}">${label}</a>`
        : `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });
}

function renderIntro(home) {
  return home.intro.map((p, i, a) => {
    const cls = i === a.length - 1 ? 'muted mb-0' : 'muted';
    const icon = p.icon ? `<i class="bi bi-${esc(p.icon)} me-1" aria-hidden="true"></i>` : '';
    return `        <p class="${cls}">${icon}${md(p.text)}</p>`;
  }).join('\n');
}

const FLOW_ICON = {
  wo: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4h6v3H9z"/><path d="M8.5 12h7M8.5 16h4.5"/></svg>',
  question: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.7"/><path d="M12 17h.01"/></svg>',
  unit: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="8" rx="2.5"/><path d="M7 9h10"/><path d="M6 16.5c1 1 2 1 3 0s2-1 3 0 2 1 3 0 2-1 3 0"/><path d="M8 20c.8.8 1.6.8 2.4 0"/></svg>',
  list: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="m8.5 12.2 2.4 2.4 4.6-5.2"/></svg>',
};

function renderRisk(home) {
  const r = home.risk;
  if (!r) return '';
  return `    <aside class="quicklink risklink" aria-label="${esc(r.title)}">
      <div class="quicklink-head">
        <div><strong><i class="bi bi-${esc(r.icon)} me-1" aria-hidden="true"></i>${esc(r.title)}</strong><span>${md(r.subtitle)}</span></div>
        <a class="btn btn-primary primary" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right me-1" aria-hidden="true"></i>${esc(r.buttonLabel)}</a>
      </div>
    </aside>`;
}

function renderGuide(home) {
  const q = home.quicklink;
  if (!q || q.enabled === false) return renderRisk(home);
  const f = q.flow;
  return `    <aside class="quicklink" aria-label="${esc(q.title)}">
      <div class="quicklink-head">
        <div><strong><i class="bi bi-${esc(q.icon)} me-1" aria-hidden="true"></i>${esc(q.title)}</strong><span>${md(q.subtitle)}</span></div>
        <a class="btn btn-primary primary" href="${esc(q.url)}" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right me-1" aria-hidden="true"></i>${esc(q.buttonLabel)}</a>
      </div>
      <details>
        <summary>${esc(q.flowSummary)}</summary>
        <div class="flow" role="group" aria-label="${esc(q.flowAria)}">
          <div class="flow-node start"><span class="flow-ico" aria-hidden="true">${FLOW_ICON.wo}</span><div><span class="flow-cap">Langkah 1</span>${md(f.start)}</div></div>
          <div class="flow-link" aria-hidden="true"></div>
          <div class="flow-node decision"><span class="flow-ico" aria-hidden="true">${FLOW_ICON.question}</span><div><span class="flow-cap">Langkah 2 · Cek kasus</span>${md(f.question)}</div></div>
          <div class="flow-link short" aria-hidden="true"></div>
          <div class="flow-branches">
            <div class="flow-branch"><span class="flow-label yes">${esc(f.yesLabel)}</span>
              <div class="flow-node go"><span class="flow-ico" aria-hidden="true">${FLOW_ICON.unit}</span><div><span class="flow-cap">Buka aplikasi pendingin</span>${md(f.yes)}</div></div></div>
            <div class="flow-branch"><span class="flow-label">${esc(f.noLabel)}</span>
              <div class="flow-node stay"><span class="flow-ico" aria-hidden="true">${FLOW_ICON.list}</span><div><span class="flow-cap">Lanjut di halaman ini</span>${md(f.no)}</div></div></div>
          </div>
        </div>
      </details>
    </aside>
${renderRisk(home)}`;
}

function renderProjectButtons(projects) {
  return projects.map((p) => `\n        <button class="btn btn-outline-secondary" data-action="select-project" data-project="${esc(p.id)}" aria-pressed="false">${esc(p.label)}</button>`).join('');
}

const normChoice = (list) => list.map((r) => ({ text: r.text.trim(), desc: r.desc ? r.desc.trim() : '', options: r.options.map((x) => x.trim()) }));
const normAcc = (list) => list.map((a) => ({ model: a.model.trim(), items: a.items.map(([n, q, u]) => [String(n).trim(), Number(q), String(u).trim()]) }));

// Instalasi ditawarkan untuk unit yang modes-nya memuat "installation" (tanpa modes: hanya ro).
function renderInstallUnits(units) {
  return Object.entries(units).filter(([id, u]) => (u.modes ? u.modes.includes('installation') : id === 'ro')).map(([, u]) => esc(u.label)).join(' · ');
}

// Data template pilihan per tipe unit: {unitId: {installGroups, groups, models, accessories, teks}}.
function choiceTemplates(cfg) {
  return Object.fromEntries(Object.entries(CHOICE_UNITS).map(([unitId, { suffix, groups, ...texts }]) => {
    const part = (p) => cfg[partKey(p, suffix)];
    return [unitId, {
      ...texts,
      installGroups: part('installation').map((g) => ({ group: g.group.trim(), items: g.items })),
      groups: groups.map(({ file, ...g }) => ({ ...g, items: normChoice(part(file)) })),
      models: part('models').map((m) => ({ label: m.label.trim(), key: m.key })),
      accessories: normAcc(part('accessories')),
    }];
  }));
}

export function render(cfg, template) {
  const swaps = {
    '/*@@MAINT_CHECKLISTS@@*/': jsLit(cfg.checklists),
    '/*@@UNIT_META@@*/': jsLit(cfg.units),
    '/*@@SURVEY_SECTIONS@@*/': jsLit(cfg.survey),
    '/*@@INSTALL_ITEMS@@*/': jsLit(cfg.installation),
    '/*@@RO_ACCESSORIES@@*/': jsLit(normAcc(cfg.accessories)),
    '/*@@UNIT_TEMPLATES@@*/': jsLit(choiceTemplates(cfg)),
    '/*@@PROJECTS@@*/': jsLit(cfg.projects),
    '/*@@PROJECT_EQUIPMENT@@*/': jsLit(cfg.equipment),
    '/*@@RISK_URL@@*/': jsLit((cfg.home.risk && cfg.home.risk.url) || ''),
    '<!--@@INSTALL_UNITS@@-->': renderInstallUnits(cfg.units),
    '<!--@@HOME_INTRO@@-->': renderIntro(cfg.home),
    '<!--@@HOME_GUIDE@@-->': renderGuide(cfg.home),
    '<!--@@PROJECT_BUTTONS@@-->': renderProjectButtons(cfg.projects),
  };
  let out = template;
  for (const [key, value] of Object.entries(swaps)) {
    if (!out.includes(key)) throw new Error(`Placeholder ${key} tidak ada di template`);
    out = out.split(key).join(value);
  }
  return out;
}

export function build(root = ROOT) {
  const cfg = loadConfig(root);
  const { errors, warnings } = validate(cfg);
  if (errors.length) return { ok: false, errors, warnings };
  const html = render(cfg, fs.readFileSync(abs(TEMPLATE, root), 'utf8'));
  const prev = fs.existsSync(abs(OUTPUT, root)) ? fs.readFileSync(abs(OUTPUT, root), 'utf8') : '';
  fs.writeFileSync(abs(OUTPUT, root), html);
  return { ok: true, errors, warnings, changed: prev !== html, bytes: Buffer.byteLength(html) };
}
