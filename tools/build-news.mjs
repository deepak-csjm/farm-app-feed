// Builds the news feed (today.json) from the checked draft list. Only an item that passes every rule goes out.
// Run: node tools/feed-site/build-news.mjs docs/news/today.draft.json out/today.json
// Rules: docs/news-policy.md. A draft item carries `approved: true` (a person read it), and `official: true` (its
// source is the issuing office) or `confirmations: 2` or more (independent sources that were opened).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const args = process.argv.slice(2);
// --auto (founder, 24 Dec 2026, option 3): an item that passes every check below is published without a person's tick; `drop: true` on an item always keeps it out.
const auto = args.includes('--auto');
const [from, to] = args.filter((a) => !a.startsWith('--'));
if (!from || !to) throw new Error('usage: build-news.mjs <draft.json> <out.json>');
const today = new Date().toLocaleDateString('en-CA');
const POLITICS = /\b(bjp|congress|samajwadi|bsp|aap|modi|yogi|akhilesh|mayawati|rahul|election|poll|rally|vote|party)\b|भाजपा|कांग्रेस|सपा|बसपा|मोदी|योगी|अखिलेश|मायावती|चुनाव|रैली|वोट|पार्टी|सरकार की उपलब्धि/i;
const TOPICS = ['cane', 'mandi', 'scheme', 'weather', 'poplar', 'farming', 'soil', 'organic', 'methods', 'water', 'safety'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const out = [];
const draft = JSON.parse(readFileSync(from, 'utf8'));
for (const it of draft.items ?? []) {
  const why = [];
  if (it.drop === true) why.push('dropped by the founder');
  if (it.approved !== true && !auto) why.push('not approved');
  if (it.official !== true && !(it.confirmations >= 2)) why.push('needs the official source or two opened sources');
  if (!it.id || !it.district || !DAY.test(it.date ?? '') || !it.en || !it.hi || !it.source) why.push('missing field');
  if (!/^https:\/\//.test(it.url ?? '')) why.push('source link must be https');
  if (it.topic && !TOPICS.includes(it.topic)) why.push('unknown topic');
  if (POLITICS.test(`${it.en} ${it.hi} ${it.moreEn ?? ''} ${it.moreHi ?? ''}`)) why.push('political words');
  if (it.expires && it.expires < today) why.push('expired');
  if (why.length) { console.log(`skip ${it.id ?? '?'}: ${why.join('; ')}`); continue; }
  const { approved, official, confirmations, note, drop, ...feedItem } = it;
  out.push(feedItem);
}
// The owner's own message to farmers, kept beside the draft; shown until its last day.
let message;
try {
  const m = JSON.parse(readFileSync(join(dirname(from), 'message.json'), 'utf8'));
  if (m.id && m.hi && m.en && DAY.test(m.expires ?? '') && m.expires >= today && !POLITICS.test(`${m.en} ${m.hi}`)) message = { id: m.id, hi: m.hi, en: m.en, expires: m.expires };
  else if (m.id) console.log('skip message: missing field, past its day or political words');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
mkdirSync(dirname(to), { recursive: true });
writeFileSync(to, JSON.stringify({ updated: draft.checkedAt, message, items: out }, null, 1));
console.log(`wrote ${out.length} item(s) to ${to}`);
