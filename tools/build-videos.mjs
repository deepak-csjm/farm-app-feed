// Updates the video feed from the channels' public RSS feeds (no key). Run: pnpm --filter @farm/mobile videos [file]
// The file defaults to the copy bundled in the app. It is read first, so videos gathered earlier are kept.
import { readFileSync, writeFileSync } from 'node:fs';
import { mergeVideos, parseRss, readFeed } from '../src/domain/videos.ts';

const file = process.argv[2] ?? new URL('../src/videos.json', import.meta.url);
const channels = JSON.parse(readFileSync(new URL('../src/channels.json', import.meta.url), 'utf8'));

let previous = [];
try {
  const feed = readFeed(JSON.parse(readFileSync(file, 'utf8')));
  if (!feed) throw new Error(`not a video feed: ${file}`);
  previous = feed.videos;
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

let failed = 0;
const fetched = await Promise.all(
  channels.map(async (channel) => {
    try {
      const response = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel.id}`, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return parseRss(await response.text()).map((v) => ({ ...v, channel: channel.name, channelId: channel.id, official: channel.official }));
    } catch (error) {
      failed++;
      console.error(`${channel.name}: ${error.message}`);
      return [];
    }
  }),
);
if (failed === channels.length) throw new Error('no channel could be read; the feed is unchanged');

const videos = mergeVideos(previous, fetched.flat(), new Set(channels.map((c) => c.id)));
writeFileSync(file, `${JSON.stringify({ updatedAt: new Date().toISOString(), videos }, null, 1)}\n`);
console.log(`${videos.length} videos from ${channels.length - failed}/${channels.length} channels`);
