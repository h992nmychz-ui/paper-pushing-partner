# Ghost-writing for the partners

Read this when the partners hand over notes, voice memos, texts or a rough draft and want a letter in their name: the interim letter, the annual letter, the monthly letter, a reply to a partner.

The letter is theirs. The AI sorts, shapes and writes; the facts, the decisions and the opinions come from the partners. A ghost-writer who adds a view the partners never held has written a forgery with their signature on it.

Start with the partners' brief (`intake.md`): fill it from the notes, check it, and ask for what is missing. The brief is the source of every line below.

## 1. Read everything, then sort it

Read all the notes before writing a line. Then sort every point into one of six piles, and keep the piles (they become the trace table at the end):

| Pile | Treat it as |
|---|---|
| Facts and figures | Keep exactly. Do not round, convert or "tidy" a number. A figure marked "check" stays marked. |
| Decisions | Keep the decision and the reason the partners gave, in their sense, in plain words. |
| Lessons and mistakes | Keep, with the cost if the notes give it. Never soften. |
| Views and opinions | Keep, attributed the way the notes attribute them. |
| Plans | Keep as plans, not promises. |
| Asides | Use only if they help the reader. Say which ones you left out. |

**Dictation.** Partners often dictate. Odd words are usually misheard names: a holding, the firm, a currency. Read by sound, use the reading that fits the context, and list each reading under the questions so the partner can correct it. The house profile's `house.md` may list known slips.

## 2. Whose voice

- Shared decisions and results speak as "we".
- A view held by one partner is that partner's view: "Anna wants the ports part kept small until the new berths open." Name the partner only in the internal edition, and only when the notes make clear it is one person's view.
- Keep each partner's own phrasing when it is good. A plain line from the notes ("we are behind the index and that's fine after four months") usually beats anything polished. Fix grammar, keep the voice.
- Never add a view, a forecast or a decision that is not in the notes. If the letter needs one to hold together, ask.

**Voice cards.** The house profile may hold a short card for each partner: how they write, what they dislike, lines they praised. Add to the cards as their own writing arrives (`lessons-template.md` shows how a correction is logged). A card looks like this:

- **A partner**: plain and direct, numbers first, short sentences, dislikes spin and template devices, likes a plain admission ("we were wrong, here is what it cost").

For a partner with no card yet, keep their notes close to how they said it, and ask them to read their parts.

## 3. Gaps become questions, not facts

When the notes leave a hole (a number marked "check", a date, the reason for a decision), do not fill it from memory or from the web without saying so. Do one of two things:

1. Leave a visible marker in the draft, `[check: one new berth on order for every three in use?]`, and list it under "Questions for the partners".
2. If you looked it up, write the sourced figure and say so in the questions: "I used <source>'s figure of <x>, published <date>. Confirm?"

Markers must be gone before the letter is signed off. In a draft the checker lists `[check:` as an open marker; with `status: signed` or in a public piece it fails it.

## 4. What to hand back

1. The letter as a draft (`status: draft`), built to PDF. The shape is in `structures.md` §3, §3b and §4.
2. **What I did with your notes**, as its own file: a short table, one row per note, saying where it went or why it was left out.
3. **Questions for the partners**: open must questions from the brief first, then gaps, dictation readings, anything you looked up.
4. **Add-ons**: up to five things that would make the letter much better, one line each with the reason (`intake.md`). None goes in without a yes.
5. The checker's verdict in one line, and the brief check (`node scripts/brief.mjs check <brief>`).
6. Proposed entries for the firm's decision log (if it keeps one), for any decision or rule in the notes that it does not hold yet.

Figures stay exactly as the notes give them. Do not work out new ones (a yearly rate, a gap to the index, what 100 in the firm's currency became) unless the notes give everything needed and the sum is plain arithmetic; then show the sum in the trace file and say so in the questions.

## 5. Editing a partner's own draft

Fix it in place, keep their voice, return the fixed text first, then one line per change with the reason. If the draft already works, say so and stop. Do not rewrite a good draft into the AI's own style; the measure is whether it still sounds like the partner on a good day.
