#!/usr/bin/env node
// The partners' brief: the questions Claude needs answered before it ghost-writes a letter or starts a paper.
//   node brief.mjs new letter|research [--kind interim|annual|monthly|public] [--period "first half 2027"] [--due 2027-07-15] --out <file>
//   node brief.mjs check <brief.md> [--json]   which "must" questions are still open; READY when none are
//   node brief.mjs guide [--out <file.md>]     the partners' guide (assets/briefs/guide.md with the question lists filled in)
// Question lines look like:  L3 · must · What did the core return ...   Answers go on the lines below, until the next question.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BRIEFS = join(ROOT, 'assets', 'briefs');
const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : undefined; };
const Q = /^([LR]\d+[a-z]?)\s*·\s*(must|good)\s*·\s*(.+)$/;
const EMPTY = /^\s*(-|\*|•)?\s*(\[?(unanswered|blank|tbd|todo|\?)\]?)?\s*$/i;

function parse(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const meta = {};
  let i = 0;
  if (lines[0] === '---') {
    for (i = 1; i < lines.length && lines[i] !== '---'; i++) { const m = lines[i].match(/^(\w+):\s*(.*)$/); if (m) meta[m[1]] = m[2].trim(); }
    i++;
  }
  const qs = [];
  let section = '', cur = null;
  for (; i < lines.length; i++) {
    const l = lines[i];
    const h = l.match(/^##\s+(.*)$/);
    const q = l.match(Q);
    if (h) { section = h[1].trim(); cur = null; continue; }
    if (q) { cur = { id: q[1], level: q[2], q: q[3].trim(), section, answer: [] }; qs.push(cur); continue; }
    if (cur && !EMPTY.test(l)) cur.answer.push(l.replace(/^\s*[-*•]\s?/, '').trim());
  }
  for (const x of qs) { x.answer = x.answer.join(' / '); x.answered = x.answer.length > 0; }
  return { meta, qs };
}

const cmd = argv[0];
if (cmd === 'new') {
  const type = argv[1];
  const tpl = join(BRIEFS, `${type}.md`);
  if (!existsSync(tpl)) { console.error(`usage: node brief.mjs new letter|research --out <file>  (no template for "${type}")`); process.exit(2); }
  const out = opt('out');
  if (!out) { console.error('give --out <file>'); process.exit(2); }
  let t = readFileSync(tpl, 'utf8');
  for (const k of ['kind', 'period', 'due']) if (opt(k)) t = t.replace(new RegExp(`^${k}:.*$`, 'm'), `${k}: ${opt(k)}`);
  t = t.replace(/^---\n/, `---\ncreated: ${new Date().toISOString().slice(0, 10)}\n`);
  mkdirSync(dirname(resolve(out)), { recursive: true });
  if (existsSync(out)) { console.error(`${out} exists; not overwritten`); process.exit(1); }
  writeFileSync(out, t);
  console.log(`brief: ${out}`);
} else if (cmd === 'check') {
  const f = argv[1];
  if (!f || !existsSync(f)) { console.error('usage: node brief.mjs check <brief.md> [--json]'); process.exit(2); }
  const { meta, qs } = parse(readFileSync(f, 'utf8'));
  const must = qs.filter(x => x.level === 'must'), good = qs.filter(x => x.level === 'good');
  const open = must.filter(x => !x.answered);
  const res = {
    file: f, brief: meta.brief || '', kind: meta.kind || '', period: meta.period || '',
    ready: qs.length > 0 && open.length === 0,
    must: { answered: must.length - open.length, total: must.length, open: open.map(x => ({ id: x.id, q: x.q })) },
    good: { answered: good.filter(x => x.answered).length, total: good.length, open: good.filter(x => !x.answered).map(x => ({ id: x.id, q: x.q })) },
    questions: qs,
  };
  if (argv.includes('--json')) { console.log(JSON.stringify(res, null, 1)); process.exit(0); }
  if (!qs.length) { console.log(`${f}: no questions found (lines like "L3 · must · ...")`); process.exit(1); }
  console.log(`${res.ready ? 'READY' : 'NOT READY'}  ${meta.brief || 'brief'}${meta.kind ? `, ${meta.kind}` : ''}${meta.period ? `, ${meta.period}` : ''}`);
  console.log(`must: ${res.must.answered} of ${res.must.total} answered${open.length ? `. Open: ${open.map(x => x.id).join(', ')}` : ''}`);
  for (const x of open) console.log(`  ${x.id}  ${x.q}`);
  console.log(`good to have: ${res.good.answered} of ${res.good.total} answered`);
} else if (cmd === 'guide') {
  let t = readFileSync(join(BRIEFS, 'guide.md'), 'utf8');
  const render = (type) => {
    const { qs } = parse(readFileSync(join(BRIEFS, `${type}.md`), 'utf8'));
    let s = '', sec = '';
    for (const x of qs) {
      if (x.section !== sec) { sec = x.section; s += `\n### ${sec.replace(/^\d+\.\s*/, '')}\n\n`; }
      s += `- ${x.q}${x.level === 'must' ? ' (must)' : ''}\n`;
    }
    return s.trim();
  };
  t = t.replace('{{letter}}', () => render('letter')).replace('{{research}}', () => render('research'));
  const out = opt('out');
  if (out) { writeFileSync(out, t); console.log(`guide: ${out}`); } else process.stdout.write(t);
} else {
  console.error('usage: node brief.mjs new|check|guide ...  (see the top of this file)');
  process.exit(2);
}
