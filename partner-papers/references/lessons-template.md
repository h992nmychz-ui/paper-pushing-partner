# Lessons: template

The real file is `lessons.md` in the firm's house profile (default `~/.partner-papers/house/lessons.md`). It is private and is not part of this skill. Read it first, every time. It wins over every other file when the two disagree.

A lesson is a pattern, not a one-off fact. Write one when a partner changes or rejects a draft, and the change would apply to the next paper too.

## How a lesson is written

Newest first. One bullet each, in this form:

```markdown
- **<date>, <short label> (<who said it>).** What happened, in one sentence. **Rule:** what to do from now on. Why: the reason, in one line.
```

A made-up example:

```markdown
- **14 Mar 2027, table before the claim (a partner).** The draft showed a table of port fees before saying what it proved. **Rule:** one sentence on what a table shows and why it matters, then the table. Why: the partner read the table twice to find the point.
```

## Rules for the file

- Date every lesson and say who gave it. An undated lesson cannot be weighed against a newer one.
- Keep the reason. A rule without its reason gets applied where it does not fit.
- When a lesson rejects a phrase, add the phrase to the house profile's `tells.json` as well, so the checker catches it (`checks.md` gives the format).
- When a lesson changes a default of this skill (the cover, the type size, a section), say which default it replaces.
- Never rewrite an old lesson. Add a new one that says it replaces the old, with the date.

## Empty file to copy

```markdown
# Lessons

The partners' corrections, newest first. This file wins over the skill's own references.

## Voice and wording

## Structure and format

## Research method

## Process
```
