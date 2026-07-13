"use client";

import { Content } from "@/lib/types";
import TokenPinyin from "./TokenPinyin";
import TokenHangul from "./TokenHangul";
import ToneLegend from "./ToneLegend";

interface SentenceReaderProps {
  content: Content;
}

export default function SentenceReader({ content }: SentenceReaderProps) {
  return (
    <div>
      <div className="mb-4 rounded-lg bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          원문 (간체자)
        </p>
        <p className="mt-1 text-lg leading-relaxed text-slate-900">
          {content.full_text}
        </p>
        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          원문 (번체자)
        </p>
        <p className="mt-1 text-lg leading-relaxed text-slate-500">
          {content.full_text_traditional}
        </p>
      </div>

      <ToneLegend />

      <div className="flex flex-wrap gap-x-1 gap-y-6 rounded-lg border border-slate-200 bg-white p-6">
        {content.tokens.map((token) => (
          <div
            key={token.token_id}
            className="group flex flex-col items-center gap-1 rounded-md px-2 py-1 text-center transition-colors hover:bg-[#8B1E2B]/5"
            title={token.pos}
          >
            <span className="text-2xl leading-tight text-slate-900">
              {token.surface}
            </span>
            <span className="text-sm font-medium leading-tight">
              <TokenPinyin token={token} />
            </span>
            <span className="text-xs leading-tight">
              <TokenHangul token={token} />
            </span>
            <span className="text-xs leading-tight text-slate-400 group-hover:text-slate-600">
              {token.definition}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-lg bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          문장 번역
        </p>
        <p className="mt-1 text-base text-slate-800">
          {content.full_translation}
        </p>
      </div>

      <div className="mt-4 rounded-lg bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          병음
        </p>
        <p className="mt-1 text-base">
          {content.tokens.map((token, i) => (
            <span key={token.token_id}>
              {i > 0 && " "}
              <TokenPinyin token={token} />
            </span>
          ))}
        </p>
      </div>

      <div className="mt-4 rounded-lg bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          한글 발음
        </p>
        <p className="mt-1 text-base">
          {content.tokens.map((token, i) => (
            <span key={token.token_id}>
              {i > 0 && " "}
              <TokenHangul token={token} />
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
