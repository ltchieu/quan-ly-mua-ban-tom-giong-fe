import React, { useEffect, useState, useCallback, useMemo } from 'react';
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
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faArrowLeft, faPlus, faTrash, faDolly, faClock, faFlask, faChevronDown, faChevronRight } from '@fortawesome/free-solid-svg-icons';

import { ExportCreationRequest, ExportDetailCreationRequest } from '../../model/ExportModel';
import { Customer } from '../../model/CustomerModel';
import { Batch, StockItem } from '../../model/BatchModel';
import { createExport } from '../../service/exportService';
import { getCustomers } from '../../service/customerService';
import { getBatches, getStockByBatch } from '../../service/batchService';
import { getInventoriesPaginated, getInventoryDetail } from '../../service/inventoryService';
import { InventoryListDto } from '../../model/InventoryModel';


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

    // FIFO Smart Picking states
    const [fifoList, setFifoList] = useState<InventoryListDto[]>([]);
    const [fifoLoading, setFifoLoading] = useState<boolean>(true);
    const [expandedBatches, setExpandedBatches] = useState<Record<string, boolean>>({});

    const toggleBatch = useCallback((batchName: string) => {
        setExpandedBatches(prev => ({
            ...prev,
            [batchName]: !prev[batchName]
        }));
    }, []);

    const loadFifoRecommendations = useCallback(async () => {
        setFifoLoading(true);
        try {
            const data = await getInventoriesPaginated({ page: 0, size: 100 });
            if (data && data.inventories) {
                // Filter items with positive stock
                const activeItems = data.inventories.filter(inv => inv.stockQuantity > 0);

                // Sort by storedAt ascending (oldest first - FIFO)
                activeItems.sort((a, b) => {
                    const timeA = a.storedAt ? new Date(a.storedAt).getTime() : 0;
                    const timeB = b.storedAt ? new Date(b.storedAt).getTime() : 0;
                    return timeA - timeB;
                });

                setFifoList(activeItems);
            }
        } catch (error) {
            console.error('Failed to load FIFO recommendations', error);
        } finally {
            setFifoLoading(false);
        }
    }, []);

    useEffect(() => {
        loadFifoRecommendations();
    }, [loadFifoRecommendations]);

    const handleSelectFifoItem = useCallback(async (invId: number) => {
        setLoading(true);
        try {
            const detail = await getInventoryDetail(invId);
            if (detail) {
                // Set the batch ID
                setSelectedBatchId(detail.batch.id);
                // Set the stock/import detail ID
                setSelectedStockId(detail.id);
                // Prefill the price with the import price as a suggestion
                setPrice(detail.price?.importPrice || '');
                // Reset quantity and focus input
                setQuantity('');
                setToast({
                    open: true,
                    message: `Đã chọn bốc lô ${detail.batch.batchName} (${detail.shrimpName}). Vui lòng nhập số lượng và giá bán.`,
                    severity: 'success'
                });
                // Focus quantity input
                setTimeout(() => {
                    const qtyInput = document.getElementById('export-quantity-input');
                    if (qtyInput) {
                        (qtyInput as HTMLInputElement).focus();
                    }
                }, 100);
            } else {
                setToast({ open: true, message: 'Không thể tải chi tiết lô hàng này', severity: 'error' });
            }
        } catch (error) {
            console.error('handleSelectFifoItem error:', error);
            setToast({ open: true, message: 'Lỗi khi tải thông tin lô hàng', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, []);



    const getRemainingQuantity = useCallback((invId: number, stockQty: number) => {
        const addedItem = details.find(d => d.importDetailId === invId);
        return Math.max(0, stockQty - (addedItem?.quantity || 0));
    }, [details]);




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

    const batchGroups = useMemo(() => {
        const activeFifoList = fifoList.filter(inv => getRemainingQuantity(inv.id, inv.stockQuantity) > 0);

        interface BatchGroup {
            batchName: string;
            items: InventoryListDto[];
            totalRemaining: number;
            oldestStoredAt?: string;
        }

        const groups: BatchGroup[] = [];
        activeFifoList.forEach(item => {
            let group = groups.find(g => g.batchName === item.batchName);
            const itemRemaining = getRemainingQuantity(item.id, item.stockQuantity);
            if (!group) {
                group = {
                    batchName: item.batchName,
                    items: [],
                    totalRemaining: 0,
                    oldestStoredAt: item.storedAt
                };
                groups.push(group);
            }
            group.items.push(item);
            group.totalRemaining += itemRemaining;

            if (item.storedAt && (!group.oldestStoredAt || new Date(item.storedAt) < new Date(group.oldestStoredAt))) {
                group.oldestStoredAt = item.storedAt;
            }
        });
        return groups;
    }, [fifoList, getRemainingQuantity]);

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
                                id="export-quantity-input"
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

                        {/* Bốc Hàng FIFO */}
                        <Box sx={{ mt: 4 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5 }}>
                                <FontAwesomeIcon icon={faDolly} style={{ color: '#C26B5B' }} />
                                <Typography variant="h6" fontWeight="bold">
                                    Bốc Hàng
                                </Typography>
                            </Box>
                            <Divider sx={{ mb: 2 }} />
                            {fifoLoading ? (
                                <Box display="flex" justifyContent="center" py={3}>
                                    <CircularProgress size={24} />
                                </Box>
                            ) : batchGroups.length === 0 ? (
                                <Typography color="text.secondary" variant="body2" align="center" py={2}>
                                    Không có lô hàng tồn kho khả dụng.
                                </Typography>
                            ) : (
                                <Box sx={{ maxHeight: 380, overflowY: 'auto', pr: 0.5 }}>
                                    <Grid container spacing={2}>
                                        {batchGroups.map((group) => {
                                            const isMultiItem = group.items.length > 1;
                                            const isExpanded = !!expandedBatches[group.batchName];

                                            return (
                                                <Grid key={group.batchName} size={{ xs: 12 }}>
                                                    <Box
                                                        sx={{
                                                            p: 2,
                                                            borderRadius: 2,
                                                            border: '1px solid',
                                                            borderColor: 'divider',
                                                            bgcolor: 'background.default',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            justifyContent: 'space-between',
                                                            transition: 'all 0.2s',
                                                            height: '100%',
                                                            '&:hover': {
                                                                borderColor: 'primary.main',
                                                                boxShadow: '0 4px 12px rgba(194, 107, 91, 0.08)',
                                                            }
                                                        }}
                                                    >
                                                        {/* Batch Header */}
                                                        <Box display="flex" justifyContent="space-between" alignItems="start">
                                                            <Box>
                                                                <Typography variant="subtitle2" fontWeight="bold" sx={{ color: 'text.primary', fontSize: '0.95rem' }}>
                                                                    {group.batchName}
                                                                </Typography>
                                                                {group.oldestStoredAt && (
                                                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                                                        Lưu kho từ: {new Date(group.oldestStoredAt).toLocaleString('vi-VN')}
                                                                    </Typography>
                                                                )}
                                                                {isMultiItem && (
                                                                    <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600, display: 'block', mt: 0.5 }}>
                                                                        Nhập {group.items.length} loại tôm
                                                                    </Typography>
                                                                )}
                                                            </Box>

                                                            {/* Toggle button or direct Selection */}
                                                            {!isMultiItem ? (
                                                                <Button
                                                                    variant="contained"
                                                                    size="small"
                                                                    color="primary"
                                                                    onClick={() => handleSelectFifoItem(group.items[0].id)}
                                                                    sx={{
                                                                        py: 0.5,
                                                                        px: 1.5,
                                                                        minWidth: 'auto',
                                                                        fontSize: '0.75rem',
                                                                        borderRadius: 1.5,
                                                                        textTransform: 'none',
                                                                        fontWeight: 'bold',
                                                                        boxShadow: 'none',
                                                                        '&:hover': {
                                                                            boxShadow: '0 2px 6px rgba(194, 107, 91, 0.3)'
                                                                        }
                                                                    }}
                                                                >
                                                                    Chọn bốc
                                                                </Button>
                                                            ) : (
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => toggleBatch(group.batchName)}
                                                                    sx={{
                                                                        color: 'primary.main',
                                                                        bgcolor: 'action.hover',
                                                                        '&:hover': { bgcolor: 'action.selected' }
                                                                    }}
                                                                >
                                                                    <FontAwesomeIcon icon={isExpanded ? faChevronDown : faChevronRight} />
                                                                </IconButton>
                                                            )}
                                                        </Box>

                                                        {/* Remaining Stock info */}
                                                        <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                                                            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                                                                {isMultiItem ? 'Tổng tồn: ' : 'Tồn: '}
                                                                <span style={{ color: '#C26B5B' }}>{group.totalRemaining.toLocaleString()}</span> con
                                                            </Typography>

                                                            {!isMultiItem && (
                                                                <Typography variant="caption" color="text.secondary">
                                                                    {group.items[0].shrimpName} - {group.items[0].attributeName}
                                                                </Typography>
                                                            )}
                                                        </Box>

                                                        {/* Sub-items (Shrimp types) when expanded */}
                                                        {isMultiItem && isExpanded && (
                                                            <Box sx={{ mt: 2, pt: 2, borderTop: '1px dashed', borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                                {group.items.map((item) => {
                                                                    const itemRemaining = getRemainingQuantity(item.id, item.stockQuantity);
                                                                    return (
                                                                        <Box
                                                                            key={item.id}
                                                                            display="flex"
                                                                            justifyContent="space-between"
                                                                            alignItems="center"
                                                                            sx={{
                                                                                p: 1,
                                                                                borderRadius: 1,
                                                                                bgcolor: 'action.hover',
                                                                                border: '1px solid transparent',
                                                                                '&:hover': {
                                                                                    borderColor: 'divider',
                                                                                    bgcolor: 'action.selected'
                                                                                }
                                                                            }}
                                                                        >
                                                                            <Box>
                                                                                <Typography variant="body2" fontWeight="medium" sx={{ fontSize: '0.8rem' }}>
                                                                                    {item.shrimpName}
                                                                                </Typography>
                                                                                <Typography variant="caption" color="text.secondary">
                                                                                    {item.attributeName} | Tồn: <span style={{ color: '#C26B5B', fontWeight: 600 }}>{itemRemaining.toLocaleString()}</span>
                                                                                </Typography>
                                                                            </Box>
                                                                            <Button
                                                                                variant="outlined"
                                                                                size="small"
                                                                                color="primary"
                                                                                onClick={() => handleSelectFifoItem(item.id)}
                                                                                sx={{
                                                                                    py: 0.25,
                                                                                    px: 1,
                                                                                    minWidth: 'auto',
                                                                                    fontSize: '0.7rem',
                                                                                    borderRadius: 1,
                                                                                    textTransform: 'none',
                                                                                    fontWeight: 'bold',
                                                                                }}
                                                                            >
                                                                                Chọn bốc
                                                                            </Button>
                                                                        </Box>
                                                                    );
                                                                })}
                                                            </Box>
                                                        )}
                                                    </Box>
                                                </Grid>
                                            );
                                        })}
                                    </Grid>
                                </Box>
                            )}
                        </Box>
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
