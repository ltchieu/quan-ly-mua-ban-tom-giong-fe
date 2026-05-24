import { axiosPrivate } from '../api/axios';
import {
    StatisticsResponse,
    KpiCards,
    RevenueByTime,
    TopProduct,
    BatchStatusDistribution,
    TopCustomer,
    TopSupplier,
    LowStockWarning,
    PaymentStatusOverview
} from '../model/StatisticsModel';

export const getStatisticsOverview = async (
    topLimit?: number,
    stockThreshold?: number
): Promise<StatisticsResponse | null> => {
    try {
        const params: any = {};
        if (topLimit !== undefined) params.topLimit = topLimit;
        if (stockThreshold !== undefined) params.stockThreshold = stockThreshold;

        const response = await axiosPrivate.get('/statistics/overview', { params });
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return null;
    } catch (err: any) {
        console.error("getStatisticsOverview error:", err);
        return null;
    }
};

export const getKpiCards = async (): Promise<KpiCards | null> => {
    try {
        const response = await axiosPrivate.get('/statistics/kpi');
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return null;
    } catch (err: any) {
        console.error("getKpiCards error:", err);
        return null;
    }
};

export const getRevenueByTime = async (): Promise<RevenueByTime[]> => {
    try {
        const response = await axiosPrivate.get('/statistics/revenue');
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getRevenueByTime error:", err);
        return [];
    }
};

export const getTopProducts = async (limit?: number): Promise<TopProduct[]> => {
    try {
        const params: any = {};
        if (limit !== undefined) params.limit = limit;

        const response = await axiosPrivate.get('/statistics/top-products', { params });
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getTopProducts error:", err);
        return [];
    }
};

export const getBatchStatusDistribution = async (): Promise<BatchStatusDistribution[]> => {
    try {
        const response = await axiosPrivate.get('/statistics/batch-status');
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getBatchStatusDistribution error:", err);
        return [];
    }
};

export const getTopCustomers = async (limit?: number): Promise<TopCustomer[]> => {
    try {
        const params: any = {};
        if (limit !== undefined) params.limit = limit;

        const response = await axiosPrivate.get('/statistics/top-customers', { params });
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getTopCustomers error:", err);
        return [];
    }
};

export const getTopSuppliers = async (limit?: number): Promise<TopSupplier[]> => {
    try {
        const params: any = {};
        if (limit !== undefined) params.limit = limit;

        const response = await axiosPrivate.get('/statistics/top-suppliers', { params });
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getTopSuppliers error:", err);
        return [];
    }
};

export const getLowStockWarnings = async (threshold?: number): Promise<LowStockWarning[]> => {
    try {
        const params: any = {};
        if (threshold !== undefined) params.threshold = threshold;

        const response = await axiosPrivate.get('/statistics/low-stock', { params });
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return [];
    } catch (err: any) {
        console.error("getLowStockWarnings error:", err);
        return [];
    }
};

export const getPaymentStatusOverview = async (): Promise<PaymentStatusOverview | null> => {
    try {
        const response = await axiosPrivate.get('/statistics/payment-status');
        if (response.data && (response.data.code === 200 || response.data.code === 1000)) {
            return response.data.data;
        }
        return null;
    } catch (err: any) {
        console.error("getPaymentStatusOverview error:", err);
        return null;
    }
};
