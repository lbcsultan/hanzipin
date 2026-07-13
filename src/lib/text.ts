import { Token } from "./types";
import { parsePinyinSyllable, splitPinyinSyllables } from "./pinyin";
import { pinyinBaseToHangul } from "./pinyin-hangul";
import { toneInputDigit } from "./tone";

export interface TokenSyllable {
  /** Diacritic pinyin, e.g. "nǐ". */
  pinyinDisplay: string;
  /** Hangul transliteration with no tone marking, e.g. "니". */
  hangul: string;
  /** 1-4, or 0 for neutral (경성). */
  tone: number;
}

export function getTokenSyllables(token: Token): TokenSyllable[] {
  return splitPinyinSyllables(token.pinyin).map((syllable) => {
    const parsed = parsePinyinSyllable(syllable);
    return {
      pinyinDisplay: parsed.display,
      hangul: pinyinBaseToHangul(parsed.letters),
      tone: parsed.tone,
    };
  });
}

/**
 * The graded target for the Hangul input box: each syllable's Hangul
 * immediately followed by its numeric tone digit, concatenated with no
 * separators (e.g. "니3하오3"), matching how learners are asked to type it.
 */
export function getTokenHangulWithTone(token: Token): string {
  return getTokenSyllables(token)
    .map((s) => `${s.hangul}${toneInputDigit(s.tone)}`)
    .join("");
}

export function normalizeHangulAnswer(value: string): string {
  return value.trim().replace(/\s+/g, "");
}
