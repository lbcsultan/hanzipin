"use client";

import { useEffect, useRef, useState } from "react";
import { Content } from "@/lib/types";
import { normalizePinyinAnswer } from "@/lib/pinyin";
import { getTokenHangulWithTone, normalizeHangulAnswer } from "@/lib/text";
import TokenPinyin from "./TokenPinyin";
import TokenHangul from "./TokenHangul";

interface ComposeModeProps {
  content: Content;
}

export default function ComposeMode({ content }: ComposeModeProps) {
  const [index, setIndex] = useState(0);
  const [hangulValue, setHangulValue] = useState("");
  const [pinyinValue, setPinyinValue] = useState("");
  const [isHangulWrong, setIsHangulWrong] = useState(false);
  const [isPinyinWrong, setIsPinyinWrong] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [lastMethod, setLastMethod] = useState<"hangul" | "pinyin">("hangul");
  const hangulInputRef = useRef<HTMLInputElement>(null);
  const pinyinInputRef = useRef<HTMLInputElement>(null);

  const finished = index >= content.tokens.length;
  const currentToken = finished ? null : content.tokens[index];

  useEffect(() => {
    if (lastMethod === "pinyin") {
      pinyinInputRef.current?.focus();
    } else {
      hangulInputRef.current?.focus();
    }
  }, [index, lastMethod]);

  const composedTokens = content.tokens.slice(0, index);
  const remainingCount = content.tokens.length - index;
  const remainingPlaceholder = Array(remainingCount).fill("▢").join(" ");

  const advance = (method: "hangul" | "pinyin") => {
    setLastMethod(method);
    setIndex((i) => i + 1);
    setHangulValue("");
    setPinyinValue("");
    setIsHangulWrong(false);
    setIsPinyinWrong(false);
    setIsRevealed(false);
  };

  const submitHangul = () => {
    if (!currentToken) return;
    const answer = normalizeHangulAnswer(hangulValue);
    if (!answer) return;

    if (answer === normalizeHangulAnswer(getTokenHangulWithTone(currentToken))) {
      advance("hangul");
    } else {
      setIsHangulWrong(true);
    }
  };

  const submitPinyin = () => {
    if (!currentToken) return;
    const answer = normalizePinyinAnswer(pinyinValue);
    if (!answer) return;

    if (answer === normalizePinyinAnswer(currentToken.pinyin)) {
      advance("pinyin");
    } else {
      setIsPinyinWrong(true);
    }
  };

  const handleHangulKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitHangul();
    }
  };

  const handlePinyinKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitPinyin();
    }
  };

  const reveal = () => {
    if (!currentToken) return;
    setIsRevealed(true);
  };

  const reset = () => {
    setLastMethod("hangul");
    setIndex(0);
    setHangulValue("");
    setPinyinValue("");
    setIsHangulWrong(false);
    setIsPinyinWrong(false);
    setIsRevealed(false);
  };

  return (
    <div>
      <div className="rounded-lg bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          목표 문장 (한국어)
        </p>
        <p className="mt-1 text-base text-slate-800">
          {content.full_translation}
        </p>
      </div>

      <div className="mt-4 min-h-20 rounded-lg border border-slate-200 bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          입력 중인 중국어 문장
        </p>
        <p className="mt-2 text-3xl leading-relaxed tracking-wide">
          <span className="text-slate-900">
            {composedTokens.map((token, i) => (
              <span key={token.token_id}>
                {i > 0 && " "}
                {token.surface}
              </span>
            ))}
          </span>
          {!finished && (
            <span className="text-slate-300">
              {composedTokens.length > 0 ? " " : ""}
              {remainingPlaceholder}
            </span>
          )}
        </p>
      </div>

      {finished ? (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <p className="font-medium text-emerald-700">
            문장을 완성했습니다!
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-3 rounded-md bg-[#8B1E2B] px-4 py-2 text-sm font-medium text-white hover:bg-[#8B1E2B]/90"
          >
            다시 입력하기
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-sm text-slate-500">
            다음 단어의 뜻:{" "}
            <span className="font-medium text-slate-800">
              {currentToken?.definition}
            </span>
          </p>

          <div className="mt-2 flex items-center gap-2">
            <input
              ref={hangulInputRef}
              value={hangulValue}
              onChange={(e) => {
                setHangulValue(e.target.value);
                setIsHangulWrong(false);
              }}
              onKeyDown={handleHangulKeyDown}
              placeholder="한글 발음으로 입력 (예: 니3하오3)"
              className={`w-56 rounded border px-3 py-2 text-base outline-none ${
                isHangulWrong
                  ? "border-red-400 bg-red-50"
                  : "border-slate-300 focus:border-[#8B1E2B]"
              }`}
            />
            <button
              type="button"
              onClick={submitHangul}
              className="rounded-md bg-[#8B1E2B] px-4 py-2 text-sm font-medium text-white hover:bg-[#8B1E2B]/90"
            >
              입력
            </button>
          </div>
          {isHangulWrong && (
            <p className="mt-1 text-xs text-red-500">
              발음이 일치하지 않아요. 다시 시도해보세요.
            </p>
          )}

          <div className="mt-3 flex items-center gap-2">
            <input
              ref={pinyinInputRef}
              value={pinyinValue}
              onChange={(e) => {
                setPinyinValue(e.target.value);
                setIsPinyinWrong(false);
              }}
              onKeyDown={handlePinyinKeyDown}
              placeholder="병음으로 입력 (예: ni3 hao3)"
              className={`w-56 rounded border px-3 py-2 text-base italic outline-none ${
                isPinyinWrong
                  ? "border-red-400 bg-red-50"
                  : "border-slate-300 focus:border-[#8B1E2B]"
              }`}
            />
            <button
              type="button"
              onClick={submitPinyin}
              className="rounded-md bg-[#8B1E2B] px-4 py-2 text-sm font-medium text-white hover:bg-[#8B1E2B]/90"
            >
              입력
            </button>
          </div>
          {isPinyinWrong && (
            <p className="mt-1 text-xs text-red-500">
              발음이 일치하지 않아요. 다시 시도해보세요.
            </p>
          )}

          <div className="mt-2">
            <button
              type="button"
              onClick={reveal}
              className="text-xs text-slate-400 underline hover:text-slate-600"
            >
              발음 힌트
            </button>
          </div>
          {isRevealed && currentToken && (
            <p className="mt-1 text-xs text-slate-400">
              힌트: <TokenHangul token={currentToken} /> /{" "}
              <TokenPinyin token={currentToken} />
            </p>
          )}
          <p className="mt-3 text-xs text-slate-400">
            {index + 1} / {content.tokens.length}
          </p>
        </div>
      )}
    </div>
  );
}
