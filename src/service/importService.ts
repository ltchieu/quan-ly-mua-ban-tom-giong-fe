import { Import, Shrimp, ImportPagination, ImportRequest, Attribute, ImportDetailResponse } from '../model/ImportModel';
import { axiosPrivate } from '../api/axios';
import { SupplierName } from '../model/SupplierModel';

export const getImports = async (
    page: number = 0,
    size: number = 15,
    startDate?: string,
    endDate?: string,
    supplierId?: number | null,
): Promise<ImportPagination> => {
    try {
        const params: Record<string, any> = { page, size };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        if (supplierId) params.supplierId = supplierId;

        const response = await axiosPrivate.get('/imports', { params });
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to fetch imports");
    } catch (err: any) {
        console.error("getImports error:", err);
        throw err;
    }
};

export const getImportById = async (id: number): Promise<ImportDetailResponse | undefined> => {
    try {
        const response = await axiosPrivate.get(`/imports/${id}`);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to fetch import details");
    } catch (err: any) {
        console.error("getImportById error:", err);
        throw err;
    }
};

export const createImport = async (newImport: ImportRequest): Promise<Import> => {
    try {
        const response = await axiosPrivate.post('/imports', newImport);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to create import");
    } catch (err: any) {
        console.error("createImport error:", err);
        throw err;
    }
};

export const updateImport = async (id: number, updatedImport: ImportRequest): Promise<Import> => {
    try {
        const response = await axiosPrivate.put(`/imports/${id}`, updatedImport);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to update import");
    } catch (err: any) {
        console.error("updateImport error:", err);
        throw err;
    }
};

export const deleteImport = async (id: number): Promise<void> => {
    try {
        const response = await axiosPrivate.delete(`/imports/${id}`);
        if (response.data && response.data.code === 1000) {
            return;
        }
        throw new Error(response.data?.message || "Failed to delete import");
    } catch (err: any) {
        console.error("deleteImport error:", err);
        throw err;
    }
};

export const getSuppliersName = async (): Promise<SupplierName[]> => {
    try {
        const response = await axiosPrivate.get('/suppliers/names');
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to fetch supplier's name");
    } catch (err: any) {
        console.error("getSuppliersName error:", err);
        throw err;
    }
};

export const getShrimpsName = async (): Promise<Shrimp[]> => {
    try {
        const response = await axiosPrivate.get('/shrimps');
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to fetch Shrimp");
    } catch (err: any) {
        console.error("getShrimp error:", err);
        throw err;
    }
};

export const getAttributesName = async (): Promise<Attribute[]> => {
    try {
        const response = await axiosPrivate.get('/attributes');
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error(response.data?.message || "Failed to fetch Attribute");
    } catch (err: any) {
        console.error("getAttribute error:", err);
        throw err;
    }
};