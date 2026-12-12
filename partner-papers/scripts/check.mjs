#!/usr/bin/env node
// partner-papers check: scans a draft for signs of AI writing, house-rule breaks, public-edition breaks,
// structure gaps, reading rhythm and phrases copied from texts the house says never to copy.
//
//   node check.mjs <draft.md> [--edition internal|public] [--type research|letter|monthly|note|post|edit]
//                  [--json] [--quiet] [--wrapped] [--house dir] [--tells file] [--names file] [--nocopy file]
//
// --edition and --type can also come from the draft's front matter (edition:, type:).
// --wrapped reads plain text whose lines are hard-wrapped, with no blank lines between paragraphs.
// Exit code 1 when the verdict is FAIL. The checker finds patterns; it cannot judge whether the thinking is
// right. That is the read-aloud pass, the hostile reader and the partners' job. See references/checks.md.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadHouse } from './house.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const ASSETS = join(here, '..', 'assets');

// ---------- arguments ----------
const argv = process.argv.slice(2);
const VALUED = ['--edition', '--type', '--names', '--tells', '--nocopy', '--house'];
const HOUSE = loadHouse(argv);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
const file = argv.find((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1]));
if (!file || !existsSync(file)) {
  console.error('usage: node check.mjs <draft.md> [--edition internal|public] [--type research|letter|monthly|note|post|edit] [--json] [--quiet] [--wrapped]');
  process.exit(2);
}

// ---------- targets ----------
// Reading limits come from papers a partner approved and drafts the same partner sent back (references/checks.md). The AI-tell limits come from the Nomad letters, which
// measure 0.8 soft tells per 1,000 words with the same patterns.
const T = {
  meanSentence: { aim: 16, max: 18, min: 10 },
  over25Share: { aim: 0.10, max: 0.25 },
  maxSentence: 35,
  cv: 0.40,                       // sentence-length variation (sd/mean); flat rhythm reads machine-made
  paragraph: { aim: 50, meanMax: 70, max: 110 },
  wordsBetweenHeadings: 300,
  firstSentence: 25,
  briefWords: 60,
  tellsPer1000: 3,                // soft AI tells per 1,000 words that fail a draft (base at least 1,000 words)
  tellRepeat: 3,                  // the same soft tell three times fails a draft
  listShare: 0.35,
  hedgePer1000: 22,
  connectorShare: 0.08,
};

