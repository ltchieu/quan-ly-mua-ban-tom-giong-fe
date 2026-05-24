import { axiosPrivate } from '../api/axios';
import { Batch, StockItem, BatchPageResponse, BatchDetailResponse, BatchApiDto, BatchUpdateRequest } from '../model/BatchModel';

export const getBatches = async (): Promise<Batch[]> => {
    try {
        const response = await axiosPrivate.get('/batch/batch-name');
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getBatches error:", err);
        return [];
    }
};

// Start of helper to get available items for a batch`
export const getStockByBatch = async (batchId: number): Promise<StockItem[]> => {
    try {
        const response = await axiosPrivate.get(`/inventories/available-stock/${batchId}`);
        console.log("getStockByBatch response:", response);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getStockByBatch error:", err);
        return [];
    }
};

export const getBatchListPaginated = async (
    page: number = 0,
    size: number = 15,
    startDate?: string,
    endDate?: string
): Promise<BatchPageResponse | null> => {
    try {
        const params: any = { page, size };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;

        const response = await axiosPrivate.get('/batch', { params });
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        return null;
    } catch (err: any) {
        console.error("getBatchListPaginated error:", err);
        throw err;
    }
};

export const getBatchDetail = async (id: number): Promise<BatchDetailResponse | null> => {
    try {
        const response = await axiosPrivate.get(`/batch/${id}`);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        return null;
    } catch (err: any) {
        console.error("getBatchDetail error:", err);
        throw err;
    }
};

export const updateBatch = async (id: number, request: BatchUpdateRequest): Promise<BatchApiDto | null> => {
    try {
        const response = await axiosPrivate.put(`/batch/${id}`, request);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        return null;
    } catch (err: any) {
        console.error("updateBatch error:", err);
        throw err;
    }
};

export const cancelBatchStatus = async (id: number): Promise<boolean> => {
    try {
        const response = await axiosPrivate.put(`/batch/change-status-canceled/${id}`);
        if (response.data && response.data.code === 1000) {
            return true;
        }
        return false;
    } catch (err: any) {
        console.error("cancelBatchStatus error:", err);
        throw err;
    }
};
