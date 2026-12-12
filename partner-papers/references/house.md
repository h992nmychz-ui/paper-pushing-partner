# The house profile

This skill holds the method. The house profile holds everything that belongs to one firm. Keep it private: it names holdings and carries the partners' own words.

Contents:
1. Where it lives and what is in it
2. A worked example
3. With no house profile
4. Template for the firm's `house.md`
5. The ten reader tests

## 1. Where it lives and what is in it

The scripts look for the profile in this order: `--house <dir>` on the command line, the environment variable `PARTNER_PAPERS_HOUSE`, then `~/.partner-papers/house/`.

| File | Holds | Used by |
|---|---|---|
| `house.json` | firm name, logo text, legal name, footer, sign-off wording, disclaimers, default currency wording | the builder |
| `house.md` | the firm's compliance rules by audience, exact house wording, things never to say, tie disclosures | the writer, once per session |
| `lessons.md` | the partners' dated corrections | the writer, every time |
| `names.json` | holdings, the wider universe and the tie list | the checker |
| `tells.json` | extra house patterns: rejected phrases, forbidden names | the checker |
| reference texts (optional) | texts whose sentences must never be copied, such as the letters a firm takes as its model | the checker's copy check |

Every file is optional. A missing file means the neutral default. The formats of `names.json` and `tells.json` are in `checks.md`. The form of a lesson is in `lessons-template.md`.

## 2. A worked example

Northgate Partners is a made-up firm of four partners who invest their own capital. Its profile holds:

`house.json`

```json
{
  "name": "Northgate Partners",
  "logoMain": "Northgate",
  "logoSub": "Partners",
  "footer": "Private and confidential. For partners of Northgate Partners only.",
  "signoff": "Signed off by the partners of Northgate Partners, {date}.",
  "monthlyLabel": "Northgate Monthly",
  "positions": "the companies discussed",
  "dotNames": [],
  "noCopy": [],
  "draftLineExtra": []
}
```

Every field is optional. The full list, with the defaults, is at the top of `scripts/house.mjs`. Other fields: `draftLine`, `publicResearchDisclaimer`, `publicLetterDisclaimer`, `internalResearchLine`, `dotNames` (names with a full stop in them, so they do not end a sentence), `tieWords` and `tieLabel` (the AI and its maker, for tie disclosures), `noCopy` (text files whose sentences must never be copied, each with a `file` and a `label`). A photo cover for public editions is used only if the profile holds `cover-letter.jpg` or `cover-research.jpg`. A working copy of this example is in `examples/house-northgate` in the repository.

`house.md` (the first lines)

```markdown
# Northgate Partners: house rules

## Compliance by audience
- Partners' edition: names, weights and results allowed. Footer as in house.json.
- Public edition: nothing of the book. No company names. No results.

## Names and words never used
- Never "fund": we invest our own capital.
```

`lessons.md` (one entry)

```markdown
- **14 Mar 2027, table before the claim (a partner).** The draft showed a table before saying what it proved. **Rule:** lead into every table with one sentence. Why: the reader looked twice for the point.
```

`names.json` lists the ports operator and the payments network Northgate owns, so the checker fails a public piece that names either. `tells.json` holds the phrase "fund" as a house pattern, and two phrasings a partner struck from a draft.

## 3. With no house profile

The skill still works. The builder uses neutral wording ("the partners", no legal name). The checker runs the general patterns only: it cannot know the firm's holdings, so the writer must keep company names out of public pieces by hand. The rules in section 4 apply as written. Say in the hand-back that no house profile was found.

## 4. Template for the firm's `house.md`

Copy the headings into the house profile and fill them in. The text under each heading is the default this skill uses until the firm writes its own.

### Compliance by audience

Decide the edition before writing. When the request does not say, ask, or write the partners' edition and say so.

