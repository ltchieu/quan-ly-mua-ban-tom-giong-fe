import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faArrowLeft, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';

import { ExportCreationRequest, ExportDetailCreationRequest } from '../../model/ExportModel';
import { Customer } from '../../model/CustomerModel';
import { Batch, StockItem } from '../../model/BatchModel';
import { createExport } from '../../service/exportService';
import { getCustomers } from '../../service/customerService';
import { getBatches, getStockByBatch } from '../../service/batchService';

// DTO nội bộ cho form — chỉ dùng trong trang tạo mới
interface ExportDetailFormItem {
    exportDetailId?: number;
    importDetailId: number;
    batchId: number;
    quantity: number;
    price: number;
    returnedQuantity: number;
    deductionRate: number;
    shrimpName: string;
    attributeName: string;
    returnReason: string;
}

const PAYMENT_METHOD_MAP: Record<string, string> = {
    'Tiền mặt': 'CASH',
    'Chuyển khoản': 'TRANSFER',
    'Công nợ': 'DEBT',
};

const ExportCreatePage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Master data
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [batches, setBatches] = useState<Batch[]>([]);

    // Form state
    const [customerId, setCustomerId] = useState<string>('');
    const [exportDate, setExportDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [paymentMethod, setPaymentMethod] = useState<string>('Chuyển khoản');
    const [details, setDetails] = useState<ExportDetailFormItem[]>([]);

    // Item entry state
    const [selectedBatchId, setSelectedBatchId] = useState<number | ''>('');
    const [availableStock, setAvailableStock] = useState<StockItem[]>([]);
    const [selectedStockId, setSelectedStockId] = useState<number | ''>('');
    const [quantity, setQuantity] = useState<number | ''>('');
    const [price, setPrice] = useState<number | ''>('');
    const [deductionRate, setDeductionRate] = useState<number>(0);

    // Toast
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    // Tải customers và batches song song — async-parallel từ skill
    const loadMasterData = useCallback(async () => {
        try {
            const [custData, batchData] = await Promise.all([getCustomers(), getBatches()]);
            setCustomers(custData);
            setBatches(batchData);
        } catch (error) {
            console.error('Failed to load master data', error);
        }
    }, []);

    useEffect(() => {
        loadMasterData();
    }, [loadMasterData]);

    // Tải tồn kho khi chọn lô — primitive dependency (rerender-dependencies từ skill)
    useEffect(() => {
        if (selectedBatchId) {
            getStockByBatch(Number(selectedBatchId)).then(setAvailableStock).catch(console.error);
        } else {
            setAvailableStock([]);
        }
    }, [selectedBatchId]);

    const handleAddItem = useCallback(() => {
        if (!selectedStockId || !quantity || !price) {
            setToast({ open: true, message: 'Vui lòng điền đầy đủ thông tin chi tiết', severity: 'error' });
            return;
        }

        const stockItem = availableStock.find(s => s.importDetailId === Number(selectedStockId));
        if (!stockItem) return;

        if (Number(quantity) > stockItem.remainingQuantity) {
            setToast({ open: true, message: `Số lượng vượt quá tồn kho (${stockItem.remainingQuantity})`, severity: 'error' });
            return;
        }

        setDetails(prev => [...prev, {
            importDetailId: Number(selectedStockId),
            batchId: Number(selectedBatchId),
            quantity: Number(quantity),
            price: Number(price),
            returnedQuantity: 0,
            deductionRate: Number(deductionRate),
            shrimpName: stockItem.shrimpName,
            attributeName: stockItem.attributeName,
            returnReason: '',
        }]);

        setSelectedStockId('');
        setQuantity('');
        setPrice('');
        setDeductionRate(0);
    }, [selectedStockId, quantity, price, deductionRate, availableStock, selectedBatchId]);

    const handleRemoveItem = useCallback((index: number) => {
        setDetails(prev => prev.filter((_, i) => i !== index));
    }, []);

    // [rerender-functional-setstate] Cập nhật từng field của dòng trong bảng
    const handleUpdateItem = useCallback(
        (index: number, field: 'returnedQuantity' | 'returnReason' | 'deductionRate', value: number | string) => {
            if (field === 'returnedQuantity' && Number(value) > details[index].quantity) {
                setToast({ open: true, message: 'Số lượng trả lại không được lớn hơn số lượng xuất', severity: 'error' });
                setDetails(prev => prev.map((item, i) => i === index ? { ...item, [field]: 0 } : item));
                return;
            }

            setDetails(prev =>
                prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
            );
        },
        [details, setToast]
    );

    const calculateTotal = useCallback(() =>
        details.reduce((sum, item) => sum + item.quantity * item.price, 0),
    [details]);

    const handleSubmit = useCallback(async () => {
        if (!customerId || details.length === 0) {
            setToast({ open: true, message: 'Vui lòng chọn khách hàng và thêm ít nhất một mặt hàng', severity: 'error' });
            return;
        }

        setLoading(true);

        const detailsPayload: ExportDetailCreationRequest[] = details.map(d => ({
            importDetailId: d.importDetailId,
            batchId: d.batchId,
            actualQuantity: d.quantity,
            returnedQuantity: d.returnedQuantity,
            unitPrice: d.price,
            deductionRate: d.deductionRate,
            subTotal: d.quantity * d.price,
            returnReason: d.returnReason,
        }));

        const request: ExportCreationRequest = {
            customerId: Number(customerId),
            paymentMethod: PAYMENT_METHOD_MAP[paymentMethod] ?? paymentMethod,
            totalPayment: calculateTotal(),
            exportDetails: detailsPayload,
        };

        try {
            await createExport(request);
            setToast({ open: true, message: 'Tạo đơn xuất hàng thành công', severity: 'success' });
            setTimeout(() => navigate('/exports'), 1500);
        } catch (error) {
            console.error('createExport failed', error);
            setToast({ open: true, message: 'Tạo đơn thất bại', severity: 'error' });
            setLoading(false);
        }
    }, [customerId, paymentMethod, details, calculateTotal, navigate]);

    return (
        <Box sx={{ p: 3 }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <IconButton onClick={() => navigate('/exports')}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                </IconButton>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Tạo Xuất hàng mới
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {/* ── Left panel ── */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper className="animate-fade-in-up delay-100" sx={{ p: 3, borderRadius: 2 }}>
                        <Typography variant="h6" fontWeight="bold" mb={2} color="text.secondary">
                            Thông tin chung
                        </Typography>

                        <TextField
                            select
                            fullWidth
                            label="Khách hàng"
                            value={customerId}
                            onChange={(e) => setCustomerId(e.target.value)}
                            margin="normal"
                        >
                            {customers.map((cust) => (
                                <MenuItem key={cust.customerId} value={String(cust.customerId)}>
                                    {cust.fullName} - {cust.phoneNumber}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            type="date"
                            fullWidth
                            label="Ngày xuất"
                            value={exportDate}
                            onChange={(e) => setExportDate(e.target.value)}
                            margin="normal"
                            InputLabelProps={{ shrink: true }}
                        />

                        <TextField
                            select
                            fullWidth
                            label="Hình thức thanh toán"
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            margin="normal"
                        >
                            <MenuItem value="Tiền mặt">Tiền mặt</MenuItem>
                            <MenuItem value="Chuyển khoản">Chuyển khoản</MenuItem>
                            <MenuItem value="Công nợ">Công nợ</MenuItem>
                        </TextField>

                        <Box mt={3} p={2} border="1px solid #E5E4E2" borderRadius={2}>
                            <Typography variant="subtitle1" color="text.secondary">Tổng tiền dự kiến</Typography>
                            <Typography variant="h4" color="primary" fontWeight="bold">
                                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(calculateTotal())}
                            </Typography>
                        </Box>

                        <Button
                            fullWidth
                            variant="contained"
                            color="primary"
                            size="large"
                            startIcon={<FontAwesomeIcon icon={faSave} />}
                            onClick={handleSubmit}
                            disabled={loading}
                            sx={{ mt: 3, py: 1.5, fontWeight: 'bold' }}
                        >
                            {loading ? 'Đang lưu...' : 'Lưu đơn hàng'}
                        </Button>
                    </Paper>
                </Grid>

                {/* ── Right panel ── */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper className="animate-fade-in-up delay-150" sx={{ p: 3, borderRadius: 2 }}>
                        <Typography variant="h6" fontWeight="bold" mb={2} color="text.secondary">
                            Chi tiết đơn hàng
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
                            <TextField
                                select
                                label="Chọn Lô hàng"
                                value={selectedBatchId}
                                onChange={(e) => setSelectedBatchId(Number(e.target.value))}
                                sx={{ minWidth: 200 }}
                                size="small"
                            >
                                {batches.map((b) => (
                                    <MenuItem key={b.id} value={b.id}>{b.batchName}</MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                select
                                label="Chọn Tôm/Kho"
                                value={selectedStockId}
                                onChange={(e) => setSelectedStockId(Number(e.target.value))}
                                sx={{ minWidth: 200, flexGrow: 1 }}
                                size="small"
                                disabled={!selectedBatchId}
                            >
                                {availableStock.map((s) => (
                                    <MenuItem key={s.importDetailId} value={s.importDetailId}>
                                        {s.shrimpName} {s.attributeName} (Tồn: {s.remainingQuantity}) - Giá nhập: {s.importPrice.toLocaleString()}
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                label="Số lượng"
                                type="number"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                                sx={{ width: 120 }}
                                size="small"
                            />

                            <TextField
                                label="Giá bán"
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                                sx={{ width: 150 }}
                                size="small"
                            />

                            <TextField
                                label="Hao hụt (%)"
                                type="number"
                                value={deductionRate}
                                onChange={(e) => setDeductionRate(Number(e.target.value))}
                                sx={{ width: 100 }}
                                size="small"
                                inputProps={{ min: 0, max: 100, step: 0.1 }}
                            />

                            <IconButton color="primary" onClick={handleAddItem} sx={{ '&:hover': { bgcolor: 'rgba(194, 107, 91, 0.08)' } }}>
                                <FontAwesomeIcon icon={faPlus} />
                            </IconButton>
                        </Box>

                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: 1 }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Lô hàng</strong></TableCell>
                                        <TableCell><strong>Loại tôm</strong></TableCell>
                                        <TableCell align="right"><strong>Số lượng</strong></TableCell>
                                        <TableCell align="right"><strong>Giá bán</strong></TableCell>
                                        <TableCell align="right"><strong>Thành tiền</strong></TableCell>
                                        <TableCell align="right"><strong>Hao hụt (%)</strong></TableCell>
                                        <TableCell align="right"><strong>Trả lại</strong></TableCell>
                                        <TableCell><strong>Lý do trả</strong></TableCell>
                                        <TableCell align="center"><strong>Xóa</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {details.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                Chưa có mặt hàng nào được thêm
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        details.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell>Lô #{item.batchId}</TableCell>
                                                <TableCell>
                                                    {item.shrimpName} 
                                                    <Typography component="span" variant="caption" color="text.secondary" ml={0.5}>
                                                        ({item.attributeName})
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="right">{item.quantity.toLocaleString()}</TableCell>
                                                <TableCell align="right">{item.price.toLocaleString()}</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                                    {(item.quantity * item.price).toLocaleString()}
                                                </TableCell>
                                                <TableCell align="right">{item.deductionRate}%</TableCell>
                                                {/* Số lượng trả lại — inline editable */}
                                                <TableCell align="right" sx={{ minWidth: 110 }}>
                                                    <TextField
                                                        type="number"
                                                        size="small"
                                                        value={item.returnedQuantity}
                                                        onChange={(e) =>
                                                            handleUpdateItem(index, 'returnedQuantity', Math.max(0, Number(e.target.value)))
                                                        }
                                                        inputProps={{ min: 0, style: { textAlign: 'right' } }}
                                                        sx={{ width: 100 }}
                                                    />
                                                </TableCell>
                                                {/* Lý do trả — disabled khi returnedQuantity = 0 */}
                                                <TableCell sx={{ minWidth: 180 }}>
                                                    <TextField
                                                        size="small"
                                                        placeholder="Lý do trả..."
                                                        value={item.returnReason}
                                                        onChange={(e) =>
                                                            handleUpdateItem(index, 'returnReason', e.target.value)
                                                        }
                                                        disabled={item.returnedQuantity === 0}
                                                        fullWidth
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <IconButton size="small" color="error" onClick={() => handleRemoveItem(index)}>
                                                        <FontAwesomeIcon icon={faTrash} />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>
            </Grid>

            <Snackbar
                open={toast.open}
                autoHideDuration={4000}
                onClose={() => setToast(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert severity={toast.severity} sx={{ width: '100%' }}>
                    {toast.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ExportCreatePage;
