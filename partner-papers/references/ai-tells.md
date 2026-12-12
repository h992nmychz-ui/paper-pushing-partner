# Signs of AI writing, and what to write instead

Read this when drafting, and again when the checker flags something. The partners spot machine prose in a line, and once they do, they stop trusting the numbers around it. That is the real cost: not style, but belief.

The list comes from Wikipedia's guide "Signs of AI writing" (the page its editors use to find chatbot text, read in December 2026) and the pages it links to, calibrated against 112,000 words of the Nomad letters, which were written before chatbots existed. Patterns that are common in that human text were demoted, so the checker only fails what people rarely write.

`scripts/check.mjs` catches the patterns. This file explains them, gives the fix, and covers the signs no pattern can catch.

## Content: saying little at length

| Sign | Looks like | Write instead |
|---|---|---|
| Inflated importance | "plays a pivotal role", "marks a turning point", "a testament to", "shaping the future of" | The fact that made it important, with its number |
| Trailing judgement | "..., highlighting the strength of its brand", "..., reflecting growing demand" | Cut it, or make it a sentence of its own with its evidence |
| Promotion | "renowned", "groundbreaking", "seamless", "best-in-class" | What it did, measured |
| Vague attribution | "analysts say", "according to industry reports", "experts believe" | Who, where and when ("<publisher>, <month year>"), only if you found it; otherwise cut it or mark it for the author |
| The challenges formula | "Despite these challenges, the company continues to thrive" | The risk, its size, and what would show it is getting worse |
| Signposting | "It is important to note that", "In this paper we will explore" | Delete; start at the point |
| Recap endings | "In conclusion", "Overall,", a closing line restating the paper | End on the last new point or the signposts |
| False balance | "on the one hand ... on the other", with no call | Weigh it and say which way it falls, and how sure we are |
| A list of factors with no weights | five considerations, each one paragraph, none ranked | Say which one matters most and why |
| Text that fits any company | "in an increasingly competitive landscape" | A sentence that could only be about this company |

## Language: the words that give it away

- **AI vocabulary.** delve, tapestry, testament, vibrant, intricate, meticulous, showcase, realm, landscape, crucial, pivotal, robust, foster, bolster, garner, underscore, enhance, interplay, "key takeaways", "deep dive". Use the plain word, or better, the number.
- **Avoiding "is" and "has".** "serves as", "stands as", "functions as", "boasts", "features". Write "is" and "has": "The port has 12 berths."
- **Negative parallels.** "It's not just X, it's Y", "not only X but also Y". State Y. Keep at most one "X, not Y" in a piece, where the contrast is the point.
- **Groups of three.** Three adjectives, three short phrases, "speed, scale and simplicity". Use the number of items the facts have. Two is often enough.
- **Synonym cycling.** "the company", then "the payments giant", then "the network operator", for the same firm. Pick one name for each thing and keep it.
- **Stacked connectors.** Moreover, Furthermore, Additionally, Notably, Importantly at the start of sentences. Cut them; the order of the sentences carries the logic.
- **Stock phrases.** "at its core", "when it comes to", "the reality is", "in an era of", "only time will tell", "here's the thing", "let's dive in".
- **Hedging fog.** "may potentially", "could possibly", may and could in every sentence. Hedge once, where the doubt is, with the reason.
- **Nouns instead of verbs.** "the implementation of a reduction in costs" is "it cut costs". AI text runs heavy on -tion, -ment and -ity words and light on people doing things.

## Form: how it looks on the page

- **Title Case Headings.** Use sentence case: "What the ad push costs".
- **Label headings.** "Introduction", "Background", "Key takeaways", "Conclusion". Make the heading say the point or ask the reader's question.
- **Bold everywhere, and bold-labelled bullet lists** ("**Brand:** The company has..."). Write prose. Bold a term once, where it is defined, or one lead-in per paragraph at most.
- **Lists doing the arguing.** An argument is prose. Keep lists for real lists: steps, signposts, sources.
- **Small tables** of two rows that a sentence would carry. Tables are for real series with units.
- **Emoji, arrows, hashtags, leftover Markdown** (asterisks or pound signs in a PDF).

## Punctuation and rhythm

- **Em dashes.** None, in any form. Use a full stop, a comma, a colon or brackets.
- **The over-correction.** Models trained to avoid dashes now write almost nothing but commas and full stops, in sentences held between 8 and 20 words. That monotony is itself a sign. Vary sentence length on purpose, and use a colon or brackets where the logic calls for one.
- **Flat rhythm.** Every sentence about the same length, every paragraph about the same size. Mix a short verdict with a longer sentence of analysis. The checker measures the variation; human writing scores 0.45 or more.
- **Drumbeats and mic drops.** One-line paragraphs stacked up, fragments ("Code. Content. Customers."), three sentences starting the same way, a closing one-liner meant to sound deep. Write paragraphs of related sentences and end on the last concrete point.
- **Few brackets, long words.** Human writers use asides in brackets and shorter words. The Nomad letters use a bracket about every 130 words.

## Leftovers from the chat

These are the surest signs, and each one fails the draft:

- Lines addressed to the person who asked: "I hope this helps", "Let me know if you'd like", "Here is a revised version", "Feel free to".
- Knowledge-cutoff talk: "as of my last update", "I don't have access to real-time data". Find the fact, or write "not found" with the date of the search.
- Placeholders and markers: "[insert date]", "[check: ...]", "TODO", "XX per cent".
- Citation debris: "citeturn", "contentReference", "utm_source=chatgpt".

## Sources and citations

- Every link must open and say what the sentence claims. Fabricated or dead links are a strong sign.
- Access dates are the day you actually read the source.
- Name sources in the text only when the source is the point ("the company's own annual report says"). Otherwise they go in the grouped list at the end.

## In co-written letters

A section that suddenly reads polished and generic, next to partners' plain notes, gives the letter away. Ghost-write from the partners' own phrasing and keep each partner's voice the same from letter to letter (`ghostwriting.md`).

## Do not over-correct

The signs are evidence, not proof. Nomad's letters use "may", "meaningful" and the odd list of three, and they are human. The checker marks such patterns "weak" and does not count them. Fix what reads as machine-made; do not twist a good sentence to quiet the checker.

**The last test is spoken.** Read the In brief and the first paragraph aloud. Would a partner say each sentence across a table? Rewrite any sentence that would sound odd spoken.
