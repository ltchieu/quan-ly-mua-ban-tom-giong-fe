export const formatCurrency = (val: number): string => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

export const formatNumber = (val: number): string => {
    return new Intl.NumberFormat('vi-VN').format(val);
};
