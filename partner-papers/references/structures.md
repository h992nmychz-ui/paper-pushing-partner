# Structures: the paper types

Each type has a fixed shape, so the partners always know where to look. The partners approve a type's structure before it is used. The shapes below are defaults drawn from the best owner letters and from papers that partners signed. A house can change any of them in its `house.md`.

Contents:
1. What every type shares
2. Research paper (partners' or public edition)
3. Annual letter to the partners
3b. First letter to the partners
4. Interim letter to the partners
5. Public letter
6. Monthly public letter
7. Public edition of an internal piece
8. Editing a draft
9. Holding papers (not built here)

## 1. What every type shares

**The draft is a Markdown file with front matter.** `scripts/build.mjs` turns it into the house PDF: logo top left, date top right, the In brief card, the sign-off line, page numbers, and in the public edition the cover and the disclaimer. By default page 1 is a plain cover (masthead, title, In brief, notice) and the text starts on page 2 at 11pt.

```markdown
---
title: What the new port fees change
type: research            # research | letter | monthly | note
edition: internal         # internal (the partners) | public (website)
date: 2027-03-14
status: draft             # draft until the partners sign; then: signed
---
```

- **Title.** Short and plain, sentence case, about six words or fewer: "What the new port fees change", "Annual letter 2027". The In brief carries the argument, so the title does not have to.
- **Headings.** The reader's question, or the point, in eight words or fewer, sentence case, no numbers or symbols. One heading every three or four paragraphs.
- **Status.** Leave `status: draft`. The builder then prints the draft line ("Draft for the partners to review. Not yet signed off."). Only the partners can sign a paper. When they have, set `status: signed` and the builder prints the firm's sign-off line with the date.
- **Do not write** the header, disclaimer or sign-off line in the body. The builder adds them, in the exact wording of the house profile.
- **Back matter** goes under these headings, in this order: Sources, Appendix. The tie disclosure is the `notice` line plus one Sources bullet, not a section.
- **Company, ticker and logo.** A research paper about a listed company shows the company above the title, as research reports do: `company: Network A Inc.`, `ticker: NYSE: NTA`, `logo: network-a-logo.svg` (the company's own logo file, in the paper's folder) and, for a comparison, `compare:`, `compare_ticker:` and `compare_logo:`, shown the same way. Every paper about a listed company shows logo, name and ticker for each company it is about, in order of relevance: the company the question is about goes in `company`, the one it is measured against in `compare`. When a paper covers more than two, show the two most relevant and name the rest in the text. Logos print in black and white. Get the logo from the company's press or brand page with the partners' OK to download it (name the file, source and size), or leave `logo` out: name and ticker alone are fine. Partners' edition only. The builder drops them from a public edition, and the checker fails a public piece that has them.
- **Notice.** `notice:` prints one short line under the In brief. It carries the tie disclosure (`house.md`, "Conflicts and tie disclosures"), so it stays at two sentences: "<AI>, an AI made by <maker>, drafted this paper. <Maker> works with both Network A and Network B on <what>, so <AI> is not neutral on either." The dated ties go as one bullet in Sources, and in full in the sources ledger. No long Disclosure section.
- **Charts.** No small caption under a chart or table. The heading and the text say what it shows.

## 2. Research paper

**Default shape.** Body 1,000 to 1,800 words; shorter when the answer is complete. One or two tables. A chart only when it carries the claim.

```markdown
## In brief
The answer, with its number and how sure we are. The main reason. What it means
for us. 60 words at most.

## <The question a partner asks first>
## <The next question>
...
## What do we not know?
## Sources
```

The middle sections are questions, ordered the way a partner would ask them. For a "why is X doing Y now" question, the analysis in `research.md` usually gives these, each written as the question it answers:

| Step | Typical heading | What goes in it |
|---|---|---|
| The trigger | What changed, and when? | The dated event that makes it a "now" question, with its source. Check the premise here: is it new, is it big? |
| The facts | What do we know? | Five to eight dated facts, each sourced, kept apart from our reading of them. A table works well. |
| The explanations | Which explanations fit the evidence? | Three to five, including the dull one (accounting, timing, a calendar) and "nothing new". A table: explanation, what we would see if true, what we see, verdict. |
| The base rate | How often do companies do this, and what followed? | Optional. Start from what usually happens, then adjust. |
| The owner's view | What does it mean for the business in ten years? | Spending that builds something lasting, or spending to keep up with rivals. Supply, rivals, what management is paid on. |
| The price | What does the price assume? | Partners' edition only, optional. |
| What do we not know? | (fixed heading) | The gaps, in plain lines. What we could not verify, what nobody outside the company can know. |
| What would change our view | (fixed heading, only when asked) | Three to five signposts, each observable and dated, and which way each moves us. A table: signpost, where to look, when, what it would mean. |
| How we use it | (fixed heading, only when asked) | Partners' edition: what the finding means for their decision, put as a question to the partners. Public edition: how the finding fits how the firm thinks about the industry. Never a recommendation. |

**A research note answers the question and stops.** By default it has no "What would change our view", no "How we use it" and no reading list, unless the partners ask for them. The note is read on paper, so links and decision sections do not belong in it. Keep links and signposts in the sources ledger. For a partners' research note the builder prints a "Read and checked by a partner" block (name, signature, date) at the end instead of a draft label: the partners read the printed note and sign it by hand.

**Write the body so the reader keeps going** (`voice.md`, "Keep them reading"): open on the dated event, not on the question; one puzzle planted early; people who act; each section handing on to the next.

**The In brief carries a likelihood word** when the answer is a judgement: "We think it likely (about two chances in three) that ...". Date each judgement: "our own judgement, not a calculation, made on 14 March".

**Sources.** Grouped under short bold labels, publisher, document and date, no links:

```markdown
- **Company filings:** <company> annual report 2026 (note 6), published <date>. Third-quarter report 2027.
- **Industry data:** <publisher>, <document>, <date>.
- **Press:** <outlet>, <date>.
```

Keep the full sources ledger, with links and the date each was read, as a separate file you hand back. The paper stays airy; the ledger lets a partner check any number.

**Public edition.** No company names (write about the industry), no "what the price assumes", no buy, sell or valuation words. The builder adds the cover and the disclaimer. When the industry includes a company with a tie to the AI's maker, keep a short disclosure.

## 3. Annual letter to the partners

**Default shape** (the owner-letter skeleton shared by Nomad, Berkshire and Fundsmith). Title "Annual letter 2027". As long as the content needs, up to about 2,500 words. Keep it as plain as the Nomad letters: few headings, one table, one chart, no padding. A short honest letter beats a padded one. Never fill.

The input is the partners' brief: the questions in `assets/briefs/letter.md`, gathered in the discussion described in `intake.md`, or notes that cover them. Use only the sections the brief gives material for, in this order:

1. **The year in three lines** (no heading). The result beside the yardstick, the main reason, and the one decision or event that mattered most. It must pass the first-line test.
2. **Results.** A small table of the figures in the brief, each with its period and start date. Then one sentence on what they cannot tell yet, and what 100 in the firm's currency from the start has become, if the brief allows it. Say what the figures are: the partners' own holdings, or a model portfolio. Label a model portfolio "a hypothetical figure". Never compute a figure the brief does not give.
3. **How the money is spread.** The pie chart from the partners' figures (see below), then two to four sentences: what the groups are, how much sits in the five largest holdings, how much is cash, and what changed since the last letter and why. Partners' edition only. The public edition drops the chart and every weight.
4. **What we decided.** Each decision with its reason and the rule behind it. Holding still is a decision and gets reported as one.
5. **How the businesses did.** What happened inside the largest holdings: sales, margins, a big decision by management. Business results, not share prices.
6. **What we got wrong.** Each mistake: what happened, what we missed, where it came to light, the cost if the brief gives it, the rule that changed. Mistakes come early in the letter, never after the thanks.
7. **One idea.** One lesson or rule change, under a question heading, 300 to 800 words. The idea comes from the brief.
8. **The market or the cycle.** The firm's view of the industries it follows and the signposts written down in advance, with dates. Only when the brief has them.
9. **What we will judge ourselves on.** The plans in the brief, written as checkable things the partners will report on next time. No forecasts of markets or prices.
10. **Housekeeping.** Registration, admin, where the records live, and the AI's ties if it drafted analysis in the year.
11. **Thanks** tied to an act, only if the brief supports it.

Then the sign-off (from the builder) and, if needed, an appendix with the full tables.

**The spread chart.** Write it in the draft as a fenced block. The builder draws a pie in one colour scale, cash in grey, with the names and figures in a table beside it:

```pie
title: How the money is spread, 31 December 2027
Consumer brands | 34
Exchanges and data | 22
Ports and logistics | 12
Cash | 9
```

Six groups and cash at most. Keep the groups and their order the same from letter to letter, so a shade always means the same group. Use the partners' figures exactly; if they do not add to 100, ask (the checker flags it). Never in a public piece (the checker fails it).

## 3b. First letter to the partners (inaugural)

Written once, before or as the partners' capital goes in. Its job is to set expectations the later letters are judged against, so it is about intent, not holdings. Nomad's first letter did this; take its moves (say what we aim for and how we will be judged, admit what can go wrong, ask for patience), never its sentences.

- **No In brief.** The first letter reads from the top. The cover holds the title only.
- **No headings:** running text in this order. The parts below are the order of the paragraphs, not headings.
- **What we are setting out to do:** the aim and the yardstick, in the firm's currency, over years.
- **How the money is spread:** the pie, with one line on why each part is there.
- **How we choose a business:** the rules in plain words. Name only the holdings the partners pick, as examples, never the full list.
- **What you can expect from us:** bad years, how often we write, what we report, what we will never do.
- **What we will attempt in the first year:** dated, checkable.
- **What we ask of you:** usually patience. Then the sign-off.

No result section unless the partners ask for one; a model-portfolio result is marked as model.

## 4. Interim letter to the partners

Title "Interim letter 2027". A status check, 600 to 1,200 words, in the same order: the half year in three lines, results, how the money is spread, what we decided, how the businesses did (short), any mistake, one short idea (300 words at most), what we will judge ourselves on, housekeeping.

## 5. Public letter

From the partners to readers of the firm's website, twice a year by default. How we think and what we got wrong, with no figures, no holdings, no trades and no company names. 600 to 1,200 words. Open with the point. A mistake is told as a lesson, without numbers that would show the book. The builder adds the cover and the letter disclaimer. The promise these letters keep: when our reasoning proves wrong, the next letter says so.

## 6. Monthly public letter

A short public letter on a fixed day each month, 300 to 700 words, with new substance (never a retelling of a paper). Default order:

```markdown
---
title: <the finding, short>
type: monthly
edition: public
---
## In brief
## <The question>
## <What the data shows>
## <Why>
## What could prove us wrong
## What would change our view     (dated signposts)
## Sources
```

## 7. Public edition of an internal piece

Same ideas, public rules (`house.md`, "Compliance by audience"). Work through the internal text line by line:

| Internal text has | Public edition does |
|---|---|
| A holding or listed company named | Describes the kind of business: "a regional holding company", "a ports operator" |
| Performance figures, weights, trades, timing | Removed. Keep the lesson, drop the number. |
| Cheap, dear, times earnings, upside, a price view | Removed. Public pieces take no view on any share, stated or implied. |
| A partner's name on a view | "We", or "one of us" where the disagreement is the point |
| Internal names (tools, log ids, tracker names) | Removed or explained in plain words |

Keep the structure and the ideas: a reader of both versions should recognise the same letter. Run the checker with `--edition public` and clear every hard finding and every company name. Hand back a short table of what changed and why.

## 8. Editing a draft

When asked to fix a draft ("this reads like AI", "make it sound like us"):

- Keep every fact, every number and the author's angle. Add nothing new. Where a fact needs a source the draft lacks ("according to industry reports"), name the source if you can find it, or mark it for the author to supply. Never invent one.
- Keep the length or cut it. An edit that grows the draft is a rewrite.
- Fix in place: the heading states the point, the first sentence gives the finding, the lists become prose, the AI vocabulary goes.
- Run the checker before and after, and report both verdicts in one line each.
- Return the fixed text first, then one line per kind of change.

## 9. Holding papers

Some firms keep standing papers on each holding: a position paper, a business paper, a log of material events. These are not built here. If the firm has its own brief for them, its `house.md` says where it is. Follow that brief for structure and content; this skill's voice rules and checker still apply.
