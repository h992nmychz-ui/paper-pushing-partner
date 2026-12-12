#!/usr/bin/env node
// Builds a partners' paper from a markdown draft: HTML in the house style, then an A4 PDF through headless Chrome.
//
//   node build.mjs <draft.md> [--out <dir>] [--no-pdf] [--preview]
//
// Front matter (only title is required):
//   title        plain, sentence case
//   type         research | letter | monthly | note           (default research)
//   edition      internal | public                            (default internal)
//   date         YYYY-MM-DD                                   (default today)
//   status       draft | signed                               (default draft: Claude never signs for the partners)
//   cover        true | false                                 (default: true for public, false for internal)
//   subtitle     optional line under the title
//   period       for letters, e.g. "For the period ended 31 December 2026"
//   positions    for the public research disclaimer, the sector the firm may hold (default from the house profile)
//   disclaimer   overrides the default disclaimer line; "none" removes it
//   signed       overrides the sign-off line
//   summary      used as the In brief card when the body has no "## In brief" section (the website's format)
//   company      the listed company a research paper is about, e.g. Example Holdings plc   (partners' edition only)
//   ticker       e.g. NYSE: MA                                                               (partners' edition only)
//   logo         the company's logo file (SVG or PNG), path relative to the draft            (partners' edition only)
//   compare      a second company, e.g. Visa Inc. (NYSE: V)                                  (partners' edition only)
//   notice       one short line under the In brief, e.g. a tie disclosure; the full Disclosure goes at the end
// Body: a "## In brief" section becomes the grey card at the top. "## Sources", "## Notes" and "## Disclosure"
// are set as back matter. Images: ![alt](path/to/chart.png), path relative to the draft.
// Fonts: Manrope (bundled, SIL Open Font Licence). The firm's name, logo words and exact wording come from the house profile (scripts/house.mjs).

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { basename, dirname, join, resolve, isAbsolute } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadHouse } from './house.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const ASSETS = join(here, '..', 'assets');
const argv = process.argv.slice(2);
const HOUSE = loadHouse(argv);
const opt = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : undefined; };
const file = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--out' && argv[i - 1] !== '--house');
if (!file || !existsSync(file)) { console.error('usage: node build.mjs <draft.md> [--out dir] [--house dir] [--no-pdf] [--preview]'); process.exit(2); }
const srcDir = dirname(resolve(file));
const outDir = resolve(opt('out') || srcDir);
mkdirSync(outDir, { recursive: true });

