import type { ArrivalLog } from "@/domain/models";
import { getParts } from "@/lib/time";

export type Confidence = "none" | "low" | "medium" | "high";
export interface Prediction {
  weekday: number;
  sampleSize: number;
  medianMin: number; // минуты от полуночи
  fromMin: number;
  toMin: number;
  confidence: Confidence;
}
export interface PredictorOptions {
  maxSamples: number;        // сколько последних приездов в этот день недели учитывать
  minHalfWindow: number;     // минимальная полуширина окна (мин)
  mediumFrom: number;        // с какого количества записей уверенность «средняя»
  highFrom: number;          // ...«надёжная»
  likelyDayMinCount: number; // сколько приездов в день недели, чтобы считать его «обычным»
}
const DEFAULTS: PredictorOptions = { maxSamples: 12, minHalfWindow: 10, mediumFrom: 3, highFrom: 6, likelyDayMinCount: 2 };

/** Прогноз по медиане и межквартильному размаху (устойчиво к единичным опозданиям). */
export class ArrivalPredictorService {
  private readonly opts: PredictorOptions;
  constructor(private readonly tz: string, opts: Partial<PredictorOptions> = {}) {
    this.opts = { ...DEFAULTS, ...opts };
  }

  predict(arrivals: ArrivalLog[], weekday: number): Prediction | null {
    const minutes = this.samplesByWeekday(arrivals, this.opts.maxSamples)[weekday];
    if (minutes.length === 0) return null;
    const sorted = [...minutes].sort((a, b) => a - b);
    const med = ArrivalPredictorService.quantile(sorted, 0.5);
    const h = this.opts.minHalfWindow;
    const from = Math.min(ArrivalPredictorService.quantile(sorted, 0.25), med - h);
    const to = Math.max(ArrivalPredictorService.quantile(sorted, 0.75), med + h);
    return { weekday, sampleSize: sorted.length, medianMin: med, fromMin: from, toMin: to, confidence: this.confidence(sorted.length) };
  }

  predictAllWeekdays(arrivals: ArrivalLog[]): (Prediction | null)[] {
    return [0, 1, 2, 3, 4, 5, 6].map((d) => this.predict(arrivals, d));
  }

  /** Дни недели, в которые поставщик приезжал не меньше N раз. */
  likelyWeekdays(arrivals: ArrivalLog[]): Set<number> {
    const s = new Set<number>();
    this.samplesByWeekday(arrivals, Infinity).forEach((m, d) => { if (m.length >= this.opts.likelyDayMinCount) s.add(d); });
    return s;
  }

  private confidence(n: number): Confidence {
    if (n === 0) return "none";
    if (n >= this.opts.highFrom) return "high";
    if (n >= this.opts.mediumFrom) return "medium";
    return "low";
  }

  private samplesByWeekday(arrivals: ArrivalLog[], max: number): number[][] {
    const buckets: number[][] = [[], [], [], [], [], [], []];
    const sorted = [...arrivals].sort((a, b) => +new Date(b.arrived_at) - +new Date(a.arrived_at)); // новые первыми
    for (const a of sorted) {
      const p = getParts(new Date(a.arrived_at), this.tz);
      if (buckets[p.weekday].length < max) buckets[p.weekday].push(p.hour * 60 + p.minute);
    }
    return buckets;
  }

  private static quantile(sorted: number[], q: number): number {
    const pos = (sorted.length - 1) * q;
    const lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  }
}
