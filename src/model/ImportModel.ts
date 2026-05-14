export interface Shrimp {
    id: number;
    nameShrimp: string;
}

export interface Attribute {
    id: number;
    nameAttribute: string;
}


export interface ImportDetail {
    id: number;
    quantity: number;
    shrimpId: number;
    shrimpName?: string;
    importId: number;
    price: number;
}

export interface Import {
    id: number;
    importDate: string;
    supplierId: number;
    supplierName?: string;
    totalAmount: number;
    paymentStatus: string;
}

export interface ImportPagination {
    currentPage: number;
    imports: Import[];
    totalItems: number;
    totalPages: number;
}
export interface ImportDetailRequest {
    importDetailId?: number;
    importId?: number;
    quantity: number;
    price: number;
    batchId?: number;
    batchName?: string;
    shrimpId: number;
    attributeId?: number;
}

export interface ImportRequest {
    id?: number;
    totalAmount: number;
    paymentStatus: string;
    note: string;
    supplierId: number;
    employeeId: number;
    importDetails: ImportDetailRequest[];
}

export interface ImportItemDetail {
    importDetailId: number;
    price: number;
    quantity: number;
    batchName?: string;
    batchId?: number;
    shrimpName: string;
    shrimpId: number;
    attributeName?: string;
    attributeId?: number;
}

export interface ImportDetailResponse {
    importId: number;
    importDate: string;
    supplierName: string;
    supplierId: number;
    totalAmount: number;
    paymentStatus: string;
    importDetails: ImportItemDetail[];
}
