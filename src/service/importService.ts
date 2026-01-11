import { Import, ImportDetail, Product, Supplier } from '../model/ImportModel';

// Mock Data
let MOCK_PRODUCTS: Product[] = [
    { id: 1, name: 'Tôm Sú' },
    { id: 2, name: 'Tôm Thẻ' },
    { id: 3, name: 'Tôm Hùm' },
    { id: 4, name: 'Tôm Càng Xanh' },
];

let MOCK_SUPPLIERS: Supplier[] = [
    { id: 1, name: 'C.P. Việt Nam', phone: '0901234567', address: 'KCN Biên Hòa 2' },
    { id: 2, name: 'Minh Phú', phone: '0909888777', address: 'Cà Mau' },
    { id: 3, name: 'Việt Úc', phone: '0912341234', address: 'Bạc Liêu' },
];

let MOCK_IMPORTS: Import[] = [
    {
        id: 1,
        importDate: '2023-10-25T10:00:00.000Z',
        supplierId: 1,
        supplierName: 'C.P. Việt Nam',
        totalAmount: 15000000,
        paymentStatus: 'Paid',
        note: 'Nhập hàng đợt 1',
        details: [
            { id: 1, importId: 1, productId: 1, productName: 'Tôm Sú', quantity: 100, price: 150000 }
        ]
    },
    {
        id: 2,
        importDate: '2023-10-26T14:30:00.000Z',
        supplierId: 2,
        supplierName: 'Minh Phú',
        totalAmount: 22000000,
        paymentStatus: 'Unpaid',
        note: 'Chưa thanh toán',
        details: [
            { id: 2, importId: 2, productId: 2, productName: 'Tôm Thẻ', quantity: 200, price: 110000 }
        ]
    }
];

// Service Functions
export const getImports = async (): Promise<Import[]> => {
    return new Promise((resolve) => {
        setTimeout(() => resolve([...MOCK_IMPORTS]), 500);
    });
};

export const getImportById = async (id: number): Promise<Import | undefined> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const imp = MOCK_IMPORTS.find(i => i.id === id);
            resolve(imp);
        }, 300);
    });
};

export const createImport = async (newImport: Omit<Import, 'id'>): Promise<Import> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const id = MOCK_IMPORTS.length > 0 ? Math.max(...MOCK_IMPORTS.map(i => i.id)) + 1 : 1;
            const createdImport = { ...newImport, id };

            // Auto fill supplier name if missing
            if (!createdImport.supplierName) {
                const supplier = MOCK_SUPPLIERS.find(s => s.id === createdImport.supplierId);
                if (supplier) createdImport.supplierName = supplier.name;
            }

            MOCK_IMPORTS.unshift(createdImport);
            resolve(createdImport);
        }, 800);
    });
};

export const getSuppliers = async (): Promise<Supplier[]> => {
    return new Promise((resolve) => resolve([...MOCK_SUPPLIERS]));
};

export const getProducts = async (): Promise<Product[]> => {
    return new Promise((resolve) => resolve([...MOCK_PRODUCTS]));
};
