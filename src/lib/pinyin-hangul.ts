const HANGUL_BASE = 0xac00;
const JUNG_COUNT = 21;
const JONG_COUNT = 28;
const ZERO_CHO = 11; // ㅇ

function decomposeHangul(ch: string): { jung: number; jong: number } {
  const idx = ch.codePointAt(0)! - HANGUL_BASE;
  return {
    jung: Math.floor((idx % (JUNG_COUNT * JONG_COUNT)) / JONG_COUNT),
    jong: idx % JONG_COUNT,
  };
}

function composeHangul(cho: number, jung: number, jong: number): string {
  return String.fromCodePoint(
    HANGUL_BASE + (cho * JUNG_COUNT + jung) * JONG_COUNT + jong
  );
}

/**
 * Pinyin initial -> Hangul initial-consonant (cho) index, following the
 * conventional 중국어의 한글 표기 used in Korean textbooks/media. Several
 * distinct initials collapse onto the same Hangul consonant (zh/j -> ㅈ,
 * ch/q -> ㅊ, sh/x -> ㅅ, b/f -> ㅍ... wait see note below) — this loss is
 * inherent to the system, not a bug. The dental sibilants z/s tense to
 * ㅉ/ㅆ specifically to stay distinct from the retroflex/palatal series
 * above; c has no tensed counterpart in Hangul so it merges with ch/q.
 */
const INITIAL_CHO: Record<string, number> = {
  "": ZERO_CHO,
  b: 7 /* ㅂ */, p: 17 /* ㅍ */, m: 6 /* ㅁ */, f: 17 /* ㅍ */,
  d: 3 /* ㄷ */, t: 16 /* ㅌ */, n: 2 /* ㄴ */, l: 5 /* ㄹ */,
  g: 0 /* ㄱ */, k: 15 /* ㅋ */, h: 18 /* ㅎ */,
  j: 12 /* ㅈ */, q: 14 /* ㅊ */, x: 9 /* ㅅ */,
  zh: 12 /* ㅈ */, ch: 14 /* ㅊ */, sh: 9 /* ㅅ */, r: 5 /* ㄹ */,
  z: 13 /* ㅉ */, c: 14 /* ㅊ */, s: 10 /* ㅆ */,
};

const TWO_CHAR_INITIALS = ["zh", "ch", "sh"];
const ONE_CHAR_INITIALS = [
  "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h",
  "j", "q", "x", "r", "z", "c", "s",
];
const EMPTY_RIME_INITIALS = new Set(["zh", "ch", "sh", "r", "z", "c", "s"]);

/**
 * y/w are spelling conventions for a zero initial + a specific final, not
 * real initials — e.g. "wan" is actually ∅+"uan", "yue" is ∅+"üe".
 */
const YW_SPELLING: Record<string, string> = {
  yi: "i", ya: "ia", ye: "ie", yao: "iao", you: "iu", yan: "ian",
  yang: "iang", yin: "in", ying: "ing", yong: "iong",
  yu: "ü", yue: "üe", yuan: "üan", yun: "ün",
  wu: "u", wa: "ua", wo: "uo", wai: "uai", wei: "ui", wan: "uan",
  wen: "un", wang: "uang", weng: "ueng",
};

/**
 * Each final's Hangul realization written as it stands with a zero initial
 * (ㅇ) — for a real consonant, the first syllable block's initial jamo is
 * swapped in. Derived empirically from ~80 hand-verified syllables already
 * exercised by this project's sentences (cross-checked for self-consistency
 * across every existing entry sharing a final), plus reasoned extensions
 * for finals not yet used (ia, ua, uai, uang, ueng, iong, er, üan, ün) —
 * those are pattern-derived rather than anchor-verified, so flag any that
 * look wrong once real vocabulary using them shows up.
 */
const FINAL_ZERO_FORM: Record<string, string> = {
  a: "아", ai: "아이", an: "안", ang: "앙", ao: "아오",
  e: "어", ei: "에이", en: "언", eng: "엉", er: "얼",
  i: "이", "i-empty": "으",
  ia: "야", ian: "옌", iang: "양", iao: "야오", ie: "예",
  in: "인", ing: "잉", iong: "융", iu: "이우",
  o: "오", ong: "웅", ou: "어우",
  u: "우", ua: "와", uai: "와이", uan: "완", uang: "왕",
  ueng: "웡", ui: "웨이", un: "원", uo: "워",
  ü: "위", üan: "위안", üe: "웨", ün: "윈",
};

function parseSyllableBase(base: string): { initial: string; final: string } {
  if (base in YW_SPELLING) return { initial: "", final: YW_SPELLING[base] };
  for (const init of TWO_CHAR_INITIALS) {
    if (base.startsWith(init)) return { initial: init, final: base.slice(init.length) };
  }
  for (const init of ONE_CHAR_INITIALS) {
    if (base.startsWith(init)) return { initial: init, final: base.slice(init.length) };
  }
  return { initial: "", final: base };
}

/** Converts a tone-stripped pinyin syllable base (e.g. "guo", "xue") to Hangul. */
export function pinyinBaseToHangul(base: string): string {
  let { initial, final } = parseSyllableBase(base);

  // j/q/x never take a true "u" final — pinyin drops ü's umlaut after them
  // (ju/que/xuan are really jü/qüe/xüan).
  if ((initial === "j" || initial === "q" || initial === "x") && final.startsWith("u")) {
    final = "ü" + final.slice(1);
  }
  // The bare "i" after zh/ch/sh/r/z/c/s is a syllabic-consonant vowel, not
  // a true "i" — realized as 으, not 이 (e.g. shi -> 스, not 시).
  if (final === "i" && EMPTY_RIME_INITIALS.has(initial)) {
    final = "i-empty";
  }

  const zeroForm = FINAL_ZERO_FORM[final];
  if (!zeroForm) return base; // unrecognized final: fall back to raw letters

  const cho = INITIAL_CHO[initial];
  if (cho === undefined || cho === ZERO_CHO) return zeroForm;

  const { jung, jong } = decomposeHangul(zeroForm[0]);
  return composeHangul(cho, jung, jong) + zeroForm.slice(1);
}
