export interface Supplier {
    id: number;
    name: string;
    phone: string;
    address: string;
}

export interface SupplierName {
    id: number;
    nameSupplier: string;
}

// API response shape for paginated supplier list
export interface SupplierApiDto {
    id: number;
    nameSupplier: string;
    address: string;
    phoneNumber: string;
}

export interface SupplierPageResponse {
    totalPages: number;
    currentPage: number;
    totalItems: number;
    suppliers: SupplierApiDto[];
}

// API response shape for supplier detail with import history
export interface SupplierDetailResponse {
    supplier: SupplierApiDto;
    importFromSuppliers: SupplierImportSummary[];
}

export interface SupplierImportSummary {
    importId: number;
    importDate: string;
    paymentStatus: string;
    totalAmount: number;
    note: string;
}

// Request shape for create/update supplier
export interface SupplierCreationRequest {
    fullName: string;
    address?: string;
    phoneNumber?: string;
}