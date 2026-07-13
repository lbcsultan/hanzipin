/**
 * Numeric-tone pinyin utilities. Token.pinyin stores one syllable per hanzi,
 * space-separated, each with an explicit trailing tone digit 1-4, or 5 for
 * the neutral tone (轻声) — e.g. "ni3 hao3", "ma5". This numeric form is the
 * single source of truth: diacritic pinyin (for display) and the Hangul
 * transliteration are both derived from it.
 */

export interface ParsedSyllable {
  /** Letters with tone-mark diacritic already applied, e.g. "nǐ". */
  display: string;
  /** Raw letters, no diacritic, ü kept as ü, e.g. "ni". */
  letters: string;
  /** 1-4, or 0 for neutral (input "5" normalizes to 0). */
  tone: number;
}

const TONE_MARKS: Record<string, string[]> = {
  a: ["a", "ā", "á", "ǎ", "à"],
  e: ["e", "ē", "é", "ě", "è"],
  i: ["i", "ī", "í", "ǐ", "ì"],
  o: ["o", "ō", "ó", "ǒ", "ò"],
  u: ["u", "ū", "ú", "ǔ", "ù"],
  ü: ["ü", "ǖ", "ǘ", "ǚ", "ǜ"],
};

function toneMarkVowelIndex(letters: string): number {
  const aIdx = letters.indexOf("a");
  if (aIdx !== -1) return aIdx;
  const eIdx = letters.indexOf("e");
  if (eIdx !== -1) return eIdx;
  const oIdx = letters.indexOf("o");
  if (oIdx !== -1) return oIdx;
  const iIdx = letters.indexOf("i");
  const uIdx = letters.search(/[uü]/);
  if (iIdx !== -1 && uIdx !== -1) return Math.max(iIdx, uIdx);
  if (iIdx !== -1) return iIdx;
  if (uIdx !== -1) return uIdx;
  return -1;
}

/** Parses one numeric-tone syllable (e.g. "hao3", "nv3", "de5") into its parts. */
export function parsePinyinSyllable(syllable: string): ParsedSyllable {
  const match = syllable.trim().match(/^([a-zA-Züv]+)([0-5])$/i);
  if (!match) {
    return { display: syllable, letters: syllable, tone: 0 };
  }
  const letters = match[1].toLowerCase().replace(/v/g, "ü");
  const toneDigit = parseInt(match[2], 10);
  const tone = toneDigit === 5 ? 0 : toneDigit;

  const idx = toneMarkVowelIndex(letters);
  if (idx === -1) {
    return { display: letters, letters, tone };
  }
  const vowel = letters[idx];
  const marks = TONE_MARKS[vowel];
  const display = marks
    ? letters.slice(0, idx) + marks[tone] + letters.slice(idx + 1)
    : letters;
  return { display, letters, tone };
}

export function splitPinyinSyllables(pinyin: string): string[] {
  return pinyin.trim().split(/\s+/).filter(Boolean);
}

export function pinyinToDiacritic(pinyin: string): string {
  return splitPinyinSyllables(pinyin)
    .map((syl) => parsePinyinSyllable(syl).display)
    .join(" ");
}

/**
 * Normalizes a typed pinyin answer for grading. Every syllable must end in
 * a tone digit (1-5), so that digit unambiguously marks where one syllable
 * ends and the next begins — meaning syllables can be typed with or without
 * spaces between them ("ni3 hao3" and "ni3hao3" both normalize the same
 * way) and still compare correctly against the space-separated source data.
 */
export function normalizePinyinAnswer(value: string): string {
  const letters = value.toLowerCase().replace(/v/g, "ü");
  const syllables = letters.match(/[a-zü]+[0-5]/g);
  return syllables ? syllables.join(" ") : "";
}
