// The house profile: everything that belongs to one firm, kept outside the skill so the skill stays firm-neutral.
// Looked for in this order: --house <dir>, the PARTNER_PAPERS_HOUSE environment variable, ~/.partner-papers/house.
// Files (all optional): house.json, house.md, lessons.md, names.json, tells.json, cover-letter.jpg, cover-research.jpg.
// With no profile the neutral defaults below are used. See references/house.md.
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, isAbsolute } from 'node:path';

export const DEFAULTS = {
  name: 'The Partnership',            // how the firm is named in running text and in the PDF title
  logoMain: 'Partnership',            // the bold word of the masthead logo
  logoSub: '',                        // small words beside it; use | for a line break, e.g. "Investment|Management"
  footer: 'Private and confidential. For the partners only.',
  signoff: 'Signed off by the partners, {date}.',
  draftLine: 'Draft for the partners to review. Not yet signed off.',
  monthlyLabel: 'Monthly',
  positions: 'the companies discussed',
  publicResearchDisclaimer: 'This article is for information only and is not investment advice. {name} and its partners may hold positions in {positions}.',
  publicLetterDisclaimer: 'This letter is for information only and is not investment advice.',
  internalResearchLine: 'Research drafted with AI. Not investment advice.',
  dotNames: [],                       // names that end in a full stop ("Acme."), so they do not end a sentence
  tieWords: ['Anthropic', 'Claude'],  // a tie disclosure must name one of these (the AI and its maker)
  tieLabel: 'Anthropic',
  noCopy: [],                         // text files whose sentences must never be copied: [{ "file": "...", "label": "the Nomad letters" }]
  draftLineExtra: [],                 // extra openings that mark a sign-off or draft line
};

export function loadHouse(argv = process.argv.slice(2)) {
  const i = argv.indexOf('--house');
  const home = process.env.HOME || process.env.USERPROFILE || '';
  const dir = [i >= 0 ? argv[i + 1] : '', process.env.PARTNER_PAPERS_HOUSE, join(home, '.partner-papers', 'house')]
    .filter(Boolean).map(d => resolve(d)).find(d => existsSync(d)) || '';
  let cfg = {};
  if (dir && existsSync(join(dir, 'house.json'))) cfg = JSON.parse(readFileSync(join(dir, 'house.json'), 'utf8'));
  const house = { ...DEFAULTS, ...cfg, dir };
  house.path = (f) => (dir && existsSync(join(dir, f)) ? join(dir, f) : '');
  house.resolve = (f) => (isAbsolute(f) ? f : f.startsWith('~') ? join(home, f.slice(1)) : join(dir || '.', f));
  house.fill = (s, vars = {}) => String(s).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : k in house ? house[k] : `{${k}}`));
  return house;
}
