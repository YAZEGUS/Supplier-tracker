/** Дни недели: 0 = Пн ... 6 = Вс */
export interface Supplier {
  id: string;
  name: string;
  expected_days: number[];
  notes: string | null;
}
export type SupplierInput = Pick<Supplier, "name" | "expected_days" | "notes">;

export interface ArrivalLog {
  id: string;
  supplier_id: string;
  arrived_at: string; // ISO timestamp (UTC)
  comment: string | null;
}
export type ArrivalInput = { supplier_id: string; arrived_at: string; comment: string | null };