// ---------- front matter ----------
let src = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const meta = {};
if (src.startsWith('---\n')) {
  const end = src.indexOf('\n---', 4);
  for (const l of src.slice(4, end).split('\n')) { const m = l.match(/^([A-Za-z_]+):\s*(.*)$/); if (m) meta[m[1].toLowerCase()] = m[2].trim().replace(/^["']|["']$/g, ''); }
  src = src.slice(end + 4).replace(/^\n+/, '');
}
const type = (meta.type || 'research').toLowerCase();
const edition = (meta.edition || 'internal').toLowerCase();
const status = (meta.status || 'draft').toLowerCase();
const cover = meta.cover ? meta.cover === 'true' : edition === 'public';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const today = new Date();
const iso = meta.date || `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
const dm = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
const date = dm ? `${+dm[3]} ${MON[+dm[2] - 1]} ${dm[1]}` : iso; // house style in paper meta: 27 Nov 2026

// ---------- text helpers ----------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const smart = (s) => s
  .replace(/(\w)'(\w)/g, '$1’$2')            // it's
  .replace(/(\w)'(?=\s|[.,;:!?)]|$)/g, '$1’') // partners'
  .replace(/(^|[\s(\[])'/g, '$1‘').replace(/'/g, '’')
  .replace(/(^|[\s(\[])"/g, '$1“').replace(/"/g, '”');
const fileUrl = (p) => (/^(https?|file|data):/.test(p) ? p : pathToFileURL(isAbsolute(p) ? p : join(srcDir, p)).href);
const inline = (s) => {
  const keep = [];
  let t = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, p) => { keep.push(`<img src="${fileUrl(p)}" alt="${esc(a).replace(/"/g, '&quot;')}">`); return `\u0000${keep.length - 1}\u0000`; })
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_, a, u) => { keep.push(`<a href="${u}">${smart(esc(a))}</a>`); return `\u0000${keep.length - 1}\u0000`; });
  t = smart(esc(t))
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/(^|[^\w])_([^_\n]+)_(?=[^\w]|$)/g, '$1<em>$2</em>')
    .replace(/\[(\d+)\](?!\()/g, '<sup>$1</sup>');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
};
// ---------- spread chart (pie) ----------
// A fenced block in the letter:
//   ```pie
//   title: How the money is spread, 31 December 2026
//   Scale shared with customers | 34
//   Ports | 12
//   Cash | 14
//   ```
// Slices keep the order the partners list them (keep it the same from letter to letter), so a shade always
// means the same group. One petrol scale, checked with the dataviz validator (ordinal: monotone, light end 2.33:1
// on white). Cash is grey: money not invested. Names and figures sit in a table beside the pie (no numbers on the
// slices), so no slice is read by colour alone and close values are read from the numbers. Partners' edition only: check.mjs fails it in public.
const PIE_SHADES = ['#1B343E', '#2A4F5C', '#3D6B79', '#548796', '#6E9FAC', '#8AB0BA'];
const PIE_CASH = '#D9DDDF';
const pieFigure = (lines) => {
  const kv = {}, rows = [];
  for (const raw of lines) {
    const l = raw.trim(); if (!l) continue;
    const m = l.match(/^(title|note|source):\s*(.*)$/i);
    if (m) { kv[m[1].toLowerCase()] = m[2]; continue; }
    const r = l.match(/^(.+?)\s*(?:\||:)\s*([\d.,]+)\s*(%|per cent)?\s*$/i);
    if (r) rows.push({ name: r[1].trim(), value: parseFloat(r[2].replace(',', '.')) });
  }
  if (!rows.length) return '';
  let shown = rows;
  if (rows.length > 7) { // more than seven groups: keep the six largest, fold the rest into Other
    const keep = [...rows].sort((a, b) => b.value - a.value).slice(0, 6);
    shown = rows.filter(r => keep.includes(r)).concat([{ name: 'Other', value: rows.filter(r => !keep.includes(r)).reduce((s, r) => s + r.value, 0) }]);
    console.error('pie: more than seven groups, the smallest are folded into Other');
  }
  const total = shown.reduce((s, r) => s + r.value, 0);
  const asPct = shown.every(r => r.value <= 100) && total >= 98 && total <= 102;
  if (!asPct && shown.every(r => r.value <= 100)) console.error('pie: the figures add to ' + total + ', not 100; drawn as shares of their total');
  let k = 0;
  for (const r of shown) {
    r.share = r.value / total;
    r.pct = asPct ? r.value : Math.round(r.share * 1000) / 10;
    r.cash = /^(cash|kassa|liquidity|likvida medel|other)$/i.test(r.name);
    r.fill = r.cash ? PIE_CASH : PIE_SHADES[Math.min(k++, PIE_SHADES.length - 1)];
  }
  const C = 100, R = 96, fmt = (n) => (Math.round(n * 10) / 10).toString();
  const pt = (a, rad) => [C + rad * Math.cos(a), C + rad * Math.sin(a)].map(fmt).join(' ');
  let a0 = -Math.PI / 2, paths = '';
  for (const r of shown) {
    const a1 = a0 + r.share * 2 * Math.PI;
    if (r.share >= 0.999) paths += '<circle cx="100" cy="100" r="' + R + '" fill="' + r.fill + '"/>';
    else paths += '<path d="M100 100 L' + pt(a0, R) + ' A' + R + ' ' + R + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + pt(a1, R) + ' Z" fill="' + r.fill + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>';
    a0 = a1;
  }
  const svg = '<svg class="pie__svg" viewBox="0 0 200 200" role="img" aria-label="' + esc(kv.title || 'Spread') + '">' + paths + '</svg>';
  const table = '<table class="pie__t"><tbody>' + shown.map(r => '<tr><td><span class="pie__sw" style="background:' + r.fill + '"></span>' + inline(r.name) + '</td><td class="r">' + fmt(r.pct) + '%</td></tr>').join('') + '</tbody></table>';
  const notes = [kv.note, kv.source ? 'Source: ' + kv.source : '', asPct && Math.abs(total - 100) > 0.05 ? 'Rounded, so the figures add to ' + fmt(total) + '.' : ''].filter(Boolean);
  return '<figure class="pie">' + (kv.title ? '<figcaption class="pie__title">' + inline(kv.title) + '</figcaption>' : '') + '<div class="pie__row">' + svg + table + '</div>' + (notes.length ? '<p class="pie__note">' + notes.map(inline).join(' ') + '</p>' : '') + '</figure>';
};
const NUMCELL = /^[-+−]?[\d.,]+\s?(%|x|bn|m|per cent)?$/;
const md = (text) => {
  const out = [];
  const lines = text.split('\n');
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { const n = Math.max(2, m[1].length); out.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if ((m = l.match(/^```\s*(\w*)\s*$/))) { const kind = m[1].toLowerCase(); const inner = []; i++; while (i < lines.length && !/^```\s*$/.test(lines[i])) inner.push(lines[i++]); i++; out.push(kind === 'pie' || kind === 'spread' ? pieFigure(inner) : `<pre><code>${esc(inner.join('\n'))}</code></pre>`); continue; }
    if (/^<(div|table|figure|p|ul|ol|section|img|svg)\b/i.test(l)) { const raw = []; while (i < lines.length && lines[i].trim()) raw.push(lines[i++]); out.push(raw.join('\n')); continue; } // raw HTML block
    if ((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))) { out.push(`<figure><img src="${fileUrl(m[2])}" alt="${esc(m[1]).replace(/"/g, '&quot;')}"></figure>`); i++; continue; }
    if (/^\|/.test(l)) {
      const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim());
      const sep = rows[1] && /^\|?\s*:?-{2,}/.test(rows[1]);
      const head = cells(rows[0]); const body = rows.slice(sep ? 2 : 1);
      const align = sep ? cells(rows[1]).map(c => /-+:$/.test(c)) : [];
      const right = (c, k) => align[k] || NUMCELL.test(c);
      out.push('<table><thead><tr>' + head.map((c, k) => `<th${align[k] ? ' class="r"' : ''}>${inline(c)}</th>`).join('') + '</tr></thead><tbody>'
        + body.map(r => '<tr>' + cells(r).map((c, k) => `<td${right(c, k) ? ' class="r"' : ''}>${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>');
      continue;
    }
    if (/^>\s?/.test(l)) { const q = []; while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, '')); out.push(`<blockquote>${md(q.join('\n'))}</blockquote>`); continue; }
    if (/^\s*([-*+])\s+/.test(l) || /^\s*\d+[.)]\s+/.test(l)) {
      const ordered = /^\s*\d+[.)]\s+/.test(l); const items = [];
      while (i < lines.length && (/^\s*([-*+]|\d+[.)])\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        if (/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) items.push(lines[i].replace(/^\s*([-*+]|\d+[.)])\s+/, '')); else items[items.length - 1] += ' ' + lines[i].trim();
        i++;
      }
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }
    const p = []; while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\||>|\s*([-*+]|\d+[.)])\s|-{3,}\s*$|!\[|```)/.test(lines[i])) p.push(lines[i++].trim());
    const para = p.join(' ');
    if (/^(signed off by|draft for)/i.test(para)) continue; // the builder writes the sign-off line itself
    out.push(`<p>${inline(para)}</p>`);
  }
  return out.join('\n');
};

// ---------- pieces ----------
let brief = '', body = src;
const bm = body.match(/^##\s+In brief\s*\n([\s\S]*?)(?=\n#{1,2}\s|$)/m);
if (bm) { brief = bm[1].trim(); body = body.replace(bm[0], ''); } else if (meta.summary) brief = meta.summary;
const h1 = body.match(/^#\s+(.*)$/m);
if (h1) body = body.replace(h1[0], '');
const title = meta.title || (h1 ? h1[1] : 'Untitled');
const LABEL = { research: 'Research', letter: 'Letter', monthly: HOUSE.monthlyLabel, note: 'Note' };
const label = LABEL[type] || 'Paper';

const writtenSignoff = (src.match(/^\s*(Signed off by[^\n]+)$/im) || [])[1];
const signoff = meta.signed || (status === 'signed'
  ? (writtenSignoff || HOUSE.fill(HOUSE.signoff, { date }))
  : HOUSE.draftLine);
const positions = meta.positions || HOUSE.positions;
const DISCLAIMER = {
  'public:research': HOUSE.fill(HOUSE.publicResearchDisclaimer, { positions }),
  'public:note': HOUSE.fill(HOUSE.publicResearchDisclaimer, { positions }),
  'public:monthly': HOUSE.publicLetterDisclaimer,
  'public:letter': HOUSE.publicLetterDisclaimer,
  'internal:research': HOUSE.internalResearchLine,
  'internal:note': HOUSE.internalResearchLine,
};
const hasOwn = /is for information only and is not investment advice|not investment advice\./i.test(src);
const disclaimer = meta.disclaimer === 'none' || (hasOwn && !meta.disclaimer) ? '' : (meta.disclaimer || DISCLAIMER[`${edition}:${type}`] || '');
const handSign = edition === 'internal' && (type === 'research' || type === 'note'); // printed, read, then signed by hand
const footer = edition === 'public' ? '' : HOUSE.footer;

// body HTML. The closing run of back-matter sections (Sources, Notes, Disclosure, Appendix) is set smaller.
// A Disclosure placed early (older drafts put it first; now a one-line `notice` goes up top) stays full size.
let bodyHtml = md(body);
{
  const BACKNAMES = /^(Sources|References|Notes|Disclosures?|Appendix|Appendices)$/i;
  const parts = bodyHtml.split(/(?=<h2>)/);
  let start = parts.length;
  for (let i = parts.length - 1; i >= 0; i--) {
    const m = parts[i].match(/^<h2>([^<]*)<\/h2>/);
    if (!m || !BACKNAMES.test(m[1].trim())) break;
    start = i;
  }
  if (start < parts.length) bodyHtml = parts.slice(0, start).join('') + '<div class="back">' + parts.slice(start).join('') + '</div>';
}

const font = readFileSync(join(ASSETS, 'fonts', 'Manrope.ttf')).toString('base64');
const coverFile = HOUSE.path(type === 'letter' || type === 'monthly' ? 'cover-letter.jpg' : 'cover-research.jpg'); // a photo cover only when the house profile has one
const coverImg = coverFile ? pathToFileURL(coverFile).href : '';
const tagClass = type === 'letter' || type === 'monthly' ? 'tag tag--line' : 'tag';
const logo = `<span class="logo"><span class="logo__m">${esc(HOUSE.logoMain)}</span>${HOUSE.logoSub ? `<span class="logo__d">${HOUSE.logoSub.split('|').map(esc).join('<br>')}</span>` : ''}</span>`;

// The company a research paper is about: logo, name and ticker above the title, as research reports show it.
// Partners' edition only: public pieces name no listed companies (see references/house.md), so they are left out there.
let companyStrip = '';
if (meta.company || meta.ticker || meta.logo || meta.compare) {
  if (edition === 'public') console.warn('warning: company, ticker, logo and compare are left out of a public edition (public pieces name no listed companies)');
  else {
    const logoImg = (p) => {
      if (!p) return '';
      const lp = isAbsolute(p) ? p : join(srcDir, p);
      if (!existsSync(lp)) { console.warn(`warning: logo not found: ${lp}`); return ''; }
      const mime = /\.svg$/i.test(lp) ? 'image/svg+xml' : /\.png$/i.test(lp) ? 'image/png' : 'image/jpeg';
      return `<img class="co__logo" src="data:${mime};base64,${readFileSync(lp).toString('base64')}" alt="">`;
    };
    // each company gets the same entry: logo, name, ticker. compare_ticker and compare_logo describe the second company.
    const entry = (logo, name, tick) => `<span class="co__one">${logoImg(logo)}${name ? `<span class="co__name">${inline(name)}</span>` : ''}${tick ? `<span class="co__tick">${esc(tick)}</span>` : ''}</span>`;
    companyStrip = `<div class="co">${entry(meta.logo, meta.company, meta.ticker)}${meta.compare ? `<span class="co__vs">Compared with</span>${entry(meta.compare_logo, meta.compare, meta.compare_ticker)}` : ''}</div>`;
  }
}

const html = `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">
<title>${esc(title)} | ${esc(HOUSE.name)}</title>
<style>
  @font-face { font-family: "Manrope"; src: url(data:font/ttf;base64,${font}) format("truetype"); font-weight: 200 800; font-style: normal; }
  :root { --ink:#101418; --petrol:#2A4550; --soft:#3B474C; --faint:#66757B; --rule:#D9DDDF; --card:#F1F4F5; }
  @page { size: A4; margin: 18mm 20mm 20mm;
    ${footer ? `@bottom-left { content: "${footer}"; font: 500 7.5pt/1.3 "Manrope", sans-serif; color: #66757B; }
    @bottom-right { content: counter(page) " / " counter(pages); font: 500 7.5pt/1.3 "Manrope", sans-serif; color: #66757B; }` : ''} }
  @page cover { margin: 0; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; color: var(--ink); font: 400 11pt/1.6 "Manrope", "Helvetica Neue", Arial, sans-serif; }
  .cover { page: cover; position: relative; width: 210mm; height: 297mm; overflow: hidden; break-after: page; color: #fff;
           background: #1d2a30 ${coverImg ? `url("${coverImg}") center / cover no-repeat` : ''}; }
  .cover .logo { position: absolute; left: 16mm; top: 18mm; color: #fff; }
  .cover__foot { position: absolute; left: 16mm; right: 16mm; bottom: 22mm; }
  .tag { display: inline-block; padding: 2.4mm 3.6mm; background: #fff; color: var(--ink); font: 700 7.5pt/1 "Manrope"; letter-spacing: .14em; text-transform: uppercase; }
  .tag--line { background: transparent; color: #fff; box-shadow: inset 0 0 0 1px #fff; }
  .cover h1 { text-wrap: balance; margin: 6mm 0 0; font: 500 46pt/1.04 "Manrope"; letter-spacing: -.03em; color: #fff; max-width: 125mm; }
  .cover .sub { margin: 4mm 0 0; font: 400 13pt/1.4 "Manrope"; color: rgba(255,255,255,.86); max-width: 150mm; }
  .cover .when { margin: 6mm 0 0; font: 500 10pt/1.4 "Manrope"; color: rgba(255,255,255,.62); }
  .logo { display: inline-block; white-space: nowrap; line-height: 1; color: var(--ink); }
  .logo__m { font: 800 25pt/1 "Manrope"; letter-spacing: -.045em; }
  .logo__d { display: inline-block; margin-left: 6pt; font: 600 7.8pt/1.06 "Manrope"; letter-spacing: -.005em; vertical-align: baseline; } /* the small words sit on the baseline of the bold word */
  .head { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 5mm; border-bottom: 1px solid var(--rule); } /* light rule under the masthead */
  .dateline { text-align: right; font: 500 8.5pt/1.5 "Manrope"; color: var(--soft); }
  .dateline b { display: block; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; font-size: 7.2pt; color: var(--petrol); }
  .dateline .draft { color: var(--faint); font-weight: 600; letter-spacing: .12em; text-transform: uppercase; font-size: 7.2pt; }
  .title { text-wrap: balance; margin: 10mm 0 0; font: 500 26pt/1.12 "Manrope"; letter-spacing: -.02em; }
  .period, .sub { margin: 2.5mm 0 0; font: 400 11.5pt/1.45 "Manrope"; color: var(--soft); }
  .brief { margin: 9mm 0 8mm; padding: 0 0 5mm; border-bottom: 1px solid var(--rule); break-inside: avoid; } /* no backdrop, one line underneath */
  .brief .k { margin: 0 0 2.5mm; font: 600 7.5pt/1 "Manrope"; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); }
  .brief p { margin: 0 0 2mm; font-size: 13.6pt; line-height: 1.5; } .brief p:last-child { margin: 0; }
  h2 { margin: 7mm 0 2mm; font: 600 13.5pt/1.3 "Manrope"; letter-spacing: -.01em; break-after: avoid; }
  h3 { margin: 5mm 0 1.5mm; font: 600 11.5pt/1.3 "Manrope"; break-after: avoid; }
  h4 { margin: 4mm 0 1mm; font: 600 10pt/1.3 "Manrope"; color: var(--soft); break-after: avoid; }
  p { margin: 0 0 3mm; orphans: 3; widows: 3; }
  strong { font-weight: 650; }
  ul, ol { margin: 0 0 3.4mm; padding-left: 5.5mm; } ol { padding-left: 7.5mm; } li { margin: 0 0 1.4mm; padding-left: 1mm; }
  blockquote { margin: 4mm 0; padding: 0 0 0 5mm; border-left: 1px solid var(--rule); color: var(--soft); }
  table { width: 100%; border-collapse: collapse; margin: 3mm 0 5mm; font: 400 9.8pt/1.4 "Manrope"; font-variant-numeric: tabular-nums; break-inside: avoid; }
  th { text-align: left; font-weight: 600; border-bottom: 1px solid var(--ink); padding: 2mm 3mm 2mm 0; vertical-align: bottom; }
  td { border-bottom: 1px solid var(--rule); padding: 2mm 3mm 2mm 0; vertical-align: top; }
  .r { text-align: right; }
  figure { margin: 5mm 0 6mm; break-inside: avoid; } figure img { display: block; width: 100%; height: auto; }
  a { color: var(--petrol); text-decoration: none; }
  .pie { margin: 6mm 0 7mm; break-inside: avoid; }
  .pie__title { font: 600 10.5pt/1.35 "Manrope"; color: var(--ink); margin: 0 0 3mm; }
  .pie__row { display: flex; align-items: center; gap: 9mm; }
  .pie__svg { width: 46mm; height: 46mm; flex: none; }
  .pie__t { width: auto; min-width: 70mm; margin: 0; font-size: 10pt; }
  .pie__t td { padding: 1.2mm 6mm 1.2mm 0; border-bottom: 1px solid var(--rule); }
  .pie__t td.r { padding-right: 0; font-variant-numeric: tabular-nums; }
  .pie__sw { display: inline-block; width: 3mm; height: 3mm; margin-right: 2.4mm; vertical-align: -0.2mm; }
  .pie__note { font-size: 8.5pt; line-height: 1.45; color: var(--faint); margin: 3mm 0 0; }
  pre { font: 9pt/1.5 ui-monospace, Menlo, monospace; background: var(--card); padding: 3mm 4mm; white-space: pre-wrap; }
  sup { font: 600 6.5pt/1 "Manrope"; color: var(--petrol); }
  code { font: 500 9.5pt/1 "Manrope"; }
  hr { border: 0; border-top: 1px solid var(--rule); margin: 6mm 0; }
  .back { font-size: 11pt; line-height: 1.6; }
  .back h2 { font-size: 14pt; }
  .disclaimer { margin: 5mm 0 0; font-style: italic; }
  .sign { margin: 8mm 0 0; padding-top: 4mm; border-top: 1px solid var(--ink); font: 400 9pt/1.5 "Manrope"; color: var(--soft); break-inside: avoid; }
  .co { display: flex; align-items: center; gap: 2.8mm; margin: 9mm 0 0; font: 600 9.5pt/1.3 "Manrope"; color: var(--ink); }
  .co__logo { height: 7.5mm; width: auto; max-width: 15mm; object-fit: contain; display: block; filter: grayscale(1); } /* black and white: prints on any printer */
  .co__tick { font-weight: 600; letter-spacing: .05em; color: var(--petrol); }
  .co__one { display: inline-flex; align-items: center; gap: 2.8mm; }
  .co__vs { margin-left: 3mm; font-weight: 500; color: var(--faint); }
  .co + .title { margin-top: 5mm; }
  p:has(+ table), p:has(+ figure), p:has(+ .pie) { break-after: avoid; } /* a lead-in stays with its table */
  .handsign { margin: 12mm 0 0; break-inside: avoid; }
  .handsign__k { margin: 0 0 9mm; font: 600 7.5pt/1 "Manrope"; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); }
  .handsign__row { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; }
  .handsign__row span { padding-top: 2mm; border-top: 1px solid var(--ink); font: 500 8.5pt/1.3 "Manrope"; color: var(--soft); }
  .first { display: flex; flex-direction: column; min-height: 255mm; break-after: page; }
  .first .title { margin-top: 55mm; font-size: 30pt; }
  .first .brief { margin-bottom: 0; }
  .first .notice { margin: auto 0 0; }
  .notice { margin: -5mm 0 8mm; font: 400 9pt/1.5 "Manrope"; color: var(--faint); }
</style></head>
<body>
${cover ? `<section class="cover">
  ${logo}
  <div class="cover__foot">
    <span class="${tagClass}">${esc(label)}</span>
    <h1>${inline(title)}</h1>
    ${meta.subtitle ? `<p class="sub">${inline(meta.subtitle)}</p>` : ''}
    <p class="when">${esc(meta.period || date)}</p>
  </div>
</section>` : `<section class="first"><header class="head">
  ${logo}
  <span class="dateline"><b>${esc(label)}${edition === 'internal' ? ' for the partners' : ''}</b>${esc(date)}${status !== 'signed' && !handSign ? '<br><span class="draft">Draft</span>' : ''}</span>
</header>
${companyStrip}
<h1 class="title">${inline(title)}</h1>
${meta.period ? `<p class="period">${inline(meta.period)}</p>` : ''}
${meta.subtitle ? `<p class="sub">${inline(meta.subtitle)}</p>` : ''}`}
${brief ? `<section class="brief"><p class="k">In brief</p>${md(brief)}</section>` : ''}
${meta.notice ? `<p class="notice">${inline(meta.notice)}</p>` : ''}
${cover ? '' : '</section>'}
<main>
${bodyHtml}
</main>
${disclaimer ? `<p class="disclaimer">${inline(disclaimer)}</p>` : ''}
${handSign ? `<section class="handsign"><p class="handsign__k">Read and checked by a partner</p><div class="handsign__row"><span>Signature</span></div></section>` : `<p class="sign">${inline(signoff)}</p>`}
</body></html>
`;

const name = basename(file).replace(/\.(md|markdown|txt)$/i, '');
const htmlPath = join(outDir, `${name}.html`);
writeFileSync(htmlPath, html);
console.log('html:', htmlPath);
if (!argv.includes('--no-pdf')) {
  // Chrome or Chromium prints the PDF. Set CHROME_PATH if yours lives somewhere else.
  const CHROME = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean).find(p => existsSync(p));
  if (!CHROME) { console.error('No Chrome or Chromium found. Install one, set CHROME_PATH, or run with --no-pdf and print the HTML yourself.'); process.exit(3); }
  const pdfPath = join(outDir, `${name}.pdf`);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', '--virtual-time-budget=10000', `--print-to-pdf=${pdfPath}`, pathToFileURL(htmlPath).href], { stdio: 'ignore' });
  console.log('pdf: ', pdfPath);
  if (argv.includes('--preview')) {
    // page images through macOS PDFKit, so the layout can be looked at before anyone else sees it
    for (const f of readdirSync(outDir)) if (f.startsWith(`${name}-page-p`) && f.endsWith('.png')) unlinkSync(join(outDir, f)); // stale images from a longer build
    try { console.log(execFileSync('osascript', ['-l', 'JavaScript', join(here, 'preview.js'), pdfPath, join(outDir, `${name}-page`), Array.from({ length: 30 }, (_, i) => i + 1).join(',')], { encoding: 'utf8' }).trim()); }
    catch (e) { console.log('preview failed:', e.message.split('\n')[0]); }
  }
}
