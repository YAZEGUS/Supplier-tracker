import { SupabaseSupplierRepository } from "@/infrastructure/supabase/SupabaseSupplierRepository";
import { SupabaseArrivalRepository } from "@/infrastructure/supabase/SupabaseArrivalRepository";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { ArrivalPredictorService } from "@/services/ArrivalPredictorService";
import { TodayScheduleService } from "@/services/TodayScheduleService";
import type { IArrivalRepository, ISupplierRepository } from "@/domain/repositories";
import { APP_TZ } from "@/lib/time";

/** Composition root: единственное место, где выбираются реализации. */
export async function getContainer() {
  const db = await createSupabaseServerClient();
  const suppliers: ISupplierRepository = new SupabaseSupplierRepository(db);
  const arrivals: IArrivalRepository = new SupabaseArrivalRepository(db);
  const predictor = new ArrivalPredictorService(APP_TZ);
  const schedule = new TodayScheduleService(predictor, APP_TZ);
  return { suppliers, arrivals, predictor, schedule, tz: APP_TZ };
}
