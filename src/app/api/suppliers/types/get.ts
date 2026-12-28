interface SupplierRow {
  id: number;
  name: string;
  phone: string | null;
  email: string;
  createdAt: Date;
}

// Shape of a supplier as returned by the API (schema: Supplier)
export interface SupplierDto {
  id: number;
  name: string;
  phone: string | null;
  email: string;
  created_at: Date;
}

export function toSupplierDto(supplier: SupplierRow): SupplierDto {
  return {
    id: supplier.id,
    name: supplier.name,
    phone: supplier.phone,
    email: supplier.email,
    created_at: supplier.createdAt,
  };
}

// GET /suppliers -> Supplier[]
export type ListSuppliersResponse = SupplierDto[];

// GET /suppliers/{id}  and  GET /suppliers/{id}/movements
export interface GetSupplierParams {
  id: number;
}

export type GetSupplierResponse = SupplierDto;
