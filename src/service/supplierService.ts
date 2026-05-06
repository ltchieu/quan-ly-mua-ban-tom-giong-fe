import { axiosPrivate } from '../api/axios';
import {
    SupplierPageResponse,
    SupplierDetailResponse,
    SupplierCreationRequest,
    SupplierApiDto,
} from '../model/SupplierModel';

export const getSuppliersPaginated = async (
    page: number = 0,
    size: number = 15,
    supplierName?: string,
): Promise<SupplierPageResponse> => {
    try {
        const params: Record<string, any> = { page, size };
        if (supplierName) params.supplierName = supplierName;

        const response = await axiosPrivate.get('/suppliers', { params });
        console.log("getSuppliersPaginated", response.data);
        if (response.data && (response.data.code === 1000)) {
            return response.data.data;
        }
        throw new Error(response.data?.message || 'Failed to fetch suppliers');
    } catch (err: any) {
        console.error('getSuppliersPaginated error:', err);
        throw err;
    }
};

export const getSupplierDetail = async (id: number): Promise<SupplierDetailResponse> => {
    try {
        const response = await axiosPrivate.get(`/suppliers/${id}`);
        if (response.data && (response.data.code === 1000)) {
            return response.data.data;
        }
        throw new Error(response.data?.message || 'Failed to fetch supplier detail');
    } catch (err: any) {
        console.error('getSupplierDetail error:', err);
        throw err;
    }
};

export const createSupplier = async (data: SupplierCreationRequest): Promise<SupplierApiDto> => {
    try {
        const response = await axiosPrivate.post('/suppliers', data);
        if (response.data && (response.data.code === 1000)) {
            return response.data.data;
        }
        throw new Error(response.data?.message || 'Failed to create supplier');
    } catch (err: any) {
        console.error('createSupplier error:', err);
        throw err;
    }
};

export const updateSupplier = async (id: number, data: SupplierCreationRequest): Promise<SupplierApiDto> => {
    try {
        const response = await axiosPrivate.put(`/suppliers/${id}`, data);
        if (response.data && (response.data.code === 1000)) {
            return response.data.data;
        }
        throw new Error(response.data?.message || 'Failed to update supplier');
    } catch (err: any) {
        console.error('updateSupplier error:', err);
        throw err;
    }
};
