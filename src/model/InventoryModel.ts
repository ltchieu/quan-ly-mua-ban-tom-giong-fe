export interface InventoryFilterRequest {
    page?: number;
    size?: number;
    startDate?: string;
    endDate?: string;
    batchId?: number;
    shrimpId?: number;
    attributeId?: number;
}

export interface InventoryListDto {
    id: number;
    stockQuantity: number;
    updatedAt: string;
    shrimpName: string;
    attributeName: string;
    batchName: string;
    storedAt?: string;
    lastCheckedAt?: string;
}

export interface InventoryPageResponse {
    totalElements: number;
    pageNumber: number;
    totalPages: number;
    inventories: InventoryListDto[];
}

export interface InventoryBatchDto {
    id: number;
    batchName: string;
    status: string;
    createdDate: string;
}

export interface InventoryPriceDto {
    importPrice: number;
    totalImportCost: number;
    estimatedValue: number;
}

export interface InventoryDetailDto {
    id: number;
    shrimpId: number;
    attributeId: number;
    shrimpName: string;
    attributeName: string;
    stockQuantity: number;
    importQuantity: number;
    exportedQuantity: number;
    updatedAt: string;
    returnedQuantity: number;
    deadOrLostQuantity: number;
    batch: InventoryBatchDto;
    price: InventoryPriceDto;
    storedAt?: string;
    lastCheckedAt?: string;
}

export interface InventoryLossRequest {
    lossQuantity: number;
    reason: string;
}

