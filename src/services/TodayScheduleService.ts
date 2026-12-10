import type { ArrivalLog, Supplier } from "@/domain/models";
import { dateKey, getParts, minutesOfDay } from "@/lib/time";
import type { ArrivalPredictorService, Prediction } from "./ArrivalPredictorService";

export type ArrivalStatus = "arrived" | "expected" | "delayed" | "unknown";
export interface ScheduleEntry {
  supplier: Supplier;
  prediction: Prediction | null;
  status: ArrivalStatus;
  arrivedAtMin?: number;
}

export class TodayScheduleService {
  constructor(private readonly predictor: ArrivalPredictorService, private readonly tz: string) {}

  build(args: { suppliers: Supplier[]; arrivals: ArrivalLog[]; weekday: number; now: Date }): ScheduleEntry[] {
    const { suppliers, arrivals, weekday, now } = args;
    const np = getParts(now, this.tz);
    const isToday = np.weekday === weekday;
    const nowMin = np.hour * 60 + np.minute;
    const todayKey = dateKey(now, this.tz);

    const bySupplier = new Map<string, ArrivalLog[]>();
    for (const a of arrivals) bySupplier.set(a.supplier_id, [...(bySupplier.get(a.supplier_id) ?? []), a]);

    const entries: ScheduleEntry[] = [];
    for (const supplier of suppliers) {
      const history = bySupplier.get(supplier.id) ?? [];
      const arrivedToday = isToday
        ? history.filter((a) => dateKey(new Date(a.arrived_at), this.tz) === todayKey)
            .sort((a, b) => +new Date(a.arrived_at) - +new Date(b.arrived_at))[0]
        : undefined;
      const expected = supplier.expected_days.includes(weekday) || this.predictor.likelyWeekdays(history).has(weekday);
      if (!expected && !arrivedToday) continue;

      const prediction = this.predictor.predict(history, weekday);
      let status: ArrivalStatus = "unknown";
      if (arrivedToday) status = "arrived";
      else if (prediction) status = isToday && nowMin > prediction.toMin ? "delayed" : "expected";
      entries.push({
        supplier, prediction, status,
        arrivedAtMin: arrivedToday ? minutesOfDay(new Date(arrivedToday.arrived_at), this.tz) : undefined,
      });
    }
    // Сначала ожидаемые (по прогнозу), затем уже приехавшие
    const key = (e: ScheduleEntry) => e.prediction?.medianMin ?? Number.MAX_SAFE_INTEGER;
    return entries.sort((a, b) => {
      const da = a.status === "arrived" ? 1 : 0, db = b.status === "arrived" ? 1 : 0;
      if (da !== db) return da - db;
      return da ? (a.arrivedAtMin ?? 0) - (b.arrivedAtMin ?? 0) : key(a) - key(b);
    });
  }
}
