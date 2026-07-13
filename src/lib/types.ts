export interface Token {
  token_id: number;
  /** Simplified Chinese surface form (one or more hanzi). */
  surface: string;
  /**
   * Numeric-tone pinyin, one syllable per hanzi, space-separated
   * (e.g. "ni3 hao3" for 你好). Tone digits: 1-4, or 5 for neutral (轻声).
   * This is the single source of truth pronunciation is derived from —
   * both the diacritic pinyin display and the Hangul transliteration are
   * computed from it.
   */
  pinyin: string;
  definition: string;
  pos: string;
}

export interface Content {
  id: string;
  title: string;
  source: string;
  /** Full original sentence in simplified Chinese (간체자), with punctuation. */
  full_text: string;
  /** The same sentence in traditional Chinese (번체자), for script comparison. */
  full_text_traditional: string;
  full_translation: string;
  tokens: Token[];
}
