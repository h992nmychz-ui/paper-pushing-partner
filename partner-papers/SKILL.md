---
name: partner-papers
description: Writes an investment partnership's papers and letters bottom line first, in the candid owner's voice of the Nomad Investment Partnership letters, in short sentences, free of the signs of AI writing, and checked against the firm's own house and compliance rules. Use it whenever someone asks for a letter to partners or investors, an annual or interim letter, a first letter, a research note or question-led paper ("why is this company doing X now?"), a monthly or public letter, a public edition of an internal piece, an owner-style letter in the manner of the Nomad letters, or a fix for investment writing that reads like AI. Use it even when the request only says report, write-up, memo or note, as long as the reader is a partner or investor in the firm. Not for social media posts, marketing copy or job applications.
compatibility: Node 18 or later. Google Chrome for the PDF. macOS for the page previews.
---

# partner-papers

A firm's papers and letters are the record its partners will judge themselves by in ten years. They must be true, easy to read for partners who read the top first, and plainly written by people. Short sentences help every reader, including readers with dyslexia. This skill rests on three borrowed ideas and three scripts:

- **Bottom line first** (Barbara Minto's Pyramid Principle). The answer opens the paper and every section.
- **The owner's candour of the Nomad letters.** The bad number first, mistakes priced, businesses explained through what their customers do, everything judged over years. Take their moves, never their sentences or phrases.
- **Short sentences.** About 16 words a sentence and 50 words a paragraph. The limits were set on papers that partners approved, and on drafts they sent back.
- `scripts/check.mjs` catches signs of AI writing, house and compliance breaks and reading-rhythm problems. `scripts/build.mjs` makes the house PDF, with the partners' spread chart. `scripts/brief.mjs` keeps the partners' brief: the questions to answer before a letter.

## The house profile

Everything that belongs to one firm lives outside this skill, in a private house profile: the firm's name and wording, its compliance rules, the partners' corrections, its holdings and its rejected phrases. The scripts read it from `~/.partner-papers/house/`, from `--house <dir>`, or from the environment variable `PARTNER_PAPERS_HOUSE`. With no house profile the skill still works, with neutral defaults. `references/house.md` explains the files and gives a template.

**Read first, every time:**

- With a house profile: its `lessons.md` (the partners' dated corrections, which win over everything else here), then its `house.md` once per session (compliance, tie disclosures, exact wording).
- With no house profile: `references/house.md`, for the default rules. Say in the hand-back that no house profile was found, and offer to set one up.

## Pick the job

| The request | Job | Read | Shape |
|---|---|---|---|
| A paper that answers a question: "why is X doing Y", "what does Z mean for us" | Research paper | `research.md`, `voice.md` | `structures.md` §2 |
| "Help us ghost-write our letter", notes, voice memos | Letter to the partners | `intake.md`, `ghostwriting.md`, `voice.md` | §3 annual, §3b first letter, §4 interim |
| "We need to write our letter", "what do you need from us?" | The discussion first | `intake.md` | the brief |
| The public letter, the monthly letter | Public writing | `voice.md`, the public rules in `house.md` | §5, §6 |
| "Make the public version of this" | Public edition | the public rules in `house.md` | §7 |
| "This reads like AI", "make it sound like us" | Edit | `ai-tells.md`, `voice.md` | §8 |
| Papers on single holdings, if the firm keeps them | Holding papers | the firm's own brief, named in its `house.md` | §9 |

If the request does not say who reads it, write the partners' edition (`edition: internal`) and say so in the hand-back. Partners often dictate, so an odd word is usually a misheard name. Read it by sound and list your reading among the questions.

## The process

1. **Frame.** Note for yourself, one line each: who reads it, which edition, the decision it serves, the type.
2. **Gather.**
   - Research: ask the premise questions first (at most three, `intake.md`), check the question's premise, list three to five explanations before searching, primary sources first, keep a sources ledger (`research.md`).
   - Letters: fill the partners' brief (`intake.md`). With no notes, run the discussion and do not draft yet. With notes, fill the brief from them, sort each point into the six piles, and turn gaps into `[check: ...]` markers and questions (`ghostwriting.md`).
   - Ties: if the paper is about a company, search for a commercial tie between that company and the maker of the AI model, and prepare the disclosure (`references/house.md`, "Conflicts and tie disclosures").
3. **Write the In brief first.** The answer or the result, with its number, in 60 words or fewer. If you cannot write it yet, you are not ready to draft: go back to step 2.
4. **Plan, then get the plan approved.** For research papers and letters, write `plan.md` before drafting: the one question in a line, the draft In brief, four to six headings in reading order (each a claim that answers part of the question and leads to the next), one line on what proves each, and what you leave out. Show it to the partners and draft only on their yes. A paper that answers several questions at once has no thread to follow. Each section opens with its own answer.
5. **Draft in the house voice** (`voice.md`). Sentences of mixed length averaging about 16 words, paragraphs of about 50, each term explained where it first appears, every number with its unit, period and source, a table for three or more related numbers, and four to six of the owner's moves chosen for the content.
6. **Check.** Run `node scripts/check.mjs <draft.md>` (add `--edition public` for public pieces). Clear every hard finding and judge every REVIEW item (`checks.md`). Then run the ten reader tests (`references/house.md`), and read the In brief and first paragraph aloud.
7. **Hostile reader.** If you can start a subagent, give it only the draft and the sources ledger. Ask for the weakest claim, the number most likely to be wrong, and every sign of machine writing. Otherwise do the pass yourself as a sceptic: read the sources again first, then the draft. Fix what it finds, run the checker again, and say in the hand-back which fixes nobody re-read.
8. **Build.** `node scripts/build.mjs <draft.md> --out <folder> --preview`. Look at the page images before handing over.

## Lines that never move

Each one has a reason, and the reasons are why they do not bend.

- **No em dashes or en dashes, anywhere.** They are the best-known sign of AI text.
- **The AI never recommends buying, selling or holding, in any edition.** It is not licensed to advise, and the decisions belong to the partners. Put a decision to them as a question. Reporting a decision they made is fine.
- **Public pieces show nothing of the book.** No holdings, no listed company names, no performance figures, no trades, no view on any share. Market-abuse rules (in the EU, article 20 of the Market Abuse Regulation) cover implied recommendations too. The firm's own lawyer decides its public wording, and the skill does not.
- **A paper about a company with a commercial tie to the AI model's maker carries the disclosure.** The AI is not neutral on it, and the reader must know that before weighing the analysis.
- **A ghost-written letter holds only what the partners gave.** No invented figures, views, decisions or forecasts. A gap becomes a question. A fact the partners never gave, printed over their signature, is a forgery.
- **A draft stays a draft.** Leave `status: draft` until the partners sign. Never write that they signed off.
- **Nothing leaves the machine.** The partners see every paper first. The AI never posts on any channel, never sends anything for the partners, and never publishes to the firm's website without their explicit yes.
- **Never the Nomad letters' coined phrases or copied sentences.** The same goes for any reference text the house profile lists.

A house may add lines of its own in its `house.md` (words it never uses, names it never mentions). Those are as firm as the ones above.

## Defaults a house can change

The first users of this skill made these choices. They hold until a firm's `house.md` or `lessons.md` says otherwise.

- Page 1 is a plain cover (masthead, title, In brief, notice). The text starts on page 2, at 11pt.
- No small caption under charts or tables. The heading and the text say what the chart shows.
- Research notes for the partners end with a "read and checked by a partner" block, signed by hand.
- The plan is approved by the partners before drafting (step 4).
- Premise questions come first, three at most (`intake.md`).
- The first letter to the partners has no In brief and no headings. It is running text.
- A research note has no "What would change our view" or "How we use it" section unless the partners ask for one.

## Hand-back

Partners read the top first and skip long chat replies. Keep the reply short and put the detail in files.

1. One line: what you made, and the finding or the state of the letter.
2. The files: the draft (`.md`), the PDF, and for research the sources ledger. For letters, "What I did with your notes" as its own file.
3. The checker verdict in one line (before and after, for an edit).
4. **Questions for the partners**, numbered, one line each, at the end: open must questions from the brief first, then gaps, `[check:]` items, dictation readings, figures you looked up, open choices.
5. **Add-ons** for letters: up to five things that would make it much better, one line each with the reason, none written in without a yes (`intake.md`).
6. Proposed entries for the firm's decision log (if it keeps one) when the notes contain a new decision or rule. Add them only after the partners confirm the letter.

Do not paste the paper into the chat, and do not narrate how you made it.

## After the partners read it

Their edits are the best evidence this skill gets. When a partner changes a draft, compare their version with yours. Add each pattern (not each one-off fact) to the house profile's `lessons.md` with the date and the reason (`references/lessons-template.md` shows the form). Add a rejected phrase to the house profile's `tells.json`, so the checker catches it next time (the format is in `checks.md`).

## Files

| File | Holds | Read |
|---|---|---|
| house profile: `lessons.md` | the partners' corrections, dated | every time |
| house profile: `house.md` | the firm's compliance by audience, tie disclosures, exact wording, format, process | once per session |
| `references/house.md` | what a house profile is, a worked example, the template for `house.md`, the default rules, the ten reader tests | when there is no house profile, or when setting one up |
| `references/lessons-template.md` | how a dated lesson is written | when adding a lesson |
| `references/voice.md` | sentence targets, who speaks, tone, twenty owner's moves, what to leave out of Nomad | before drafting |
| `references/structures.md` | the paper types and their sections, front matter | when planning |
| `references/research.md` | premise, explanations, sources, weighing, likelihood words, signposts, hostile reader | research papers |
| `references/intake.md` | the discussion before a letter: the brief, how to ask, recording answers, add-ons | every letter |
| `references/ghostwriting.md` | from notes to letter: six piles, voice, gaps, the trace table | letters from notes |
| `references/ai-tells.md` | the signs of AI writing and what to write instead | when drafting, and when the checker flags |
| `references/checks.md` | the checker and the builder: use, verdicts, calibration, false alarms, the formats of `tells.json` and `names.json` | when running them |
| `scripts/check.mjs` | the checker | step 6 |
| `scripts/house.mjs` | finds the house profile and holds the neutral defaults | read by the other scripts |
| `scripts/build.mjs`, `scripts/preview.js` | the PDF and its page images; a ```pie block draws the spread chart | step 8 |
| `scripts/brief.mjs`, `assets/briefs/` | the partners' brief: `new`, `check` (READY or the open must questions), `guide` (the partners' guide paper) | every letter |
| `assets/` | the general pattern list, the Wikipedia sign list, the bundled font | used by the scripts |
