export interface Product {
    id: number;
    name: string;
}

export interface Supplier {
    id: number;
    name: string;
    phone: string;
    address: string;
}

export interface ImportDetail {
    id: number;
    quantity: number;
    productId: number;
    productName?: string; // For display convenience
    importId: number;
    price: number;
}

export interface Import {
    id: number;
    importDate: string; // ISO string for DateTime
    supplierId: number;
    supplierName?: string; // For display convenience
    totalAmount: number;
    paymentStatus: 'Paid' | 'Unpaid' | 'Partial';
    note: string;
    details?: ImportDetail[];
}
