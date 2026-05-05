export interface Export {
    exportId: number;
    exportDate: string;
    totalAmount: number;
    customerName: string;
    customerId?: number;
    paymentMethod: string;
    createdAt?: string;
    detailItems?: ExportDetailItem[];
}

export interface ExportDetailItem {
    batchId: number;
    batchName?: string;
    shrimpName?: string;
    attributeName?: string;
    actualQuantity: number;
    returnedQuantity: number;
    subTotal: number;
    returnReason: string;
}

// ─── Response shape cho GET /exports/{id} ───────────────────────────────────
export interface ExportDetailResponse {
    exportInfo: ExportInfo;
    exportDetails: ExportDetailResponseItem[];
}

export interface ExportInfo {
    exportId: number;
    exportDate: string;
    totalAmount: number;
    customerId?: number;
    customerName: string;
    paymentMethod: string;
}

export interface ExportDetailResponseItem {
    exportDetailId: number;
    importDetailId: number;
    actualQuantity: number;
    deductionRate: number;
    returnedQuantity: number;
    returnReason: string | null;
    totalAmount: number;
    unitPrice: number;
    importDetail: ImportDetailInfo;
}

export interface ImportDetailInfo {
    price: number;
    quantity: number;
    batchName: string;
    batchId: number;
    shrimpName: string;
    shrimpId: number;
    attributeName: string;
    attributeId: number;
}

// ─── Request shapes ──────────────────────────────────────────────────────────
export interface ExportCreationRequest {
    paymentMethod: string;
    totalPayment: number;
    customerId: number;
    exportDetails: ExportDetailCreationRequest[];
}

export interface ExportDetailCreationRequest {
    exportDetailId?: number;
    importDetailId: number;
    batchId: number;
    actualQuantity: number;
    returnedQuantity: number;
    unitPrice: number;
    deductionRate: number;
    subTotal: number;
    returnReason: string;
}

export interface ExportPagination {
    exports: Export[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
}
