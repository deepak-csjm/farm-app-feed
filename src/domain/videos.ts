// Videos by crop. The feed builder (tools/build-videos.mjs) and the app both use this file, so it must stay plain
// TypeScript that Node can run by itself: no runtime imports.
import type { Crop } from './model.ts';

/** Every crop, and poplar: grown as a crop here, though the crop records do not list it. */
export type VideoCrop = Exclude<Crop, 'other'> | 'poplar';

/** Sugarcane first: it is the pilot area's main crop. */
export const VIDEO_CROPS: readonly VideoCrop[] = ['sugarcane', 'wheat', 'paddy', 'maize', 'mustard', 'potato', 'poplar', 'vegetables', 'fodder', 'bajra', 'gram', 'onion', 'soybean', 'cotton'];

export interface Video {
  id: string;
  title: string;
  channel: string;
  channelId: string;
  /** ISO time YouTube published it. */
  published: string;
  crops: VideoCrop[];
  /** Government or research institute channel. */
  official: boolean;
}

export interface Feed { updatedAt: string; videos: Video[] }

// Whole words, in the forms that appear in titles. Matching inside words would read "सावधान" as धान, and the
// hashtag "gannakisan" (a channel name) as sugarcane.
const KEYWORDS: Record<VideoCrop, string> = {
  sugarcane: 'गन्ना गन्ने गन्नों गन्नो ईख ईंख ऊख ganna ganne eekh ikh sugarcane',
  wheat: 'गेहूं गेंहू गेहू कणक wheat gehu gehun gehoon genhu',
  paddy: 'धान धानों जीरी paddy rice dhan dhaan basmati बासमती',
  maize: 'मक्का मक्के मक्की maize corn makka makke',
  mustard: 'सरसों सरसो mustard sarson sarso',
  potato: 'आलू potato potatoes aloo aalu',
  vegetables: 'सब्जी सब्जियां सब्जियों सब्ज़ी vegetable vegetables sabji sabzi टमाटर tomato tamatar मिर्च chilli mirch बैंगन brinjal baingan गोभी cauliflower cabbage gobhi परवल parwal भिंडी bhindi लौकी lauki खीरा cucumber kheera करेला karela शिमला capsicum मटर matar',
  fodder: 'चारा चारे fodder बरसीम berseem barseem नेपियर napier',
  bajra: 'बाजरा बाजरे bajra',
  gram: 'चना चने chana chickpea',
  onion: 'प्याज प्याज़ onion pyaj pyaz',
  soybean: 'सोयाबीन soybean soyabean soya',
  cotton: 'कपास नरमा cotton kapas',
  // Not the bare English "popular", which names no tree.
  poplar: 'पॉपलर पोपलर पॉप्लर पोप्लर पापलर पापुलर पॉपुलर पोपुलर poplar populer',
};

/** One spelling for comparing: styled letters to plain, chandrabindu to anusvara, no nukta. */
const fold = (text: string) => text.normalize('NFKD').replace(/\u093c/g, '').replace(/\u0901/g, '\u0902').normalize('NFC');

const WORDS = VIDEO_CROPS.map((crop) => [crop, new Set(fold(KEYWORDS[crop]).split(' '))] as const);

export function cropsIn(title: string): VideoCrop[] {
  const words = new Set(
    fold(title)
      .replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2') // #SugarcaneFarming is two words
      .toLowerCase()
      .split(/[^\p{L}\p{M}\p{N}]+/u),
  );
  return WORDS.filter(([, keywords]) => [...keywords].some((k) => words.has(k))).map(([crop]) => crop);
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (all, name: string) => {
    if (name[0] !== '#') return ENTITIES[name] ?? all;
    const code = name[1]?.toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

const VIDEO_ID = /^[\w-]{11}$/;

/** The entries of one YouTube channel RSS feed. */
export function parseRss(xml: string): { id: string; title: string; published: string }[] {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, entry = '']) => {
    const tag = (name: string) => new RegExp(`<${name}>([\\s\\S]*?)</${name}>`).exec(entry)?.[1]?.trim() ?? '';
    const [id, title, published] = [tag('yt:videoId'), decode(tag('title')), tag('published')];
    return VIDEO_ID.test(id) && title && !Number.isNaN(Date.parse(published)) ? [{ id, title, published }] : [];
  });
}

/** Sellers put their mobile numbers in titles; the app does not repeat anyone's number. */
const noNumbers = (title: string) => title.replace(/(?:\+?91[\s-]?)?(?<!\d)[6-9]\d{4}[\s-]?\d{5}(?!\d)/g, '').replace(/\s{2,}/g, ' ').trim();

/**
 * The next feed: earlier videos plus the new ones, because a channel's RSS only lists its latest 15. Only videos that
 * name a crop are kept, newest first, at most `perCrop` for each crop.
 */
export function mergeVideos(previous: readonly Video[], fetched: readonly Omit<Video, 'crops'>[], channelIds: ReadonlySet<string>, perCrop = 60): Video[] {
  const byId = new Map([...previous, ...fetched].map((v) => [v.id, v]));
  const count = new Map<VideoCrop, number>();
  return [...byId.values()]
    .filter((v) => channelIds.has(v.channelId)) // a channel taken off the list takes its videos with it
    .sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
    .flatMap((v) => {
      const crops = cropsIn(v.title);
      if (!crops.some((crop) => (count.get(crop) ?? 0) < perCrop)) return [];
      for (const crop of crops) count.set(crop, (count.get(crop) ?? 0) + 1);
      return [{ id: v.id, title: noNumbers(v.title), channel: v.channel, channelId: v.channelId, published: v.published, crops, official: v.official }];
    });
}

/** A feed read from the network is untrusted: keep only well-formed videos, and null if it is not a feed. */
export function readFeed(value: unknown): Feed | null {
  const feed = value as Partial<Feed> | null;
  if (!feed || typeof feed.updatedAt !== 'string' || !Array.isArray(feed.videos)) return null;
  const videos = feed.videos.filter(
    (v: Partial<Video> | null): v is Video =>
      !!v && typeof v.id === 'string' && VIDEO_ID.test(v.id) && typeof v.title === 'string' && typeof v.channel === 'string' &&
      typeof v.published === 'string' && Array.isArray(v.crops) && typeof v.official === 'boolean',
  );
  return { updatedAt: feed.updatedAt, videos };
}
