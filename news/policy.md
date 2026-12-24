# News policy (founder, 24 December 2026): no politics

Soility does not promote or oppose any party, leader, government or movement. The news list exists to help a farmer act on their own farm.

**Allowed:** a fact the farmer can use, with the source and date: a payment list or rate, a scheme and its last date, a weather warning, a mandi or mill notice, a pest or disease alert, a training or camp, a rule change that affects crops or sales.

**Not allowed:** rallies, speeches, elections, party or leader names in the headline or the text, praise or blame of any government, opinion, anything about religion or caste, photos of politicians.

**How an item is written:**
1. Our own one or two lines, plain and neutral, naming the scheme or office, not the person who announced it. No adjectives that praise ("historic", "big win") or blame.
2. A scheme is described by what it gives and who can apply, never as a party's or leader's achievement.
3. Always the source name, the date and a link to the source. No copied headline, text or photo.
4. If an item cannot be said without politics, drop it. When in doubt, leave it out.
5. A person (the founder, or a named editor) approves each item before it goes in the feed; no item is published automatically.

Applies to the news list, the Today card, notices, videos and any later community feature (moderation must remove political posts).

**Checking rule (24 Dec):** an item goes out only if its source is the issuing office itself, or two independent sources were opened and agree. One trade-site report is a draft, not news. `tools/feed-site/build-news.mjs` enforces this, the approval flag and a political-word filter; it is the only way an item reaches the feed.

**What we cover that a farmer does not see elsewhere:** the last date of a scheme or survey for this district, a cane purchase rate or payment order, a mill's start or stop, a mandi closure, a pest or disease warning from the agriculture university or KVK, a camp or training with date and place, a weather warning. Local, dated, and about an action.

**Green topics (founder, 24 Dec):** soil health, organic and natural farming, new methods (polyhouse, multi-layer and mixed cropping, drip, mulching, composting, crop rotation), water saving, safe use of sprays and machines, trees and the environment, and what research stations and universities have found. The app may carry these because they help soil, farmers and the environment.
- Say what was done, where, by whom (an institute, a Krishi Vigyan Kendra, a farmer group) and what result was measured. Never a miracle claim, never 'best' or 'guaranteed'.
- No product, brand, shop or seller is named or promoted in news (that is advertising and needs its own rule). A method is described, not a purchase.
- A method that needs a licence, a permit or a safety step says so and links to the rule (opened first).
- Topics in the app: cane, mandi, scheme, weather, poplar, farming, soil, organic, methods, water, safety.

**Newspapers as sources (founder, 24 Dec, later that day):** the founder wants news from the top newspapers that matches this app's scope (farming, cane, poplar, mandi, schemes, weather, soil and green methods for Saharanpur, Shamli and the belt), and will talk to the newspapers' own offices if that is needed. Until a newspaper has agreed in writing, we do it the safe way:
- We write the item ourselves in neutral words (a fact and an action), with the paper's name, date and a link to its page; **never copy a headline, paragraph or photo**.
- A newspaper report counts as a source, but one paper alone is still a draft: it needs the issuing office or a second independent paper or office page (the checking rule above is unchanged).
- Political items stay out, whichever paper carries them; the political-word filter stays on.
- The founder approves each item; `approved:true` is still set only by him.
- When a paper agrees (a licence or a feed), record who agreed, what and since when in `docs/news/README.md`, then we may show its headline text as agreed.

**All newspapers, both languages (founder, 24 Dec, afternoon):** news may come from all newspapers, English ones included (for example The Tribune, The Hindu, Times of India, Indian Express, Hindustan Times) as well as Hindi ones. Every item is written by us in our own words **in both Hindi and English**, whatever language the paper used, with the paper's name and a link to its page. Same rules as above: no copied headline, text or photo, no politics, a second source or the issuing office before it is approved, the founder approves. A fact translated from an English paper is still our own two-line summary, not a translation of its article.

**Approval by batch (founder, 24 Dec, afternoon):** the founder approves in batches, not one by one. The news desk puts checked drafts (all rules above met: our words in Hindi and English, two sources or the issuing office, no politics) as rows in `docs/news/REVIEW.md`; when the founder says "approve all" (or names ids), every row listed at that moment gets `approved:true` and the feed is rebuilt. Rows added later wait for the next batch. A draft that fails a check is never listed as ready. An approval by the founder, in chat, is the only way `approved:true` is set.

**Automatic publishing allowed (founder, 24 Dec, option 3):** an item that passes every check (our own words in Hindi and English, issuing office or two independent opened sources, a known topic, an https link, no political words, not expired) may be published by `node tools/feed-site/build-news.mjs <draft> <out> --auto` without a person's tick. One source alone stays a draft. The founder can still remove any item by setting `drop: true` on it (say "drop <id>"), and the news desk still never sets `approved:true` itself. Batch approval above stays valid for items that need his judgement (a company named, a law or scheme claim from a single office page, anything near politics): those are listed in REVIEW.md as 'needs founder'.
