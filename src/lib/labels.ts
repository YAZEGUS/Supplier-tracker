import type { Confidence } from "@/services/ArrivalPredictorService";
export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  none: "нет данных", low: "мало данных", medium: "средняя уверенность", high: "надёжный прогноз",
};
