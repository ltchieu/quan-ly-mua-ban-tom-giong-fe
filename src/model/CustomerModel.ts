export interface Customer {
    customerId: number;
    fullName: string;
    phoneNumber?: string;
    address?: string;
}

export interface CustomerPageResponse {
    customers: CustomerApiDto[];
    totalPages: number;
    currentPage: number;
    totalItems: number;
}

export interface CustomerApiDto {
    customerId: number;
    fullName: string;
    phoneNumber: string;
    address: string;
}

export interface CustomerExportSummary {
    exportId: number;
    exportDate: string;
    paymentMethod: string;
    totalPayment: number;
}

export interface CustomerDetailResponse {
    id: number;
    fullName: string;
    phoneNumber: string;
    address: string;
    exports: CustomerExportSummary[];
}

export interface CustomerCreationRequest {
    fullName: string;
    phoneNumber?: string;
    address?: string;
}
