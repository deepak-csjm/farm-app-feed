# farm-app-feed

The video list for the farm app, refreshed every Monday from the channels' public YouTube RSS feeds (no key, no account data).
The app reads `https://deepak-csjm.github.io/farm-app-feed/videos.json` (GitHub Pages from the main branch).

The files here are copies from the app's repository (`tools/feed-site/sync.mjs` copies them). Change the channel list there, not here.

## News (today.json)
A Claude cloud scheduled task edits `news/draft.json` twice a day (instructions in `NEWS.md`). The `News` workflow keeps only the checked, non-political items, writes `today.json` (which the app reads from `https://deepak-csjm.github.io/farm-app-feed/today.json`) and opens an issue when nothing has been checked for a day. To remove an item, set `drop: true` on it in `news/draft.json`.
