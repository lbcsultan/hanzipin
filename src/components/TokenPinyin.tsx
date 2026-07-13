import { Token } from "@/lib/types";
import { getTokenSyllables } from "@/lib/text";
import { toneColorClass } from "@/lib/tone";

interface TokenPinyinProps {
  token: Token;
}

export default function TokenPinyin({ token }: TokenPinyinProps) {
  const syllables = getTokenSyllables(token);
  return (
    <>
      {syllables.map((syllable, i) => (
        <span key={i} className={toneColorClass(syllable.tone)}>
          {i > 0 && " "}
          {syllable.pinyinDisplay}
        </span>
      ))}
    </>
  );
}
