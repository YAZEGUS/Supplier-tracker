import type { SupabaseClient } from "@supabase/supabase-js";
import type { Supplier, SupplierInput } from "@/domain/models";
import type { ISupplierRepository } from "@/domain/repositories";

const COLS = "id,name,expected_days,notes";

export class SupabaseSupplierRepository implements ISupplierRepository {
  constructor(private readonly db: SupabaseClient) {}

  async list(): Promise<Supplier[]> {
    const { data, error } = await this.db.from("suppliers").select(COLS).order("name");
    if (error) throw new Error(error.message);
    return data as Supplier[];
  }
  async getById(id: string): Promise<Supplier | null> {
    const { data, error } = await this.db.from("suppliers").select(COLS).eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Supplier) ?? null;
  }
  async create(input: SupplierInput): Promise<Supplier> {
    const { data, error } = await this.db.from("suppliers").insert(input).select(COLS).single();
    if (error) throw new Error(error.message);
    return data as Supplier;
  }
  async update(id: string, input: SupplierInput): Promise<Supplier> {
    const { data, error } = await this.db.from("suppliers").update(input).eq("id", id).select(COLS).single();
    if (error) throw new Error(error.message);
    return data as Supplier;
  }
  async delete(id: string): Promise<void> {
    const { error } = await this.db.from("suppliers").delete().eq("id", id);
    if (error) throw new Error(error.message);
  }
}
