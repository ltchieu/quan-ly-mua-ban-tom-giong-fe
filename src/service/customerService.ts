import { axiosPrivate } from '../api/axios';
import { Customer, CustomerPageResponse, CustomerDetailResponse, CustomerCreationRequest, CustomerApiDto } from '../model/CustomerModel';

export const getCustomers = async (): Promise<Customer[]> => {
    try {
        const response = await axiosPrivate.get('/customers/customer-name');
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getCustomers error:", err);
        return [];
    }
};

export const getCustomersPaginated = async (page: number = 0, size: number = 15, name?: string): Promise<CustomerPageResponse> => {
    try {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('size', size.toString());
        if (name) {
            params.append('name', name);
        }
        const response = await axiosPrivate.get(`/customers?${params.toString()}`);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error("Failed to fetch customers");
    } catch (err: any) {
        console.error("getCustomersPaginated error:", err);
        throw err;
    }
};

export const getCustomerDetail = async (id: number): Promise<CustomerDetailResponse> => {
    try {
        const response = await axiosPrivate.get(`/customers/${id}`);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error("Failed to fetch customer detail");
    } catch (err: any) {
        console.error("getCustomerDetail error:", err);
        throw err;
    }
};

export const createCustomer = async (data: CustomerCreationRequest): Promise<CustomerApiDto> => {
    try {
        const response = await axiosPrivate.post('/customers', data);
        if (response.data && response.data.code === 1000) {
            return response.data.data;

        }
        throw new Error("Failed to create customer");
    } catch (err: any) {
        console.error("createCustomer error:", err);
        throw err;
    }
};

export const updateCustomer = async (id: number, data: CustomerCreationRequest): Promise<CustomerApiDto> => {
    try {
        const response = await axiosPrivate.put(`/customers/${id}`, data);
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error("Failed to update customer");
    } catch (err: any) {
        console.error("updateCustomer error:", err);
        throw err;
    }
};