**Public edition** (the firm's website, its PDFs, the press). Readers are investors who have never looked at the industry, and specialists who will spot any error.

- **Nothing that shows the book.** No holdings by name, no trades, no weights, no timing, no holding count, no present-tense holding claims ("we own"), no results or performance figures (letters included), no price targets, no screenshots of internal tools, no spread chart.
- **No listed company names.** Write about the industry. The one exception is a data publisher named as a source in the Sources list.
- **No view on any share, stated or implied.** Market-abuse rules can treat an implied view as a recommendation (in the EU, article 20 of the Market Abuse Regulation). Never buy, sell or hold, never cheap or dear, no view on whether the market is right. No routine "we take no view" line either.
- **Nothing that reads as an offer.** Nothing aimed at prospective investors unless the firm is licensed to make offers and its lawyer has approved the wording. Readers are informed, never pitched.
- **No bylines** unless the house chooses them. The partners' sign-off is the credit.

**Partners' edition.** Names, weights and performance are allowed.

- **The AI does not recommend, even internally.** Its analysis never says buy, sell, add, trim or "I recommend". It lays out the evidence and puts the decision to the partners as a question: "Do we keep this part below 10 per cent until the order book peaks?" Reporting a decision the partners made is fine: "In October we sold ..." belongs in a letter.
- **Performance, when the notes give it:** show the result beside the firm's yardstick index, in the firm's currency, for the same dates. Label a model portfolio "a hypothetical figure". Give the true worst fall, never a flattering window.
- **Footers:** a confidentiality line, and on the AI's own analysis a line saying it is analysis for the partners' decision and not investment advice.

This section is a starting point and not legal advice. The firm's lawyer has the last word.

### Exact wording

Write each line out in full. The builder prints them from `house.json`, so the two must match.

- The sign-off for a signed paper, and for a draft.
- The disclaimer for public research, and for public letters. If the firm or its partners may hold positions in what a paper discusses, the disclaimer says so.
- The confidentiality footer for the partners' edition.
- The line on AI help, if the firm states one, and where it appears (once on the website is usually better than on every paper).
- The one-line description of the firm, and how the press should describe it.

### Names and words never used

List them with the reason and what to write instead. Put each one in `tells.json` too, so the checker enforces it. Common entries:

| Never write | Why | Write instead |
|---|---|---|
| "fund", when the firm invests only its own capital | implies other people's money | investment company, partnership |
| opportunity, massive, game-changer, clearly, obviously, guaranteed, picks | hype or advice | the number |
| strong, robust, compelling, unique, world-class, best-in-class | empty praise | what is strong, and by how much |
| "we study", "our method is", "we explore" | established firms do not announce a method | we invest, we own, we follow |
| slogans and aphorisms | read as marketing | the mechanism, stated plainly |
| a hook opening, "we are watching" | reads as social media written by AI | the finding first, dated signposts |

Add any person, firm or text the house never names, and known dictation slips (the odd words that voice typing makes of the firm's names).

### Conflicts and tie disclosures

**The general rule.** If the maker of the AI model has a commercial tie to a company the paper is about, disclose it and say the AI is not neutral. This applies to every audience, every time. Ties include: the company is a customer, partner, supplier, investor or rival of the AI's maker, or its data and tools sit inside the AI product.

- **Before writing about any company,** search "<company> <AI maker>" and "<company> <AI product>". A new tie goes into the disclosure and into the hand-back, so the house can add it to `names.json`.
- **Wording.** Two sentences in the `notice` line under the In brief. With a tie: "<AI>, an AI made by <maker>, drafted this paper. <Maker> works with <company> on <what>, so <AI> is not neutral on it." With none found: "<AI>, an AI made by <maker>, drafted this paper. A search found no business tie between <maker> and <company>."
- **In Sources:** one bullet with the dated ties. The searches run and the links go in the sources ledger.
- **A passing mention** (a data source, a rival named once) needs no disclosure.

Then list the firm's own conflicts: positions the partners hold personally, board seats, family ties, paid relationships. Say how each is disclosed.

### Format choices

The defaults, each of which a house can change:

- **Pages:** page 1 is a plain cover (masthead, title, In brief, notice). The text starts on page 2, at 11pt.
- **Header:** logo text top left, date top right.
- **Charts:** real units, plain shapes, one palette, the data in the alt text. No small caption under charts or tables, and no headline that repeats the sentence above.
- **Research notes for the partners:** signed by hand in a "read and checked by a partner" block.
- **Spelling:** British (colour, analyse, organise, programme).
- **Numbers:** "per cent" in prose and "%" in tables. The currency in words in prose and its code in tables. Decimal point. "27 Nov 2026" in meta lines, "27 November 2026" in text. Every number has a unit, a period and a source. A number with no source is "not found" or "unverified", never guessed.
- **Punctuation:** no em dashes, no en dashes (ranges use "to": 2026 to 2028), no arrows, no "&" or "/" for words, no exclamation marks, no emoji, no hashtags. At most one "X, not Y" construction per piece.
- **Emphasis:** a bold term at its first use, or one bold lead-in per paragraph at most. No italics for emphasis.
- **Titles and labels:** plain titles. Public covers say RESEARCH or LETTER.

### Process

- **The partners see every paper before it goes anywhere.** Draft, show, wait for a yes.
- **A draft stays a draft until the partners sign.** The AI never writes that they signed off.
- **The AI never posts, sends or publishes for the partners** without an explicit yes for that piece.
- **Who signs:** say who leads research and who signs letters.
- **Rhythm:** say when each kind of paper is due. A missed date is worse than a short piece. Never fill.
- **Before a paper about holdings is called ready:** check each name against its latest report, give every weight a stated reason, freeze the figures, have a hostile reader rerun them, and say which fixes nobody re-read.
- **Facts:** keep facts apart from opinion. Mark weak sources (undated pages, trackers, encyclopaedias). "Who did what" comes only from the firm's records, else "not logged".
- **Logging:** a new decision, rule or idea found in the partners' notes goes into the hand-back as a proposed entry for the firm's decision log (if it keeps one). Add it only after the partners confirm.
- **Keep the partners' piece:** write what was asked for. Fix errors in place and flag them. Never swap the topic or the angle.

### Terms

Define the firm's own terms in a line each: the parts of the portfolio, the yardstick index, internal tools, the names of its regular papers. Say which terms are internal and never appear in public.

### Open questions

A short table: the question the partners have not settled, and the default used until they do.

## 5. The ten reader tests

Run these on every draft before handing it back. The checker covers parts of 2, 3, 7 and 10. The rest is judgement.

1. **First line.** Sentence one states the call or finding with its number, in 25 words or fewer, and the In brief says the same. A reader who stops after three lines knows what the firm thinks.
2. **Wall.** Mean sentence 16 words or fewer (hard 18), at most a quarter over 25 words, none over 35. Paragraphs about 50 words (hard: mean 70, none over 110). A heading within every 300 words. Three or more related numbers sit in a table.
3. **AI tells.** No dashes, arrows or hashtags. No hook, "we are watching", question opening or closing line, "your turn", "As X investors, we", aphorism, pull quote, "Here's why", numbered or decorative mini headings, or empty praise. At most one "X, not Y".
4. **Established firm.** It reads like a long-standing investment firm. No "we study", "our method is", "we explore", founding story or claims about ourselves.
5. **Newcomer.** An investor who has never looked at the industry understands every sentence. Each term is explained where it first appears, and the link to the business is stated. A specialist finds no error.
6. **Decision.** Every paragraph supports or changes the decision. History, method and process are cut. Nothing is said twice. No claim arrives before its evidence.
7. **Numbers.** Every number has a unit, a period and a source. Sources sit in a grouped list at the end. Weak ones say "unverified". Views say "we expect" or "our judgement". Each figure matches wherever it appears.
8. **Their piece.** The topic, angle and lines the partners gave survive. Fixes are in place and flagged. Their images are kept and none are invented. They would say every line.
9. **Prove us wrong.** The piece sizes each worry, lists what we do not know and admits our own mistakes. Where the type has signposts, they are dated.
10. **Sign-off.** Logo left, date right, In brief on top, sign-off last. Public text shows no holdings, results or company views, carries the disclaimer, and discloses any tie to the AI's maker. It would still look right in five years.
