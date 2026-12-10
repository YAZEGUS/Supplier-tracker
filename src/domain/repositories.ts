import type { ArrivalInput, ArrivalLog, Supplier, SupplierInput } from "./models";

export interface ISupplierRepository {
  list(): Promise<Supplier[]>;
  getById(id: string): Promise<Supplier | null>;
  create(input: SupplierInput): Promise<Supplier>;
  update(id: string, input: SupplierInput): Promise<Supplier>;
  delete(id: string): Promise<void>;
}

export interface IArrivalRepository {
  listBySupplier(supplierId: string, limit?: number): Promise<ArrivalLog[]>;
  listSince(since: Date): Promise<ArrivalLog[]>;
  create(input: ArrivalInput): Promise<ArrivalLog>;
  delete(id: string): Promise<void>;
}
