import { axiosPrivate } from '../api/axios';
import { InventoryPageResponse, InventoryDetailDto, InventoryFilterRequest } from '../model/InventoryModel';

export const getInventoriesPaginated = async (
    request: InventoryFilterRequest = {}
): Promise<InventoryPageResponse | null> => {
    try {
        const { page = 0, size = 15, startDate, endDate, batchId, shrimpId, attributeId } = request;
        const params: any = { page, size };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        if (batchId) params.batchId = batchId;
        if (shrimpId) params.shrimpId = shrimpId;
        if (attributeId) params.attributeId = attributeId;

        const response = await axiosPrivate.get('/inventories', { params });
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return null;
    } catch (err: any) {
        console.error("getInventories error:", err);
        throw err;
    }
};

export const getInventoryDetail = async (id: number): Promise<InventoryDetailDto | null> => {
    try {
        const response = await axiosPrivate.get(`/inventories/${id}`);
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return null;
    } catch (err: any) {
        console.error("getInventoryDetail error:", err);
        throw err;
    }
};

export const updateInventoryLoss = async (
    id: number,
    request: { lossQuantity: number; reason: string }
): Promise<InventoryDetailDto | null> => {
    try {
        const response = await axiosPrivate.post(`/inventories/${id}/loss`, request);
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return null;
    } catch (err: any) {
        console.error("updateInventoryLoss error:", err);
        throw err;
    }
};

