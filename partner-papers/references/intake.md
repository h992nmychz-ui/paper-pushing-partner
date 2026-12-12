# The discussion before a letter

A ghost-written letter can only hold what the partners know and decided. So before writing, gather it: a short discussion that fills the partners' brief. The brief is a file of questions (`assets/briefs/letter.md` or `research.md`). The partners answer it in their own words, and every line of the letter traces back to it.

The partners have a readable version of the same questions: the guide paper (`node scripts/brief.mjs guide`, built to PDF). It tells them what to give you, so most of the discussion can be short.

## When to run it

| Request | What to do |
|---|---|
| A letter (interim, annual, monthly, public letter) with no notes | Start the discussion. Do not draft yet. |
| A letter with notes | Fill the brief from the notes. Asking for the letter with notes in hand means "write it": draft now, mark each open must question in the text, and put those questions first in the hand-back. |
| A research paper | Premise questions first, when the question rests on something the asker saw or assumed, or when the why-now or the decision it feeds is unclear. One message, at most three questions (what exactly, where, since when), each with the default you will use if they say "just go". Then the plan, approved before drafting (SKILL.md step 4). |
| An edit of a draft | No discussion. |

## Steps

1. **Make the brief** next to where the letter will live:
   `node scripts/brief.mjs new letter --kind annual --period 2027 --out <folder>/brief.md`
2. **Fill what you already have.** The partners' notes, earlier letters, and the firm's decision log, if it keeps one (rule changes, decisions; read only, never write to it). Put each pre-filled answer under its question with where it came from: "(notes, 10 Dec)" or "(decision log, entry 148)". The partners only need to confirm or correct it.
3. **Check:** `node scripts/brief.mjs check <brief>` lists the open must questions.
4. **Ask.** One section at a time, must questions first, at most four numbered questions per message. One line each, answerable by voice. Show what you have so they can just confirm it: "I have the portfolio +4.1 per cent, the index +5.3 per cent (notes). Right?" Never ask what the brief already answers. Partners read the top first, and some read with dyslexia: no wall of text, questions numbered, nothing else in the message but a one-line lead.
5. **Record** each answer under its question in the partner's own words. Fix typing and dictation slips only (read odd words by sound and say how you read them). Keep every figure and unit exactly. Add who and when: "- Anna, 12 Jan: ...".
6. **Repeat** steps 3 to 5 until the check says READY or the partners say "write it". If they say "write it" with must questions open, draft with a `[check: ...]` marker where each answer belongs, and list those questions first in the hand-back.
7. **Write** from the brief only (SKILL.md steps 3 to 8). The brief is the source for every figure and decision. Nothing from memory, nothing from the web unless it is flagged as looked up, with its source.
8. **Hand back** (see `ghostwriting.md`), with the add-ons below.

## Add-ons: what would make it much better

After the draft, offer up to five add-ons. Each is one line: what to add, why it helps, and what you need from the partners. Each is answerable with yes, no or one line. None goes into the letter without a yes.

Good add-ons are concrete:
- A number that makes a point land: "Add what the October error cost, in money? A number makes the lesson stick."
- A chart: "Show the spread next to last year's? It shows the move into exchanges at a glance."
- A signpost with a date: "Write down the level of new capacity that would change the ports view?"
- A sharper yardstick: "Turn 'more papers' into 'one paper a month, on the site by the 5th'?"
- A lesson mentioned in passing: "The point about checking grades by hand is a lesson. Give it a paragraph?"
- A test of a strong claim: "Add the strongest case against the ports view, in two lines?"
- A cut: "The housekeeping repeats the plans. Cut it to one line?"

Weak add-ons are generic ("add more detail", "consider adding context"). Leave those out.

## When nobody can answer

In a test, or when the partners are away: make the brief, fill it from what you have, run the check, and write the questions you would ask to a questions file in the order you would ask them. Draft only if the request came with notes (that means "write it"); otherwise hand back the brief and the first round of questions. Never answer a question yourself and never invent a figure to fill a gap.

## Rules this is tested on

No draft from a bare request; at most four questions a message, must first; every question maps to a brief question or is labelled an add-on; answers recorded with who and when, figures exact; open must questions marked in the draft and listed first; at most five add-ons, none written in; READY before sign-off; the spread chart only in partners' letters.
