import { axiosPrivate } from '../api/axios';
import { ExportPagination, ExportCreationRequest, ExportDetailResponse } from '../model/ExportModel';

export const getExports = async (
    page: number = 0,
    size: number = 15,
    startDate?: string,
    endDate?: string,
    customerId?: number | null,
): Promise<ExportPagination> => {
    try {
        const params: Record<string, any> = { page, size };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        if (customerId) params.customerId = customerId;

        const response = await axiosPrivate.get('/exports', { params });
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to fetch exports");
    } catch (err: any) {
        console.error("getExports error:", err);
        throw err;
    }
};

export const getExportById = async (id: number): Promise<ExportDetailResponse> => {
    try {
        const response = await axiosPrivate.get(`/exports/${id}`);
        console.log("getExportById", response.data);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to fetch export details");
    } catch (err: any) {
        console.error("getExportById error:", err);
        throw err;
    }
};

export const createExport = async (newExport: ExportCreationRequest): Promise<any> => {
    try {
        console.log("createExport", newExport);
        const response = await axiosPrivate.post('/exports', newExport);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to create export");
    } catch (err: any) {
        console.error("createExport error:", err);
        throw err;
    }
};

export const updateExport = async (id: number, updatedExport: ExportCreationRequest): Promise<any> => {
    try {

        const response = await axiosPrivate.put(`/exports/${id}`, updatedExport);
        console.log("updateExport", response.data);
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to update export");
    } catch (err: any) {
        console.error("updateExport error:", err);
        throw err;
    }
};

export const deleteExport = async (id: number): Promise<void> => {
    try {
        const response = await axiosPrivate.delete(`/exports/${id}`);
        if (response.data && response.data.code === 1000) {
            return;
        }
        throw new Error(response.data?.message || "Failed to delete export");
    } catch (err: any) {
        console.error("deleteExport error:", err);
        throw err;
    }
};


