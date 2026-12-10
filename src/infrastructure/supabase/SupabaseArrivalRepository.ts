import type { SupabaseClient } from "@supabase/supabase-js";
import type { ArrivalInput, ArrivalLog } from "@/domain/models";
import type { IArrivalRepository } from "@/domain/repositories";

const COLS = "id,supplier_id,arrived_at,comment";

export class SupabaseArrivalRepository implements IArrivalRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listBySupplier(supplierId: string, limit = 200): Promise<ArrivalLog[]> {
    const { data, error } = await this.db.from("arrival_logs").select(COLS)
      .eq("supplier_id", supplierId).order("arrived_at", { ascending: false }).limit(limit);
    if (error) throw new Error(error.message);
    return data as ArrivalLog[];
  }
  async listSince(since: Date): Promise<ArrivalLog[]> {
    const { data, error } = await this.db.from("arrival_logs").select(COLS)
      .gte("arrived_at", since.toISOString()).order("arrived_at", { ascending: false }).limit(5000);
    if (error) throw new Error(error.message);
    return data as ArrivalLog[];
  }
  async create(input: ArrivalInput): Promise<ArrivalLog> {
    const { data, error } = await this.db.from("arrival_logs").insert(input).select(COLS).single();
    if (error) throw new Error(error.message);
    return data as ArrivalLog;
  }
  async delete(id: string): Promise<void> {
    const { error } = await this.db.from("arrival_logs").delete().eq("id", id);
    if (error) throw new Error(error.message);
  }
}
