import { axiosPrivate } from '../api/axios';
import { Batch, StockItem } from '../model/BatchModel';

export const getBatches = async (): Promise<Batch[]> => {
    try {
        const response = await axiosPrivate.get('/batches'); // Assuming endpoint
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getBatches error:", err);
        return [];
    }
};

// Start of helper to get available items for a batch
export const getStockByBatch = async (batchId: number): Promise<StockItem[]> => {
    try {
        const response = await axiosPrivate.get(`/batches/${batchId}/stock`); // Hypothetical endpoint
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getStockByBatch error:", err);
        return [];
    }
};
