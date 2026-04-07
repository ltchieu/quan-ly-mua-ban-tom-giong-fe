export interface Batch {
    id: number;
    name: string; // ten_lo
}

export interface StockItem {
    importDetailId: number;
    batchName: string;
    shrimpName: string;
    remainingQuantity: number; // calculated from import qty - exported qty
    importPrice: number;
}
