import { TONE_LEGEND } from "@/lib/tone";

export default function ToneLegend() {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 px-4 py-2 text-xs text-slate-500">
      <span className="font-semibold text-slate-400">성조 색상</span>
      {TONE_LEGEND.map((item) => (
        <span key={item.label} className={`font-medium ${item.className}`}>
          {item.label}
        </span>
      ))}
    </div>
  );
}
