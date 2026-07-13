import { Token } from "@/lib/types";
import { getTokenSyllables } from "@/lib/text";
import { toneColorClass } from "@/lib/tone";

interface TokenHangulProps {
  token: Token;
}

export default function TokenHangul({ token }: TokenHangulProps) {
  const syllables = getTokenSyllables(token);
  return (
    <>
      {syllables.map((syllable, i) => (
        <span key={i} className={toneColorClass(syllable.tone)}>
          {syllable.hangul}
        </span>
      ))}
    </>
  );
}
