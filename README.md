# partner-papers

An agent skill for Claude that writes research papers and letters people can trust: the answer first, in plain words, with the bad number before the good one.

It does two jobs. Research papers that answer one question ("why is this company doing X now?"), with sources. And letters to the people who back you or work with you: annual and interim letters, a first letter, and public versions of the same. Analysts, students, founders, clubs and small firms can all use it.

## What it does

1. **Asks before it writes.** A letter starts with a short discussion that fills a brief of questions. Nothing goes into a letter that the partners did not give.
2. **Gets the plan approved.** One question, a draft summary, four to six headings, the proof for each. The partners say yes before a draft exists.
3. **Writes bottom line first.** The answer opens the paper and every section (Barbara Minto's Pyramid Principle).
4. **Borrows the candour of the Nomad letters.** Mistakes early and priced, businesses explained through what their customers do, everything judged over years. It takes the moves and never the sentences.
5. **Keeps sentences short.** About 16 words a sentence and 50 a paragraph. This helps every reader, including readers with dyslexia.
6. **Checks its own draft.** `scripts/check.mjs` looks for signs of AI writing, house-rule breaks, public-edition breaks and reading rhythm.
7. **Builds the PDF.** `scripts/build.mjs` makes a plain A4 paper: a cover page, then text. A fenced `pie` block draws a simple chart of how the money is spread.

## Install

Copy the `partner-papers` folder into `~/.claude/skills/`.

The scripts need Node 18 or later. The PDF step needs Chrome or Chromium (set `CHROME_PATH` if it is somewhere unusual). Page previews (`--preview`) work on macOS only.

Then ask for what you need: "help us write our annual letter", "write a research note on why X is doing Y", "this draft reads like AI, fix it".

## Your house profile

Everything that belongs to your firm lives outside the skill, in a house profile. The skill works without one, with neutral defaults.

Copy `examples/house-northgate` to `~/.partner-papers/house/` and edit it:

| File | Holds |
|---|---|
| `house.json` | Your name, logo words, footer, sign-off and disclaimer wording |
| `house.md` | Your rules: who reads what, exact wording, what is never said, ties to disclose |
| `lessons.md` | The partners' corrections, dated. The skill reads this first, every time |
| `names.json` | Holdings and watch-list names, so the checker can keep them out of public pieces |
| `tells.json` | Your own checker patterns, such as phrases the partners rejected |

You can also point at a profile with `--house <folder>` or the `PARTNER_PAPERS_HOUSE` environment variable.

Keep your house profile out of any public repository. It names what you own.

## Try it

```bash
node partner-papers/scripts/brief.mjs new letter --kind annual --period 2027 --out brief.md
```

```bash
node partner-papers/scripts/check.mjs draft.md
```

```bash
node partner-papers/scripts/build.mjs draft.md --out out
```

## What it will not do

- It does not recommend buying, selling or holding anything. Decisions belong to the partners.
- It does not invent figures, views or decisions for a letter. A gap becomes a question.
- It does not publish or send anything. A draft stays a draft until the partners sign.
- It is not legal or compliance advice. The public-edition rules are cautious defaults. Ask your own lawyer what your firm may publish.

## Credits and licences

- Code and text: MIT, see `LICENSE`.
- `partner-papers/assets/ai-signs.json` is adapted from Wikipedia's "Signs of AI writing" (WikiProject AI Cleanup) and is shared under CC BY-SA 4.0.
- The font is Manrope, under the SIL Open Font Licence (`partner-papers/assets/fonts/OFL.txt`).
- The Nomad letters by Nick Sleep and Qais Zakaria are the style inspiration. None of their text is included.
