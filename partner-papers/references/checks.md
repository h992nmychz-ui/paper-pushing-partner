# The checker and the builder

All three are plain Node scripts with no packages to install. Run them from the skill folder, or give full paths. Each reads the house profile from `--house <dir>`, the environment variable `PARTNER_PAPERS_HOUSE`, or `~/.partner-papers/house/` (`house.md` in this folder explains the profile). With no profile they use neutral defaults.

## scripts/check.mjs

```bash
node scripts/check.mjs draft.md                     # type and edition from the front matter (default: research, internal)
node scripts/check.mjs draft.md --edition public    # adds the public-edition rules
node scripts/check.mjs draft.md --type letter --json
node scripts/check.mjs draft.md --house ~/firms/northgate
```

It reads the draft, leaves the front matter, Sources and other back matter out of the prose measures, and reports:

| Group | What it catches | Source of the list |
|---|---|---|
| HARD | One hit fails the draft. Chatbot leftovers, knowledge-cutoff talk, placeholders and `[check:` markers, citation debris, the hardest AI words (delve, tapestry, testament), puffery, "In conclusion", three or more bold-labelled bullets, emoji, em dashes, arrows, hashtags, Nomad's coined phrases, nine or more words in a row copied from a reference text, a tied company written about with no tie disclosure. From the house profile: phrasing the partners rejected and names the house never uses. Public edition: a holding named, a listed company named twice or more, a performance figure, a reported trade. | `assets/tells.json`; the house profile's `tells.json` and `names.json` |
| AI TELLS | Soft signs from Wikipedia's "Signs of AI writing": inflated importance, trailing "-ing" judgements, "not just X but Y", vague attribution, signposting, stacked connectors, the AI word list, Title Case and label headings, heavy bold, hedging fog, three sentences with the same opening, clusters of "X, Y and Z". Fine once; a cluster fails. | `assets/tells.json` |
| HOUSE STYLE | Hype and empty praise, exclamation marks, "&" and "/", "percent", decimal commas, US spelling, "we are watching", credential openers ("As investors, we"), reader prompts ("your turn"), a question as the first or last line, numbered headings, more than one "X, not Y", process words on page one, six to eight words copied from a reference text, and the house's own soft patterns. | `assets/tells.json`, the script, the house profile's `tells.json` |
| PUBLIC EDITION | A listed company named once, buy and sell words, valuation words, present-tense holding claims. | the house profile's `names.json`, `assets/tells.json` |
| STRUCTURE | No In brief, a brief over 60 words, a first sentence over 25 words, more than 300 words without a heading, a sentence carrying four numbers or more (make a table), lists doing the arguing, numbers with no Sources section. | the script |
| FOR INFORMATION | Weak signals that human writers also use. Listed, not counted. | |
| READING RHYTHM | Sentence and paragraph measures against the limits below. | the script |

**Verdict.**
- **FAIL**: any hard finding; AI tells above 3 per 1,000 words (pieces under 1,000 words are measured as if they had 1,000); the same soft tell three times or more; or a reading limit broken (mean sentence over 18 words, more than a quarter of sentences over 25 words, any sentence over 35, mean paragraph over 70 words, any paragraph over 110).
- **REVIEW**: anything soft, or a rhythm aim missed. Judge each item.
- **PASS**: nothing found.

**Ready to hand over** means: no hard findings, AI tells at 1.5 per 1,000 words or fewer, every reading limit met, and each REVIEW item either fixed or a deliberate choice you can explain.

**Where the limits come from** (measured in December 2026):

| Text | Verdict | AI tells per 1,000 | Mean sentence | Over 25 words | Longest | Paragraph mean, max |
|---|---|---|---|---|---|---|
| Four papers signed by partners | PASS or REVIEW | 0 to 2 | 15.0 to 17.5 | 10% to 23% | 27 to 34 | 27 to 67, 68 to 109 |
| Nomad letters, 112,000 words | FAIL (house rules, length) | 1.2 | 20.7 | 32% | 95 | 87, 657 |
| An AI-written test draft | FAIL | 19 | 15.4 | 7% | 26 | 31, 43 |

The signed papers set the reading limits; every draft their partners sent back broke them. The Nomad letters set the AI-tell level: human writing of the kind we want scores about 1 per 1,000 words. The AI test draft shows the other end: its sentences are a fine length, and it still fails on vocabulary, structure and leftovers. Length alone does not make text human.

**What the checker cannot see.** Whether the answer is right, whether the first lines give it, whether a number is true, whether the voice is the firm's, whether a paragraph says anything. It prints the first 60 words so you can judge the bottom line. The rest is the read-aloud pass, the ten reader tests in `house.md` and the hostile reader.

**False alarms.** "Fund" is fine when it names someone else's fund. "Sold" in "the company sold more cars" is not a recommendation. A data publisher named once as a source needs no tie disclosure. "Strong dollar" is not praise. Do not twist a good sentence to quiet the checker; note the false alarm in the hand-back instead.

**The copy check** reads the reference texts in the house profile (or the file given with `--nocopy <file>`) and flags runs of six words or more that also appear there (nine or more fail). Common phrases made of small words are ignored. A firm that takes the Nomad letters as its model puts their text there, for its own private use. If no reference text is found, the JSON output says `"nomadChecked": false`.

## The house lists

House patterns and names are edited directly in the house profile. There is no build step.

**`tells.json`**: extra patterns for the checker, such as rejected phrases and forbidden names.

