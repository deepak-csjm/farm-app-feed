// Central schemes only, with no amounts or dates: those change and must come from the official page.
import type { Key } from './i18n/i18n.ts';

/** The day the links marked `checked` were opened. Set the mark only after opening the link. */
export const CHECKED_ON = '2026-12-19';

export const SCHEMES: { name: Key; text: Key; url: string; checked?: true }[] = [
  { name: 'kcc', text: 'kccText', url: 'https://www.myscheme.gov.in/schemes/kcc', checked: true },
  { name: 'kusum', text: 'kusumText', url: 'https://pmkusum.mnre.gov.in', checked: true },
  { name: 'enam', text: 'enamText', url: 'https://enam.gov.in', checked: true },
];
