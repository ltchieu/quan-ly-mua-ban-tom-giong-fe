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
    productName?: string;
    importId: number;
    price: number;
}

export interface Import {
    id: number;
    importDate: string;
    supplierId: number;
    supplierName?: string;
    totalAmount: number;
    paymentStatus: string;
}
