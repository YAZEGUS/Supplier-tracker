import type { Prediction } from "@/services/ArrivalPredictorService";
import { WEEKDAYS_SHORT, formatMinutes } from "@/lib/time";
import { CONFIDENCE_LABEL } from "@/lib/labels";

const START = 5 * 60, END = 20 * 60;
const pct = (m: number) => Math.min(100, Math.max(0, ((m - START) / (END - START)) * 100));

/** Время приезда по дням недели: окно (полоса) и медиана (метка) на шкале 05:00–20:00. */
export function WeekChart({ predictions }: { predictions: (Prediction | null)[] }) {
  return (
    <div className="flex flex-col gap-3">
      {predictions.map((p, d) => (
        <div key={d} className="flex items-center gap-3">
          <span className="w-7 text-sm font-semibold text-zinc-300">{WEEKDAYS_SHORT[d]}</span>
          <div className="flex-1">
            <div className="relative h-3 rounded-full bg-ink">
              {p && <>
                <div className="absolute inset-y-0 rounded-full bg-accent/35" style={{ left: `${pct(p.fromMin)}%`, width: `${Math.max(2, pct(p.toMin) - pct(p.fromMin))}%` }} />
                <div className="absolute -inset-y-0.5 w-1 rounded bg-accent" style={{ left: `${pct(p.medianMin)}%` }} />
              </>}
            </div>
            <p className="tabular mt-1 text-xs text-zinc-400">
              {p ? `${formatMinutes(p.fromMin)}–${formatMinutes(p.toMin)} · ${p.sampleSize} зап. · ${CONFIDENCE_LABEL[p.confidence]}` : "нет данных"}
            </p>
          </div>
        </div>
      ))}
      <div className="tabular flex justify-between pl-10 text-[11px] text-zinc-500"><span>05:00</span><span>12:00</span><span>20:00</span></div>
    </div>
  );
}
