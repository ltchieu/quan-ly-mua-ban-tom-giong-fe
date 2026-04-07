export interface Export {
    exportId: number;
    exportDate: string;
    totalAmount: number;
    customerName: string;
    paymentMethod: string;
    createdAt?: string;
}

export interface ExportDetail {
    id: number;
    importDetailId: number;
    quantity: number;
    price: number;
    totalPrice: number;
    batchName?: string;
    shrimpName?: string;
}

export interface ExportRequest {
    exportDate: string;
    customerId: number;
    paymentMethod: string;
    note?: string;
    details: ExportDetailRequest[];
}

export interface ExportDetailRequest {
    importDetailId: number;
    quantity: number;
    price: number;
    deduction?: number;
    returnReason?: string;
    returnQuantity?: number;
}



export interface ExportPagination {
    exports: Export[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
}
