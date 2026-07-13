"use client";

import { useRef, useState } from "react";
import { Content } from "@/lib/types";
import { normalizePinyinAnswer } from "@/lib/pinyin";
import { getTokenHangulWithTone, normalizeHangulAnswer } from "@/lib/text";
import ToneLegend from "./ToneLegend";

interface DictationModeProps {
  content: Content;
}

type Grade = "unanswered" | "correct" | "incorrect";

interface TokenAnswer {
  hangul: string;
  pinyin: string;
}

interface TokenGrade {
  hangul: Grade;
  pinyin: Grade;
}

const EMPTY_ANSWER: TokenAnswer = { hangul: "", pinyin: "" };

export default function DictationMode({ content }: DictationModeProps) {
  const [answers, setAnswers] = useState<Record<number, TokenAnswer>>({});
  const [grades, setGrades] = useState<Record<number, TokenGrade>>({});
  const [graded, setGraded] = useState(false);
  const hangulRefs = useRef<(HTMLInputElement | null)[]>([]);
  const pinyinRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleEnter = (
    e: React.KeyboardEvent<HTMLInputElement>,
    field: "hangul" | "pinyin",
    index: number
  ) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const refs = field === "hangul" ? hangulRefs : pinyinRefs;
    refs.current[index + 1]?.focus();
  };

  const handleChange = (
    tokenId: number,
    field: "hangul" | "pinyin",
    value: string
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [tokenId]: { ...(prev[tokenId] ?? EMPTY_ANSWER), [field]: value },
    }));
    if (graded) setGraded(false);
  };

  const gradeAll = () => {
    const nextGrades: Record<number, TokenGrade> = {};
    for (const token of content.tokens) {
      const answer = answers[token.token_id] ?? EMPTY_ANSWER;

      const hangulAnswer = normalizeHangulAnswer(answer.hangul);
      const hangulGrade: Grade = !hangulAnswer
        ? "unanswered"
        : hangulAnswer === normalizeHangulAnswer(getTokenHangulWithTone(token))
        ? "correct"
        : "incorrect";

      const pinyinAnswer = normalizePinyinAnswer(answer.pinyin);
      const pinyinGrade: Grade = !pinyinAnswer
        ? "unanswered"
        : pinyinAnswer === normalizePinyinAnswer(token.pinyin)
        ? "correct"
        : "incorrect";

      nextGrades[token.token_id] = { hangul: hangulGrade, pinyin: pinyinGrade };
    }
    setGrades(nextGrades);
    setGraded(true);
  };

  const reset = () => {
    setAnswers({});
    setGrades({});
    setGraded(false);
  };

  const correctCount = Object.values(grades).reduce(
    (sum, g) =>
      sum + (g.hangul === "correct" ? 1 : 0) + (g.pinyin === "correct" ? 1 : 0),
    0
  );
  const totalCount = content.tokens.length * 2;

  const inputClass = (grade: Grade | undefined) => {
    if (!graded || !grade) return "border-slate-300 focus:border-[#8B1E2B]";
    if (grade === "correct") return "border-emerald-500 bg-emerald-50";
    if (grade === "incorrect") return "border-red-400 bg-red-50";
    return "border-slate-300";
  };

  const surfaceClass = (tokenId: number) => {
    if (!graded) return "text-slate-900";
    const grade = grades[tokenId];
    if (!grade) return "text-slate-900";
    if (grade.hangul === "correct" && grade.pinyin === "correct")
      return "text-blue-600";
    if (grade.hangul === "incorrect" || grade.pinyin === "incorrect")
      return "text-red-600";
    return "text-slate-900";
  };

  return (
    <div>
      <ToneLegend />
      <p className="mb-3 text-xs text-slate-400">
        성조는 숫자로 입력하세요. 예: 한글 발음 → 니3하오3 · 병음 → ni3 hao3
        <br />
        입력창에서 Enter를 누르면 같은 방식(한글/병음)의 다음 단어 입력창으로 이동합니다.
      </p>

      <div className="flex flex-wrap gap-x-1 gap-y-6 rounded-lg border border-slate-200 bg-white p-6">
        {content.tokens.map((token, i) => {
          const answer = answers[token.token_id] ?? EMPTY_ANSWER;
          const grade = grades[token.token_id];
          return (
            <div
              key={token.token_id}
              className="flex flex-col items-center gap-1 px-2 py-1 text-center"
            >
              <span
                title={`${getTokenHangulWithTone(token)} / ${token.pinyin}`}
                className={`text-2xl leading-tight transition-colors cursor-help ${surfaceClass(
                  token.token_id
                )}`}
              >
                {token.surface}
              </span>
              <input
                ref={(el) => {
                  hangulRefs.current[i] = el;
                }}
                value={answer.hangul}
                onChange={(e) =>
                  handleChange(token.token_id, "hangul", e.target.value)
                }
                onKeyDown={(e) => handleEnter(e, "hangul", i)}
                placeholder="한글 발음 (니3)"
                className={`w-28 rounded border px-1 py-0.5 text-center text-sm outline-none ${inputClass(
                  grade?.hangul
                )}`}
              />
              <input
                ref={(el) => {
                  pinyinRefs.current[i] = el;
                }}
                value={answer.pinyin}
                onChange={(e) =>
                  handleChange(token.token_id, "pinyin", e.target.value)
                }
                onKeyDown={(e) => handleEnter(e, "pinyin", i)}
                placeholder="pinyin (ni3)"
                className={`w-28 rounded border px-1 py-0.5 text-center text-sm italic outline-none ${inputClass(
                  grade?.pinyin
                )}`}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={gradeAll}
          className="rounded-md bg-[#8B1E2B] px-4 py-2 text-sm font-medium text-white hover:bg-[#8B1E2B]/90"
        >
          채점하기
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          다시 풀기
        </button>
        {graded && (
          <span className="text-sm font-medium text-slate-600">
            {correctCount} / {totalCount} 정답
          </span>
        )}
      </div>

      <div className="mt-4 rounded-lg bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          문장 번역
        </p>
        <p className="mt-1 text-base text-slate-800">
          {content.full_translation}
        </p>
      </div>
    </div>
  );
}
