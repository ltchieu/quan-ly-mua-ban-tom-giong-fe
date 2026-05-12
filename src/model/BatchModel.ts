export interface Batch {
    id: number;
    batchName: string;
}

export interface StockItem {
    importDetailId: number;
    shrimpName: string;
    attributeName: string;
    remainingQuantity: number;
    importPrice: number;
}

export interface BatchApiDto {
    id: number;
    batchName: string;
    createdDate: string;
    status: 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}

export interface BatchPageResponse {
    totalItems: number;
    currentPage: number;
    totalPages: number;
    batchList: BatchApiDto[];
}

export interface ShrimpListDto {
    shrimpName: string;
    characteristic: string;
    importQuantity: number;
    importPrice: number;
    totalAmount: number;
    exportedQuantity: number;
    remainingQuantity: number;
}

export interface ImportReceiptDto {
    receiptId: number;
    importDate: string;
    totalCost: number;
    paymentStatus: string;
    note: string;
    supplierName: string;
    supplierPhone: string;
    supplierAddress: string;
}

export interface ExportStatisticsDto {
    totalExportCount: number;
    totalExportQuantity: number;
    totalExportRevenue: number;
    customerList: string[];
}

export interface BatchDetailResponse {
    id: number;
    batchName: string;
    createdAt: string;
    status: 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    shrimpList: ShrimpListDto[];
    importReceipt: ImportReceiptDto[];
    exportStatistics: ExportStatisticsDto;
}

export interface BatchUpdateRequest {
    batchName?: string;
    status?: 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}
