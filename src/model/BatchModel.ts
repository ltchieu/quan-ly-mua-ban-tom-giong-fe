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
