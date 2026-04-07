import { axiosPrivate } from '../api/axios';
import { Customer } from '../model/CustomerModel';

export const getCustomers = async (): Promise<Customer[]> => {
    try {
        const response = await axiosPrivate.get('/customers'); // Assuming endpoint
        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getCustomers error:", err);
        return [];
    }
};
