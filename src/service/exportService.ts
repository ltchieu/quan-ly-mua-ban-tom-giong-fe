import { axiosPrivate } from '../api/axios';
import { ExportPagination, ExportRequest, Export } from '../model/ExportModel';

export const getExports = async (): Promise<ExportPagination> => {
    try {
        const response = await axiosPrivate.get('/exports');
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to fetch exports");
    } catch (err: any) {
        console.error("getExports error:", err);
        throw err;
    }
};

export const getExportById = async (id: number): Promise<Export | undefined> => {
    try {
        const response = await axiosPrivate.get(`/exports/${id}`);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to fetch export details");
    } catch (err: any) {
        console.error("getExportById error:", err);
        throw err;
    }
};

export const createExport = async (newExport: ExportRequest): Promise<any> => {
    try {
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