```json
{
  "items": [
    {
      "id": "house-fund",
      "group": "house",
      "level": "soft",
      "label": "\"fund\" used for the firm",
      "patterns": ["\\bour fund\\b", "\\bthe fund\\b"],
      "fix": "We invest our own capital. Write \"the firm\" or \"the partnership\".",
      "case": true
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `id` | a short unique name |
| `group` | `house` (house style), `public` (public edition only) or `tell` (a sign of AI writing) |
| `level` | `hard` (one hit fails), `soft` (counted, judged) or `weak` (listed only) |
| `label` | what the checker prints |
| `patterns` | regular expressions, as strings |
| `fix` | one line on what to write instead |
| `case` | optional; `true` makes the patterns case-sensitive |

**`names.json`**: the company names the checker looks for.

```json
{
  "holdings": [{ "name": "Harbour Ports plc", "match": ["Harbour Ports", "HBP"] }],
  "universe": [{ "name": "Network A Inc.", "match": ["Network A"] }],
  "ties": [{ "name": "Network A Inc.", "match": ["Network A"], "tie": "partner of the AI's maker on shopping agents", "since": "2026-09-02" }],
  "common": ["Apple", "Shell"]
}
```

| Field | Meaning |
|---|---|
| `holdings` | what the firm owns. A public piece that names one fails. |
| `universe` | listed companies the firm follows, in the same form. Named once in a public piece: flagged. Twice or more: fails. |
| `ties` | companies with a commercial tie to the AI's maker, with the tie and the date it began. A paper about one with no disclosure fails. |
| `common` | names that are also ordinary words, matched with more care. |

**Keeping them fresh.**
- Holdings, the universe and ties: edit `names.json` when the portfolio, the universe or a tie changes. A new tie found while researching goes in the hand-back first, then into the file.
- A phrasing the partners reject: add an item to `tells.json`, and add a dated line to the house profile's `lessons.md`.
- The general AI-sign list lives in `assets/ai-signs.json` and `assets/tells.json`. Those ship with the skill; leave them alone and put house additions in the house profile.

## scripts/build.mjs

```bash
node scripts/build.mjs draft.md --out <folder>            # writes draft.html and draft.pdf
node scripts/build.mjs draft.md --out <folder> --preview  # also writes page images, to look at the result
node scripts/build.mjs draft.md --no-pdf                  # HTML only
```

Front matter:

| Field | Values | Default |
|---|---|---|
| title | short, plain, sentence case | required |
| type | research, letter, monthly, note | research |
| edition | internal, public | internal |
| date | YYYY-MM-DD | today |
| status | draft, signed | draft |
| cover | true, false | true for public, false for internal |
| subtitle | a line under the title | none |
| period | letters: "For the period ended 31 December 2027" | none |
| positions | public research disclaimer: what the firm may hold | from `house.json`, else "companies in the industries discussed" |
| disclaimer | replaces the default line; `none` removes it | by type and edition |
| summary | the In brief text, when the body has no `## In brief` | none |
| notice | one short line under the In brief (the tie disclosure) | none |
| company, ticker, logo, compare, compare_ticker, compare_logo | the company block above the title, partners' edition only | none |

What it adds, so the draft does not: the logo text and date header; the cover in the public edition (RESEARCH or LETTER tag); the In brief card; the disclaimer for the type and edition; the sign-off line from `status`; the confidentiality footer in the partners' edition; page numbers. The firm's name, legal name and exact lines come from `house.json`. With no house profile the builder uses neutral wording and names no firm. A closing run of Sources, Notes, Disclosure and Appendix sections is set smaller as back matter; a Disclosure placed early stays full size. Type is Manrope throughout (bundled, SIL Open Font Licence).

Default layout, which a house can change: page 1 is a plain cover (masthead, title, In brief, notice at the foot), the text starts on page 2, and body text is 11pt. A partners' research note ends with a "Read and checked by a partner" block, signed by hand.

Charts: put the image beside the draft and write `![Alt text with the data](chart.png)`. Follow the chart rules in `house.md` ("Format choices"). No small caption under a chart or table.

The spread chart (letters, partners' edition only) is a fenced block the builder draws itself: a pie in one colour scale, cash in grey, and the names and figures in a table beside it, with no numbers on the slices. See `structures.md` §3. Six groups and cash at most; more are folded into Other. The checker fails a pie in a public piece and flags figures that do not add to 100.

```pie
title: How the money is spread, 30 June 2027
Exchanges and data | 22
Cash | 9
```

## scripts/brief.mjs

```bash
node scripts/brief.mjs new letter --kind interim --period "first half 2027" --out <folder>/brief.md
node scripts/brief.mjs check <folder>/brief.md          # READY, or the open must questions
node scripts/brief.mjs check <folder>/brief.md --json
node scripts/brief.mjs guide --out guide.md             # the partners' guide paper; then build.mjs guide.md
```

The questions live in `assets/briefs/letter.md` and `research.md`, one per line: `L3 · must · question`. Answers go on the lines below. A question counts as answered when anything but an empty bullet sits under it ("none" counts). When a question changes, edit it there; the guide paper is rebuilt from the same files, so the two never drift apart.

## Open markers

A `[check: ...]` marker in a draft is listed as an open marker for the partners (soft). With `status: signed`, `--final`, or in a public piece, it is a hard finding: nothing unresolved goes out.

After building, look at the page images: the title fits, tables do not split badly, nothing runs off the page.