// ---------- load ----------
const raw = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const lines = raw.split('\n');
const meta = {};
let offset = 0;
if (lines[0] === '---') {
  const end = lines.indexOf('---', 1);
  if (end > 0) {
    for (const l of lines.slice(1, end)) { const m = l.match(/^([A-Za-z_]+):\s*(.*)$/); if (m) meta[m[1].toLowerCase()] = m[2].trim().replace(/^["']|["']$/g, ''); }
    offset = end + 1;
  }
}
const edition = (opt('edition') || meta.edition || 'internal').toLowerCase();
// A draft may carry [check: ...] markers for the partners; signed or public copy may not.
const finalCopy = edition === 'public' || /^signed$/i.test(meta.status || '') || argv.includes('--final');
const type = (opt('type') || meta.type || 'research').toLowerCase();
const PAPER = ['research', 'letter', 'monthly', 'note'].includes(type);

// ---------- blocks ----------
// kind: prose | quote | list | table | heading | markup. back: true inside Sources, Notes, Disclosure and the like.
const blocks = [];
const BACK = /^(sources|references|notes|disclosures?|appendix|sign-?off|signed|housekeeping|questions for the partners|what i did with your notes)/i;
let heading = '';
if (flag('wrapped')) {
  let buf = [], start = 0;
  const flush = () => { if (buf.length) { blocks.push({ kind: 'prose', text: buf.join(' '), line: start, heading, back: false }); buf = []; } };
  lines.forEach((l, i) => {
    const t = l.trim();
    if (!t) { flush(); return; }
    const numeric = (t.match(/[\d%.,()-]/g) || []).length / t.length > 0.45;
    if (numeric || t.length < 3) { flush(); return; }
    if (!buf.length) start = i + 1;
    buf.push(t);
    if (/[.!?]["')]?$/.test(t) && l.length < 80) flush();
  });
  flush();
} else {
  let buf = [], start = 0, kind = 'prose', inCode = false;
  const flush = () => { if (buf.length) { blocks.push({ kind, text: buf.join(kind === 'list' || kind === 'table' ? '\n' : ' '), line: start, heading, back: BACK.test(heading) }); buf = []; } };
  for (let i = offset; i < lines.length; i++) {
    const l = lines[i], t = l.trim();
    if (/^```/.test(t)) { flush(); inCode = !inCode; continue; }
    if (inCode) continue;
    if (!t) { flush(); continue; }
    if (/^#{1,6}\s/.test(t)) { flush(); heading = t.replace(/^#+\s*/, ''); blocks.push({ kind: 'heading', level: t.match(/^#+/)[0].length, text: heading, line: i + 1, heading, back: BACK.test(heading) }); continue; }
    const k = /^\|/.test(t) ? 'table' : /^([-*+]|\d+[.)])\s/.test(t) ? 'list' : /^>/.test(t) ? 'quote' : /^(!\[|<img|<\/?(div|figure|table|tr|td|th|p|span|br|section|svg))/i.test(t) ? 'markup' : 'prose';
    const continuation = kind === 'list' && k === 'prose' && /^\s{2,}/.test(l);
    if (buf.length && k !== kind && !continuation) flush();
    if (!buf.length) { start = i + 1; kind = k; }
    buf.push(k === 'list' ? t : t.replace(/^>\s?/, ''));
  }
  flush();
}
const isBriefHeading = (h) => /^in brief$/i.test(h.trim());
const SIGNOFF_RE = new RegExp('^(signed off by|draft for the partners' + (HOUSE.draftLineExtra || []).map(x => '|' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('') + ')', 'i');
const prose = blocks.filter(b => (b.kind === 'prose' || b.kind === 'quote') && !b.back && !SIGNOFF_RE.test(b.text));
const bodyBlocks = prose.filter(b => !isBriefHeading(b.heading));
const briefBlocks = prose.filter(b => isBriefHeading(b.heading));
const listBlocks = blocks.filter(b => b.kind === 'list' && !b.back);
const scanBlocks = blocks.filter(b => b.kind !== 'markup');

// ---------- sentences and words ----------
const ABBR = ['e.g.', 'i.e.', 'etc.', 'vs.', 'cf.', 'Mr.', 'Mrs.', 'Ms.', 'Dr.', 'St.', 'No.', 'approx.', 'Inc.', 'Ltd.', 'Co.', 'Corp.', 'U.S.', 'U.K.', 'p.a.', 'a.k.a.', 'Fig.', 'ca.', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Sept.', 'Oct.', 'Nov.', 'Dec.', 'bn.', 'S.A.', 'A.G.', 'N.V.', 'plc.'];
const DOT = '․';
const protect = (s) => {
  let t = s;
  for (const n of HOUSE.dotNames || []) t = t.split(n).join(n.replace(/\./g, DOT)); // names with full stops in them do not end a sentence
  for (const a of ABBR) t = t.split(a).join(a.replace(/\./g, DOT));
  return t.replace(/\b([A-Z])\.(?=\s?[A-Z]\.)/g, '$1' + DOT);
};
const splitSentences = (text) => protect(text)
  .split(/(?<=[.!?]["'”’)\]]?)\s+(?=["'“‘(\[]?[A-Z0-9À-Þ])/)
  .map(s => s.split(DOT).join('.').trim())
  .filter(s => /[A-Za-z]/.test(s));
const words = (s) => s.replace(/[*_`[\]()]/g, ' ').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w));

const sentences = [], paragraphs = [];
for (const b of bodyBlocks) {
  const ss = splitSentences(b.text);
  const n = words(b.text).length;
  if (n) paragraphs.push({ words: n, sentences: ss.length, line: b.line, text: b.text });
  for (const s of ss) sentences.push({ text: s, words: words(s).length, line: b.line });
}
const bodyText = bodyBlocks.map(b => b.text).join(' ');
const bodyWords = paragraphs.reduce((a, p) => a + p.words, 0);
const listWords = listBlocks.reduce((a, b) => a + words(b.text).length, 0);
const allText = scanBlocks.map(b => b.text).join('\n');
const frontText = blocks.filter(b => !b.back && b.kind !== 'markup').map(b => b.text).join('\n');
const totalWords = words(frontText).length || 1;

const stats = (arr) => {
  if (!arr.length) return { mean: 0, median: 0, sd: 0, max: 0, p90: 0 };
  const s = [...arr].sort((a, b) => a - b);
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  const sd = Math.sqrt(arr.reduce((a, b) => a + (b - mean) ** 2, 0) / arr.length);
  return { mean, median: s[Math.floor(s.length / 2)], sd, max: s[s.length - 1], p90: s[Math.floor(s.length * 0.9)] };
};
const sl = stats(sentences.map(s => s.words));
const pl = stats(paragraphs.map(p => p.words));
const per1000 = (n, base = bodyWords || totalWords) => (n * 1000) / Math.max(base, 1);
const count = (re, text = allText) => (text.match(re) || []).length;

// ---------- findings ----------
// group: tell | house | public | structure | rhythm. level: hard | soft | weak.
const findings = [];
const seen = new Map(); // one finding per span of text: keep the most severe
const RANK = { hard: 3, soft: 2, weak: 1 };
const snippetAt = (text, idx, len) => {
  const a = Math.max(0, idx - 40), b = Math.min(text.length, idx + len + 40);
  return (a > 0 ? '...' : '') + text.slice(a, b).replace(/\s+/g, ' ') + (b < text.length ? '...' : '');
};
const add = (group, level, id, label, line, snippet, fix, key) => {
  const f = { group, level, id, label, line, snippet, fix };
  if (key) {
    const prev = seen.get(key);
    if (prev) { if (RANK[level] > RANK[prev.level]) Object.assign(prev, f); return; }
    seen.set(key, f);
  }
  findings.push(f);
};

// pattern lists (assets/tells.json)
const TELLS = JSON.parse(readFileSync(opt('tells') || join(ASSETS, 'tells.json'), 'utf8')).items;
if (!opt('tells') && HOUSE.path('tells.json')) TELLS.push(...JSON.parse(readFileSync(HOUSE.path('tells.json'), 'utf8')).items); // the house's own patterns
const ANYWHERE = /^(communication|markup|citations|historical\.knowledge|historical\.prompt)/; // leftovers matter even in the sources
for (const t of TELLS) {
  if (t.group === 'public' && edition !== 'public') continue;
  const res = (t.patterns || [t.pattern]).map(p => new RegExp(p, t.case ? 'g' : 'gi'));
  for (const b of scanBlocks) {
    if (b.back && t.group === 'tell' && !ANYWHERE.test(t.id)) continue;
    if (b.back && t.group === 'public' && t.id === 'buy-sell') continue;
    if (SIGNOFF_RE.test(b.text) && t.group !== 'house') continue;
    const lastAt = [];
    for (const re of res) for (const m of b.text.matchAll(re)) {
      if (lastAt.some(i => Math.abs(i - m.index) < 80)) continue; // one finding per construction
      if (/inline-header-list/.test(t.id) && lastAt.length) continue; // one finding per list, not per item
      if (/inline-header-list/.test(t.id) && /\?/.test(b.text.slice(m.index, b.text.indexOf('\n', m.index + 1) > 0 ? b.text.indexOf('\n', m.index + 1) : m.index + 240))) continue; // a list of questions is not a label list
      lastAt.push(m.index);
      if (t.id === 'fund-word' && /\b(index|mutual|hedge|pension|sovereign|exchange-traded|other|their|his|her|a|an|the|investment|money-market|wealth|private equity|that) $/i.test(b.text.slice(Math.max(0, m.index - 24), m.index))) continue;
      if (t.id === 'empty-praise' && /^strong/i.test(m[0]) && /\b(dollar|krona|kronor|currency|demand|rates?|year|quarter|month|season|growth|balance sheet)\b/i.test(b.text.slice(m.index, m.index + 30))) continue;
      if (t.id === 'unresolved-marker' && !finalCopy) { add('house', 'soft', 'open-marker', 'open marker for the partners (fine in a draft, must be gone before sign-off)', b.line, snippetAt(b.text, m.index, m[0].length), 'Keep it in the questions list too. Resolve before status: signed.', `${b.line}:${m.index}:open`); continue; }
      add(t.group, t.level, t.id, t.label, b.line, snippetAt(b.text, m.index, m[0].length), t.fix, `${b.line}:${m.index}:${t.group}`);
    }
  }
}

// US -ize spellings (house style is British -ise), with the real -ize words left alone
const IZE_OK = /^(size|sizes|sized|sizing|prize|prizes|prized|seize|seizes|seized|seizing|capsize|capsized|baize|maize|downsize|downsized|downsizing|oversize|oversized|resize|resized|upsize|citizen)$/i;
for (const b of scanBlocks.filter(b => !b.back)) for (const m of b.text.matchAll(/\b[A-Za-z]{2,}iz(e|es|ed|ing|ation|ations|er|ers)\b/g)) {
  if (IZE_OK.test(m[0]) || /^[A-Z]/.test(m[0])) continue;
  add('house', 'soft', 'us-spelling', 'US spelling (house style is British)', b.line, snippetAt(b.text, m.index, m[0].length), 'British spelling: organise, recognise, realise, emphasise.', `${b.line}:${m.index}:house`);
}

// "X, not Y" more than once (house limit: one per piece)
const xnoty = [...bodyText.matchAll(/,\s+not\s+(?:a |an |the )?\w+/g)];
if (xnoty.length > 1) add('house', 'soft', 'x-not-y', `"X, not Y" used ${xnoty.length} times (house limit: one per piece)`, 0, xnoty.slice(0, 3).map(m => m[0]).join(' | '), 'Keep the one that carries the point. State the others plainly.');

// emoji (not the copyright and trade mark signs)
for (const b of scanBlocks) for (const m of b.text.matchAll(/\p{Extended_Pictographic}/gu)) {
  if (/[©®™]/.test(m[0])) continue;
  add('tell', 'hard', 'emoji', 'emoji', b.line, snippetAt(b.text, m.index, 2), 'Remove.');
}

// headings
const SMALL = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'of', 'in', 'on', 'for', 'to', 'with', 'at', 'by', 'from', 'vs', 'as', 'is', 'it', 'its', 'we', 'our', 'what', 'why', 'how', 'not', 'do', 'does', 'did', 'was', 'are']);
for (const b of blocks.filter(b => b.kind === 'heading' && !b.back)) {
  const ws = b.text.replace(/[^A-Za-z\s'-]/g, ' ').split(/\s+/).filter(Boolean);
  const sig = ws.slice(1).filter(w => !SMALL.has(w.toLowerCase()));
  const caps = sig.filter(w => /^[A-Z][a-z]/.test(w));
  if (sig.length >= 2 && caps.length >= 2 && caps.length / sig.length >= 0.75) add('tell', 'soft', 'title-case', 'Title Case heading', b.line, b.text, 'Sentence case: only the first word and names take capitals.');
  if (/^(introduction|conclusions?|summary|key takeaways|takeaways|final thoughts|overview|background|challenges and (opportunities|future prospects)|looking ahead|the road ahead|key findings|executive summary)$/i.test(b.text.trim())) add('tell', 'soft', 'label-heading', 'heading that labels instead of saying the point', b.line, b.text, 'Make the heading say the point, or ask the reader’s question.');
  if (/^(\d{1,2}[.)]?\s|0\d\b)|·/.test(b.text.trim())) add('house', 'soft', 'numbered-heading', 'numbered or decorative heading', b.line, b.text, 'Plain heading, no numbers or dots.');
}

// bold, bold-labelled lists, list share
const bolds = (frontText.match(/\*\*[^*\n]+\*\*/g) || []).length;
if (bolds > Math.max(3, paragraphs.length)) add('tell', 'soft', 'bold', `bold used ${bolds} times in ${paragraphs.length} paragraphs`, 0, '', 'At most one bold lead-in per paragraph, and only where it carries the argument.');
let inlineHeads = 0;
for (const b of listBlocks) for (const l of b.text.split('\n')) if (/^([-*+]|\d+[.)])\s+\*\*[^*]{1,60}(:\*\*|\*\*:)/.test(l)) inlineHeads++;
if (inlineHeads >= 3) add('tell', 'hard', 'inline-header-list', `${inlineHeads} bold-labelled list items in the body: reads like a generated listicle`, 0, '', 'Turn the list into prose. Bold labels are fine in the Sources list only.');
else if (inlineHeads) add('tell', 'soft', 'inline-header', `${inlineHeads} bold-labelled list item(s) in the body`, 0, '', 'Write it as a sentence, or keep a plain list.');
if (bodyWords + listWords > 200 && listWords / (bodyWords + listWords) > T.listShare) add('structure', 'soft', 'list-share', `${Math.round((100 * listWords) / (bodyWords + listWords))}% of the text is in bullet lists`, 0, '', 'Write the argument as prose. Keep lists for real lists: steps, signposts, sources.');

// connectors, hedges, repeated openings, groups of three
const connectorRe = /^(However|Moreover|Furthermore|Additionally|In addition|Importantly|Notably|Ultimately|Overall|Indeed|Interestingly|Crucially|Consequently|Therefore|Thus|Hence)\b/;
const connectorOpen = sentences.filter(s => connectorRe.test(s.text)).length;
if (sentences.length >= 15 && connectorOpen / sentences.length > T.connectorShare) add('tell', 'soft', 'connectors', `${connectorOpen} of ${sentences.length} sentences open with a connector word`, 0, '', 'Cut most connectors. The order of the sentences carries the logic.');
const hedges = count(/\b(may|might|could|perhaps|possibly|potentially|arguably|somewhat|relatively|fairly|seems?|appears? to)\b/gi, bodyText);
if (per1000(hedges) > T.hedgePer1000) add('tell', 'soft', 'hedge-fog', `hedging words ${per1000(hedges).toFixed(0)} per 1,000 words`, 0, '', 'Hedge once, where the doubt really is, with a condition and a number.');
const first = (s) => (s.text.match(/^[A-Za-z']+/) || [''])[0].toLowerCase();
for (let i = 2; i < sentences.length; i++) {
  const f = first(sentences[i]);
  if (f && f === first(sentences[i - 1]) && f === first(sentences[i - 2]) && !['the', 'we', 'it', 'a'].includes(f)) add('tell', 'soft', 'same-start', `three sentences in a row start with "${f}"`, sentences[i].line, sentences[i].text.slice(0, 80), 'Vary the openings, or merge.');
}
const triads = count(/\b[a-z]+(?:\s[a-z]+)?, [a-z]+(?:\s[a-z]+)?,? and [a-z]+(?:\s[a-z]+)?\b/g, bodyText);
if (triads >= 3 && per1000(triads) > 6) add('tell', 'soft', 'triads', `${triads} groups of three ("X, Y and Z")`, 0, '', 'Use the number of items the facts have. Two is often enough.');

// phrases copied from a text the house says never to copy (house.json noCopy, or --nocopy file): six words or more in a row
const noCopy = opt('nocopy') ? [{ file: opt('nocopy'), label: 'the reference text' }] : (HOUSE.noCopy || []).map(x => ({ file: HOUSE.resolve(x.file), label: x.label || 'the reference text' }));
let noCopyChecked = false;
for (const nc of noCopy) {
  const noCopyFile = nc.file;
  if (!existsSync(noCopyFile) || resolve(noCopyFile) === resolve(file)) continue;
  noCopyChecked = true;
  const norm = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/-\n/g, '').replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
  const N = 6;
  const src = norm(readFileSync(noCopyFile, 'utf8'));
  const grams = new Set();
  for (let i = 0; i + N <= src.length; i++) grams.add(src.slice(i, i + N).join(' '));
  const STOP = new Set('a an the and or but if then than that this these those is are was were be been being have has had do does did not no of in on at to for from by with as it its we our us you your they their them he she his her i my me so such there here what which who whom when where why how all any some more most much many few one two can could would should may might will just also only very same other into over under about up down out'.split(' '));
  const COMMON = /^(at the end of the|one of the most|in the first half of|on the other hand|as a result of the|for the first time in|at the same time as|in the long run|the rest of the)/;
  for (const b of scanBlocks.filter(b => !b.back)) {
    const w = norm(b.text);
    let i = 0;
    while (i + N <= w.length) {
      if (grams.has(w.slice(i, i + N).join(' '))) {
        let j = i + N; while (j < w.length && grams.has(w.slice(j - N + 1, j + 1).join(' '))) j++;
        const span = w.slice(i, j).join(' ');
        const len = j - i;
        const content = span.split(' ').filter(x => !STOP.has(x)).length;
        if (!(len < 9 && (COMMON.test(span) || content < 3))) add('house', len >= 9 ? 'hard' : 'soft', 'copied-text', `${len} words in a row match ${nc.label}`, b.line, `"${span}"`, 'Write it in our own words. Learn the move, never the sentence.');
        i = j;
      } else i++;
    }
  }
}

// ---------- the house's names (holdings, universe, ties) ----------
const namesFile = opt('names') || HOUSE.path('names.json') || join(ASSETS, 'names.json');
const NAMES = existsSync(namesFile) ? JSON.parse(readFileSync(namesFile, 'utf8')) : { holdings: [], universe: [], ties: [], common: [] };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (name, g = '') => new RegExp(`(^|[^A-Za-z0-9])${esc(name)}(?![A-Za-z0-9-])`, g);
const titleText = meta.title || '';
const mentions = (name, text = allText) => wordRe(name).test(text) || wordRe(name).test(titleText);
const countIn = (names, text) => names.reduce((a, n) => a + (text.match(wordRe(n, 'g')) || []).length, 0);
const bodyAll = blocks.filter(b => !b.back && b.kind !== 'markup').map(b => b.text).join('\n');

// Ties: writing about a company the AI's maker has a tie to needs the disclosure line.
const tied = (NAMES.ties || []).filter(t => (t.match || [t.name]).some(n => mentions(n)));
if (tied.length) {
  const tieText = allText + '\n' + (meta.notice || ''); // the disclosure usually sits in the notice line
  const disclosed = new RegExp('(' + HOUSE.tieWords.join('|') + ')').test(tieText);
  const inHeading = (t) => blocks.some(b => b.kind === 'heading' && (t.match || [t.name]).some(n => wordRe(n).test(b.text))) || (t.match || [t.name]).some(n => wordRe(n).test(titleText));
  const subjects = tied.filter(t => countIn(t.match || [t.name], bodyAll) >= 3 || inHeading(t));
  if (subjects.length && !disclosed) add('house', 'hard', 'tie-disclosure', `writes about ${subjects.map(t => t.name).join(', ')} with no ${HOUSE.tieLabel} tie disclosure`, 0, subjects.map(t => `${t.name}: ${t.tie || ''}`).join('; '), 'Add the disclosure: what the tie is, and that Claude, which drafted this, is not neutral on the company.');
  else if (subjects.length && !/not neutral/i.test(tieText)) add('house', 'soft', 'tie-wording', `ties to ${subjects.map(t => t.name).join(', ')}: the disclosure does not say Claude is not neutral`, 0, '', 'Say it plainly: Claude is not neutral on this company.');
  else if (!subjects.length && !disclosed) add('house', 'weak', 'tie-mention', `mentions ${tied.map(t => t.name).join(', ')} in passing`, 0, '', 'A passing mention (a data source, say) needs no disclosure. If the piece is about the company, add the tie line.');
}

// Spread chart: figures given as per cent should add to 100.
for (const m of raw.matchAll(/^```\s*(?:pie|spread)\s*\n([\s\S]*?)^```/gim)) {
  const vals = [...m[1].matchAll(/^(?!\s*(?:title|note|source):).+?(?:\||:)\s*([\d.,]+)\s*(?:%|per cent)?\s*$/gim)].map(x => parseFloat(x[1].replace(',', '.')));
  const sum = vals.reduce((s, v) => s + v, 0);
  if (vals.length && vals.every(v => v <= 100) && (sum < 98 || sum > 102)) add('house', 'soft', 'spread-sum', `spread chart figures add to ${Math.round(sum * 10) / 10}, not 100`, 0, '', 'Check the figures with the partners. Is cash missing, or a group left out?');
  if (vals.length > 7) add('house', 'soft', 'spread-groups', `spread chart has ${vals.length} groups`, 0, '', 'Keep it to six groups and cash; the builder folds the smallest into Other.');
}

// Public edition: no holdings, no performance figures, no company names.
if (edition === 'public') {
  if (/^```\s*(pie|spread)\b/im.test(raw)) add('public', 'hard', 'spread-chart', 'shows how the money is spread (a pie chart) in a public piece', 0, '```pie', 'The spread of the book is for the partners only. Cut the chart from the public edition.');
  if (meta.company || meta.ticker || meta.logo || meta.compare) add('public', 'hard', 'company-header', 'names a listed company in the front matter (company, ticker, logo or compare) of a public piece', 0, 'front matter', 'Public pieces name no listed companies. Remove these fields from the public edition.');
  for (const h of NAMES.holdings || []) { const hit = (h.match || [h.name]).find(n => mentions(n, bodyAll)); if (hit) add('public', 'hard', 'holding-named', `names a holding: ${h.name}`, 0, hit, 'Public pieces never name holdings. Describe the kind of business instead.'); }
  const common = new Set((NAMES.common || []).map(s => s.toLowerCase()));
  const held = new Set((NAMES.holdings || []).flatMap(h => h.match || [h.name]));
  const done = new Set();
  for (const u of NAMES.universe || []) {
    if (u.length < 4 || common.has(u.toLowerCase()) || done.has(u) || held.has(u)) continue;
    const n = countIn([u], bodyAll) + (wordRe(u).test(titleText) ? 1 : 0);
    if (n) { done.add(u); add('public', n >= 2 ? 'hard' : 'soft', 'company-named', `names a listed company${n >= 2 ? ` ${n} times` : ''}: ${u}`, 0, u, 'Public pieces name no listed companies (market abuse rules). Write about the industry. A data source can stay in Sources.'); }
  }
  const perfRe = /([+−-]?\d+(?:[.,]\d+)?\s?(?:%|per cent|percent))/g;
  for (const b of scanBlocks.filter(b => !b.back)) for (const m of b.text.matchAll(perfRe)) {
    const ctx = b.text.slice(Math.max(0, m.index - 90), m.index + 60);
    if (/\b(return(s|ed)?|performance|portfolio|we (made|gained|lost|returned)|gain(ed)?|beat|outperform(ed)?|underperform(ed)?|since inception|since we started|compound(ed)?|our (result|year)|the (?:firm|partner\w+)|the core|the shipping part|NAV|rose|fell|was up|was down|MSCI World|index)\b/i.test(ctx)) add('public', 'hard', 'performance-figure', 'performance figure in a public piece', b.line, snippetAt(b.text, m.index, m[0].length), 'Public pieces carry no performance figures.');
  }
  if (PAPER && !/is for information only and is not investment advice|not investment advice/i.test(raw) && !/^disclaimer:/im.test(raw)) add('structure', 'weak', 'disclaimer', 'no disclaimer line in the text (the builder adds the house line)', 0, '', 'Fine if built with scripts/build.mjs, which adds it.');
}

// ---------- structure ----------
const headingMatch = (re) => blocks.some(b => b.kind === 'heading' && re.test(b.text));
if (PAPER) {
  if (!/^\s*(signed off by|draft for the partners)/im.test(raw) && !/^status:/im.test(raw)) add('structure', 'weak', 'sign-off', 'no sign-off or draft line (the builder adds one from status:)', 0, '', 'Leave status: draft until the partners sign.');
  if (['research', 'note', 'monthly'].includes(type) && !briefBlocks.length && !meta.summary) add('structure', 'soft', 'in-brief', 'no "In brief" card', 0, '', 'Open with the answer in two or three sentences.');
  const numbers = count(/\b\d[\d,.]*\s?(%|per cent|bn|m|million|billion|x|times|days|years|SEK|USD|EUR|kr|kronor|\$)?/g, bodyText);
  if (numbers > 6 && type !== 'letter' && !headingMatch(/^(sources|references|notes)\b/i)) add('structure', 'soft', 'sources', `${numbers} numbers and no Sources section`, 0, '', 'Every number needs a source and a date, grouped in a Sources list at the end.');
  // words between headings
  let run = 0, runStart = 0;
  for (const b of blocks) {
    if (b.kind === 'heading') { run = 0; runStart = b.line; continue; }
    if (b.back || b.kind === 'markup') continue;
    run += words(b.text).length;
    if (run > T.wordsBetweenHeadings) { add('structure', 'soft', 'heading-gap', `more than ${T.wordsBetweenHeadings} words without a heading`, runStart || b.line, b.text.slice(0, 70), 'Add a heading that says the point or asks the reader’s question.'); run = -1e9; }
  }
  // the brief
  const briefText = briefBlocks.map(b => b.text).join(' ') || meta.summary || '';
  if (briefText && words(briefText).length > T.briefWords) add('structure', 'soft', 'brief-long', `In brief is ${words(briefText).length} words (aim: ${T.briefWords} or fewer)`, 0, briefText.slice(0, 80), 'Two or three sentences: the answer, the reason, what it means for us.');
  // question opening or closing
  const lastBody = sentences[sentences.length - 1];
  if (sentences[0] && /\?$/.test(sentences[0].text)) add('house', 'soft', 'question-open', 'opens with a question', sentences[0].line, sentences[0].text, 'Open with the finding. Question headings are fine; a question as the first line reads as a hook.');
  if (lastBody && /\?$/.test(lastBody.text)) add('house', 'soft', 'question-close', 'ends with a question', lastBody.line, lastBody.text, 'End on the last real point or the signposts.');
}
// the first sentence a reader meets carries the answer and stays short
const firstSentence = splitSentences((briefBlocks[0] || bodyBlocks[0] || { text: '' }).text)[0] || '';
if (firstSentence && words(firstSentence).length > T.firstSentence && type !== 'edit') add('structure', 'soft', 'first-sentence', `first sentence is ${words(firstSentence).length} words (aim: ${T.firstSentence} or fewer)`, 0, firstSentence.slice(0, 90), 'Lead with the finding and its number, in 25 words or fewer.');
// sentences carrying four numbers or more belong in a table
for (const s of sentences) {
  const nums = (s.text.replace(/\b(19|20)\d{2}\b/g, '').match(/\b\d[\d,.]*/g) || []).length;
  if (nums >= 4) add('structure', 'soft', 'number-dense', `sentence with ${nums} numbers`, s.line, s.text.slice(0, 90), 'Three or more related numbers read better in a small table.');
}
// process words on page one (about the first 250 words)
const pageOne = words(bodyBlocks.map(b => b.text).join(' ')).slice(0, 250).join(' ');
for (const m of pageOne.matchAll(/\b(version|reviewer|judges?|hostile reader|audit|dossier|workflow|optimi[sz]er|our method|the checker|the skill|prompt)\b/gi)) add('house', 'soft', 'process-word', 'process word on page one', 0, m[0], 'Readers want the finding, not how the paper was made.');

// ---------- rhythm ----------
const rhythm = [];
const judge = (label, value, ok, target, shown, hardFail = false) => rhythm.push({ label, value: shown, target, ok, hardFail: !ok && hardFail });
if (sentences.length >= 8) {
  const over25 = sentences.filter(s => s.words > 25).length / sentences.length;
  const cv = sl.sd / (sl.mean || 1);
  judge('mean sentence (words)', sl.mean, sl.mean >= T.meanSentence.min && sl.mean <= T.meanSentence.max, `${T.meanSentence.min} to ${T.meanSentence.max}, aim ${T.meanSentence.aim}`, sl.mean.toFixed(1), sl.mean > T.meanSentence.max);
  judge('sentences over 25 words', over25, over25 <= T.over25Share.max, `at most ${T.over25Share.max * 100}%, aim ${T.over25Share.aim * 100}%`, `${Math.round(over25 * 100)}%`, true);
  judge('longest sentence (words)', sl.max, sl.max <= T.maxSentence, `at most ${T.maxSentence}`, String(sl.max), true);
  judge('rhythm variation (sd/mean)', cv, cv >= T.cv, `at least ${T.cv} (Nomad 0.68)`, cv.toFixed(2));
}
if (paragraphs.length >= 3) {
  judge('longest paragraph (words)', pl.max, pl.max <= T.paragraph.max, `at most ${T.paragraph.max}`, String(pl.max), true);
  judge('mean paragraph (words)', pl.mean, pl.mean <= T.paragraph.meanMax, `at most ${T.paragraph.meanMax}, aim ${T.paragraph.aim}`, pl.mean.toFixed(0), true);
}
for (const s of sentences.filter(s => s.words > T.maxSentence).slice(0, 6)) add('rhythm', 'soft', 'long-sentence', `sentence of ${s.words} words`, s.line, s.text.slice(0, 100), 'Split it. One idea per sentence.');
for (const p of paragraphs.filter(p => p.words > T.paragraph.max).slice(0, 6)) add('rhythm', 'soft', 'long-paragraph', `paragraph of ${p.words} words`, p.line, p.text.slice(0, 90), 'Split it where the idea turns.');

// ---------- verdict ----------
const hard = findings.filter(f => f.level === 'hard');
const tellSoft = findings.filter(f => f.group === 'tell' && f.level === 'soft');
const tellsPer1000 = (tellSoft.length * 1000) / Math.max(totalWords, 1000);
const repeats = Object.entries(tellSoft.reduce((a, f) => ((a[f.id] = (a[f.id] || 0) + 1), a), {})).filter(([, n]) => n >= T.tellRepeat);
const rhythmFails = rhythm.filter(r => r.hardFail);
const otherSoft = findings.filter(f => f.level === 'soft' && f.group !== 'tell');
const rhythmMisses = rhythm.filter(r => !r.ok);
const reasons = [];
if (hard.length) reasons.push(`${hard.length} hard finding(s)`);
if (tellsPer1000 > T.tellsPer1000) reasons.push(`AI-tell density ${tellsPer1000.toFixed(1)} per 1,000 words`);
if (repeats.length) reasons.push(`repeated tells: ${repeats.map(([id, n]) => `${id} x${n}`).join(', ')}`);
if (rhythmFails.length) reasons.push(`reading limits broken: ${rhythmFails.map(r => r.label).join(', ')}`);
const verdict = reasons.length ? 'FAIL' : (tellSoft.length || otherSoft.length || rhythmMisses.length) ? 'REVIEW' : 'PASS';
const firstWords = [...briefBlocks, ...bodyBlocks].slice(0, 2).map(b => b.text).join(' ').split(/\s+/).slice(0, 60).join(' ');

const result = {
  file, type, edition, verdict, reasons,
  words: totalWords, bodyWords, sentences: sentences.length, paragraphs: paragraphs.length,
  hard: hard.length, tellsSoft: tellSoft.length, tellsPer1000: +tellsPer1000.toFixed(2), repeatedTells: repeats.map(([id, n]) => `${id} x${n}`),
  houseSoft: findings.filter(f => f.group === 'house' && f.level === 'soft').length,
  publicSoft: findings.filter(f => f.group === 'public' && f.level === 'soft').length,
  structureSoft: findings.filter(f => f.group === 'structure' && f.level === 'soft').length,
  noCopyChecked,
  rhythm, rhythmMisses: rhythmMisses.length,
  sentenceStats: { mean: +sl.mean.toFixed(1), median: sl.median, sd: +sl.sd.toFixed(1), cv: +(sl.sd / (sl.mean || 1)).toFixed(2), max: sl.max, over25: sentences.filter(s => s.words > 25).length, over30: sentences.filter(s => s.words > 30).length, under8: sentences.filter(s => s.words < 8).length },
  paragraphStats: { mean: +pl.mean.toFixed(1), median: pl.median, max: pl.max, p90: pl.p90 },
  rates: { questionsPer1000: +per1000(count(/\?/g, bodyText)).toFixed(1), wePer1000: +per1000(count(/\b(we|our|us)\b/gi, bodyText)).toFixed(1), iPer1000: +per1000(count(/\bI\b/g, bodyText)).toFixed(1), hedgesPer1000: +per1000(hedges).toFixed(1), bracketsPer1000: +per1000(count(/\(/g, bodyText)).toFixed(1), connectorShare: sentences.length ? +(connectorOpen / sentences.length).toFixed(3) : 0, listShare: +(listWords / Math.max(1, bodyWords + listWords)).toFixed(3) },
  findings, firstWords,
};

process.exitCode = verdict === 'FAIL' ? 1 : 0;
if (flag('json')) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const out = [];
  out.push(`partner-papers check: ${file}  (${type}, ${edition} edition)`);
  out.push(`${totalWords} words, ${sentences.length} sentences, ${paragraphs.length} paragraphs`);
  out.push(`VERDICT: ${verdict}${reasons.length ? '  (' + reasons.join('; ') + ')' : ''}`);
  out.push(`AI tells: ${tellSoft.length} soft (${tellsPer1000.toFixed(1)} per 1,000 words; fails above ${T.tellsPer1000}; the Nomad letters score 0.8)`);
  const show = (title, list) => {
    if (!list.length) return;
    out.push('', title);
    for (const f of list) out.push(`  ${f.line ? 'L' + f.line : '--'}  ${f.label}${f.snippet ? ': ' + (f.snippet.startsWith('"') ? f.snippet : '"' + f.snippet + '"') : ''}\n        fix: ${f.fix}`);
  };
  show('HARD (each one fails the draft)', hard);
  if (!flag('quiet')) {
    show('AI TELLS (fine once; fail in clusters)', tellSoft);
    show('HOUSE STYLE (check each)', findings.filter(f => f.group === 'house' && f.level === 'soft'));
    show('PUBLIC EDITION (check each)', findings.filter(f => f.group === 'public' && f.level === 'soft'));
    show('STRUCTURE', findings.filter(f => (f.group === 'structure' || f.group === 'rhythm') && f.level === 'soft'));
    show('FOR INFORMATION (weak signals, not counted)', findings.filter(f => f.level === 'weak'));
  }
  if (rhythm.length) { out.push('', 'READING RHYTHM'); for (const r of rhythm) out.push(`  ${r.ok ? 'ok  ' : r.hardFail ? 'FAIL' : 'MISS'}  ${r.label}: ${r.value} (target ${r.target})`); }
  out.push('', 'FIRST 60 WORDS (does a reader who stops here know the answer?)', `  ${firstWords}`);
  console.log(out.join('\n'));
}
