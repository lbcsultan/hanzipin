/** Tone -> Tailwind text color, used to color-code pronunciation displays. */
const TONE_COLOR_CLASSES: Record<number, string> = {
  1: "text-red-500",
  2: "text-orange-500",
  3: "text-green-600",
  4: "text-blue-600",
  0: "text-slate-400", // neutral tone (경성)
};

export function toneColorClass(tone: number): string {
  return TONE_COLOR_CLASSES[tone] ?? "text-slate-900";
}

/** Numeric tone digit as used in typed input: 1-4, or 5 for neutral. */
export function toneInputDigit(tone: number): number {
  return tone === 0 ? 5 : tone;
}

export const TONE_LEGEND: { label: string; className: string }[] = [
  { label: "1성", className: TONE_COLOR_CLASSES[1] },
  { label: "2성", className: TONE_COLOR_CLASSES[2] },
  { label: "3성", className: TONE_COLOR_CLASSES[3] },
  { label: "4성", className: TONE_COLOR_CLASSES[4] },
  { label: "경성", className: TONE_COLOR_CLASSES[0] },
];
