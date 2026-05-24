export interface KpiCards {
    totalRevenue: number;
    totalCost: number;
    estimatedProfit: number;
    estimatedStock: number;
    totalBatch: number;
    activeBatch: number;
    totalCustomer: number;
    totalSupplier: number;
}

export interface RevenueByTime {
    period: string;
    totalImport: number;
    totalExport: number;
    profit: number;
}

export interface TopProduct {
    shrimpName: string;
    characteristic: string;
    totalExportQuantity: number;
    totalRevenue: number;
    revenuePercentage: number;
}

export interface BatchStatusDistribution {
    status: string;
    total: number;
}

export interface TopCustomer {
    customerName: string;
    phone: string;
    totalOrders: number;
    totalSpent: number;
    latestPurchaseDate: string;
}

export interface TopSupplier {
    supplierName: string;
    phone: string;
    totalImports: number;
    totalCost: number;
    latestImportDate: string;
}

export interface LowStockWarning {
    shrimpName: string;
    characteristic: string;
    batchName: string;
    remainingQuantity: number;
}

export interface PaymentStatusDetail {
    paymentStatus: string;
    total: number;
    totalAmount: number;
}

export interface PaymentStatusOverview {
    importPaymentStatus: PaymentStatusDetail[];
    exportPaymentStatus: PaymentStatusDetail[];
}

export interface StatisticsResponse {
    kpiCards: KpiCards;
    revenueByTime: RevenueByTime[];
    topProducts: TopProduct[];
    batchStatusDistribution: BatchStatusDistribution[];
    topCustomers: TopCustomer[];
    topSuppliers: TopSupplier[];
    lowStockWarnings: LowStockWarning[];
    paymentStatus: PaymentStatusOverview;
}
