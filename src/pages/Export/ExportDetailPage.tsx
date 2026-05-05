import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faEdit, faPlus, faSave, faTimes, faTrash } from '@fortawesome/free-solid-svg-icons';

import {
    ExportCreationRequest,
    ExportDetailCreationRequest,
    ExportDetailResponse,
    ExportDetailResponseItem,
} from '../../model/ExportModel';
import { Customer } from '../../model/CustomerModel';
import { Batch, StockItem } from '../../model/BatchModel';
import { getExportById, updateExport } from '../../service/exportService';
import { getCustomers } from '../../service/customerService';
import { getBatches, getStockByBatch } from '../../service/batchService';
import InfoRow from '../../component/InfoRow';
import ExportDetailRow from '../../component/ExportDetailRow';

// ─── DTO nội bộ cho form edit ──────────────────────────────────────────────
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
    isNew?: boolean;
}

// ─── helpers ───────────────────────────────────────────────────────────────
const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

// "Chuyển khoản" → "TRANSFER" (để gửi API)
const PAYMENT_METHOD_MAP: Record<string, string> = {
    'Tiền mặt': 'CASH',
    'Chuyển khoản': 'TRANSFER',
    'Công nợ': 'DEBT',
};

// "Chuyển khoản" → chip color (API trả label tiếng Việt)
const paymentColor = (pm: string): 'warning' | 'success' | 'info' => {
    if (pm === 'Công nợ') return 'warning';
    if (pm === 'Tiền mặt') return 'success';
    return 'info';
};

// ─── main component ────────────────────────────────────────────────────────
const ExportDetailPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    // ── view state ──────────────────────────────────────────────────────
    const [exportData, setExportData] = useState<ExportDetailResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // ── edit mode state ─────────────────────────────────────────────────
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    // Master data cho form edit
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [batches, setBatches] = useState<Batch[]>([]);

    // Edit form values
    const [editCustomerId, setEditCustomerId] = useState<string>('');
    const [editPaymentMethod, setEditPaymentMethod] = useState<string>('Chuyển khoản');
    const [editDetails, setEditDetails] = useState<ExportDetailFormItem[]>([]);

    // Item entry state (chỉ dùng trong edit mode)
    const [selectedBatchId, setSelectedBatchId] = useState<number | ''>('');
    const [availableStock, setAvailableStock] = useState<StockItem[]>([]);
    const [selectedStockId, setSelectedStockId] = useState<number | ''>('');
    const [entryQty, setEntryQty] = useState<number | ''>('');
    const [entryPrice, setEntryPrice] = useState<number | ''>('');
    const [entryDeductionRate, setEntryDeductionRate] = useState<number>(0);

    // Toast
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false, message: '', severity: 'success',
    });

    // ── fetch view data ─────────────────────────────────────────────────
    const loadData = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getExportById(Number(id));
            setExportData(data);
        } catch (err) {
            console.error('Failed to load export detail', err);
            setError('Không thể tải dữ liệu, vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => { loadData(); }, [loadData]);

    // Tải tồn kho khi chọn lô (chỉ khi đang edit)
    useEffect(() => {
        if (!isEditing || !selectedBatchId) { setAvailableStock([]); return; }
        getStockByBatch(Number(selectedBatchId)).then(setAvailableStock).catch(console.error);
    }, [isEditing, selectedBatchId]);

    // ── enter edit mode ─────────────────────────────────────────────────
    const handleEnterEdit = useCallback(async () => {
        if (!exportData) return;
        try {
            // Tải customers & batches song song — async-parallel
            const [custData, batchData] = await Promise.all([getCustomers(), getBatches()]);
            setCustomers(custData);
            setBatches(batchData);

            const { exportInfo, exportDetails } = exportData;

            // Pre-fill customerId: thử match theo customerId (nếu có) hoặc theo tên
            const matchedId = exportInfo.customerId
                ? String(exportInfo.customerId)
                : String(custData.find(c => c.fullName === exportInfo.customerName)?.customerId ?? '');
            setEditCustomerId(matchedId);

            // Pre-fill payment method (API trả tiếng Việt, select cũng dùng tiếng Việt)
            setEditPaymentMethod(exportInfo.paymentMethod);

            // Pre-fill details từ exportDetails
            setEditDetails(exportDetails.map(d => ({
                exportDetailId: d.exportDetailId,
                importDetailId: d.importDetailId,
                batchId: d.importDetail.batchId,
                quantity: d.actualQuantity,
                price: d.unitPrice,
                returnedQuantity: d.returnedQuantity,
                deductionRate: d.deductionRate,
                shrimpName: d.importDetail.shrimpName,
                attributeName: d.importDetail.attributeName,
                returnReason: d.returnReason ?? '',
                isNew: false,
            })));

            setIsEditing(true);
        } catch (err) {
            console.error('Failed to load master data for edit', err);
            setToast({ open: true, message: 'Không thể tải dữ liệu cho form chỉnh sửa', severity: 'error' });
        }
    }, [exportData]);

    const handleCancelEdit = useCallback(() => {
        setIsEditing(false);
        setSelectedBatchId('');
        setSelectedStockId('');
        setEntryQty('');
        setEntryPrice('');
        setAvailableStock([]);
    }, []);

    // ── edit form handlers ──────────────────────────────────────────────
    const calculateEditTotal = useCallback(() =>
        editDetails.reduce((sum, d) => sum + d.quantity * d.price, 0),
        [editDetails]);

    const handleAddEditItem = useCallback(() => {
        if (!selectedStockId || !entryQty || !entryPrice) {
            setToast({ open: true, message: 'Vui lòng điền đầy đủ thông tin chi tiết', severity: 'error' });
            return;
        }
        const stock = availableStock.find(s => s.importDetailId === Number(selectedStockId));
        if (!stock) return;
        if (Number(entryQty) > stock.remainingQuantity) {
            setToast({ open: true, message: `Số lượng vượt quá tồn kho (${stock.remainingQuantity})`, severity: 'error' });
            return;
        }
        setEditDetails(prev => [...prev, {
            importDetailId: Number(selectedStockId),
            batchId: Number(selectedBatchId),
            quantity: Number(entryQty),
            price: Number(entryPrice),
            returnedQuantity: 0,
            deductionRate: entryDeductionRate,
            shrimpName: stock.shrimpName,
            attributeName: stock.attributeName,
            returnReason: '',
            isNew: true,
        }]);
        setSelectedStockId('');
        setEntryQty('');
        setEntryPrice('');
        setEntryDeductionRate(0);
    }, [selectedStockId, entryQty, entryPrice, entryDeductionRate, availableStock, selectedBatchId]);

    const handleRemoveEditItem = useCallback((index: number) => {
        setEditDetails(prev => prev.filter((_, i) => i !== index));
    }, []);

    const handleUpdateEditItem = useCallback(
        (index: number, field: 'returnedQuantity' | 'returnReason' | 'deductionRate', value: number | string) => {
            if (field === 'returnedQuantity' && Number(value) > editDetails[index].quantity) {
                setToast({ open: true, message: 'Số lượng trả lại không được lớn hơn số lượng xuất', severity: 'error' });
                setEditDetails(prev => prev.map((item, i) => i === index ? { ...item, [field]: 0 } : item));
                return;
            }

            setEditDetails(prev =>
                prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
            );
        },
        [editDetails, setToast]
    );

    const handleSaveEdit = useCallback(async () => {
        if (!editCustomerId || editDetails.length === 0) {
            setToast({ open: true, message: 'Vui lòng chọn khách hàng và thêm ít nhất một mặt hàng', severity: 'error' });
            return;
        }
        setSaving(true);
        const request: ExportCreationRequest = {
            customerId: Number(editCustomerId),
            paymentMethod: PAYMENT_METHOD_MAP[editPaymentMethod] ?? editPaymentMethod,
            totalPayment: calculateEditTotal(),
            exportDetails: editDetails.map((d): ExportDetailCreationRequest => ({
                exportDetailId: d.exportDetailId,
                importDetailId: d.importDetailId,
                batchId: d.batchId,
                actualQuantity: d.quantity,
                returnedQuantity: d.returnedQuantity,
                unitPrice: d.price,
                deductionRate: d.deductionRate,
                subTotal: d.quantity * d.price,
                returnReason: d.returnReason,
            })),
        };

        console.log("Saving Export with Request Payload:", request);
        console.log("Export ID:", id);

        try {
            await updateExport(Number(id), request);
            setToast({ open: true, message: 'Cập nhật đơn xuất thành công', severity: 'success' });
            await loadData();      // Reload view data
            handleCancelEdit();    // Exit edit mode
        } catch (err) {
            console.error('updateExport failed', err);
            setToast({ open: true, message: 'Cập nhật thất bại', severity: 'error' });
        } finally {
            setSaving(false);
        }
    }, [editCustomerId, editPaymentMethod, editDetails, calculateEditTotal, id, loadData, handleCancelEdit]);

    // ── render: loading ─────────────────────────────────────────────────
    if (loading) {
        return (
            <Box sx={{ p: 3 }}>
                <Skeleton variant="rectangular" height={48} sx={{ mb: 3, borderRadius: 1 }} />
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />
                    </Grid>
                </Grid>
            </Box>
        );
    }

    // ── render: error ───────────────────────────────────────────────────
    if (error || !exportData) {
        return (
            <Box sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <IconButton onClick={() => navigate('/exports')}>
                        <FontAwesomeIcon icon={faArrowLeft} />
                    </IconButton>
                    <Typography variant="h5" color="error">{error ?? 'Không tìm thấy dữ liệu'}</Typography>
                </Box>
            </Box>
        );
    }

    const { exportInfo, exportDetails } = exportData;

    // EDIT MODE
    if (isEditing) {
        return (
            <Box sx={{ p: 3 }}>
                {/* Header edit */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <IconButton onClick={handleCancelEdit}>
                            <FontAwesomeIcon icon={faArrowLeft} />
                        </IconButton>
                        <Typography variant="h4" component="h1" fontWeight="bold" color="warning.main">
                            Chỉnh sửa Xuất hàng #{exportInfo.exportId}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            variant="outlined"
                            color="inherit"
                            startIcon={<FontAwesomeIcon icon={faTimes} />}
                            onClick={handleCancelEdit}
                            sx={{ textTransform: 'none' }}
                        >
                            Hủy
                        </Button>
                        <Button
                            variant="contained"
                            color="warning"
                            startIcon={<FontAwesomeIcon icon={faSave} />}
                            onClick={handleSaveEdit}
                            disabled={saving}
                            sx={{ textTransform: 'none', fontWeight: 'bold' }}
                        >
                            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </Button>
                    </Box>
                </Box>

                <Grid container spacing={3}>
                    {/* Left: thông tin chung */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Paper sx={{ p: 3, borderRadius: 2 }}>
                            <Typography variant="h6" fontWeight="bold" mb={2} color="text.secondary">
                                Thông tin chung
                            </Typography>

                            <TextField
                                select fullWidth label="Khách hàng"
                                value={editCustomerId}
                                onChange={(e) => setEditCustomerId(e.target.value)}
                                margin="normal"
                            >
                                {customers.map((c) => (
                                    <MenuItem key={c.customerId} value={String(c.customerId)}>
                                        {c.fullName} - {c.phoneNumber}
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                select fullWidth label="Hình thức thanh toán"
                                value={editPaymentMethod}
                                onChange={(e) => setEditPaymentMethod(e.target.value)}
                                margin="normal"
                            >
                                <MenuItem value="Tiền mặt">Tiền mặt</MenuItem>
                                <MenuItem value="Chuyển khoản">Chuyển khoản</MenuItem>
                                <MenuItem value="Công nợ">Công nợ</MenuItem>
                            </TextField>

                            <Box mt={3} p={2} bgcolor="#fff3e0" borderRadius={2}>
                                <Typography variant="subtitle2" color="text.secondary">Tổng tiền dự kiến</Typography>
                                <Typography variant="h5" color="warning.main" fontWeight="bold">
                                    {formatCurrency(calculateEditTotal())}
                                </Typography>
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Right: chi tiết */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Paper sx={{ p: 3, borderRadius: 2 }}>
                            <Typography variant="h6" fontWeight="bold" mb={2} color="text.secondary">
                                Chi tiết đơn hàng
                            </Typography>

                            {/* Item entry */}
                            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
                                <TextField
                                    select label="Chọn Lô hàng"
                                    value={selectedBatchId}
                                    onChange={(e) => setSelectedBatchId(Number(e.target.value))}
                                    sx={{ minWidth: 200 }} size="small"
                                >
                                    {batches.map((b) => (
                                        <MenuItem key={b.id} value={b.id}>{b.batchName}</MenuItem>
                                    ))}
                                </TextField>

                                <TextField
                                    select label="Chọn Tôm/Kho"
                                    value={selectedStockId}
                                    onChange={(e) => setSelectedStockId(Number(e.target.value))}
                                    sx={{ minWidth: 200, flexGrow: 1 }} size="small"
                                    disabled={!selectedBatchId}
                                >
                                    {availableStock.map((s) => (
                                        <MenuItem key={s.importDetailId} value={s.importDetailId}>
                                            {s.shrimpName} {s.attributeName} (Tồn: {s.remainingQuantity})
                                        </MenuItem>
                                    ))}
                                </TextField>

                                <TextField
                                    label="Số lượng" type="number"
                                    value={entryQty}
                                    onChange={(e) => setEntryQty(e.target.value === '' ? '' : Number(e.target.value))}
                                    sx={{ width: 120 }} size="small"
                                />

                                <TextField
                                    label="Giá bán" type="number"
                                    value={entryPrice}
                                    onChange={(e) => setEntryPrice(e.target.value === '' ? '' : Number(e.target.value))}
                                    sx={{ width: 150 }} size="small"
                                />

                                <TextField
                                    label="Hao hụt (%)" type="number"
                                    value={entryDeductionRate}
                                    onChange={(e) => setEntryDeductionRate(Number(e.target.value))}
                                    sx={{ width: 100 }} size="small"
                                    inputProps={{ min: 0, max: 100, step: 0.1 }}
                                />

                                <IconButton color="warning" onClick={handleAddEditItem}
                                    sx={{ bgcolor: '#fff3e0', '&:hover': { bgcolor: '#ffe0b2' } }}>
                                    <FontAwesomeIcon icon={faPlus} />
                                </IconButton>
                            </Box>

                            <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: 1 }}>
                                <Table size="small">
                                    <TableHead sx={{ bgcolor: '#f5f5f5' }}>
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
                                        {editDetails.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                    Chưa có mặt hàng nào
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            editDetails.map((item, index) => (
                                                <TableRow key={index} sx={{ '&:hover': { bgcolor: '#fafafa' } }}>
                                                    <TableCell>Lô #{item.batchId}</TableCell>
                                                    <TableCell>
                                                        {item.shrimpName}
                                                        <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                                                            ({item.attributeName})
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="right">{item.quantity.toLocaleString()}</TableCell>
                                                    <TableCell align="right">{item.price.toLocaleString()}</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                                                        {formatCurrency(item.quantity * item.price)}
                                                    </TableCell>
                                                    {/* Tỷ lệ hao hụt (%) */}
                                                    <TableCell align="right" sx={{ minWidth: 100 }}>
                                                        <TextField
                                                            type="number"
                                                            size="small"
                                                            value={item.deductionRate}
                                                            onChange={(e) =>
                                                                handleUpdateEditItem(index, 'deductionRate', Number(e.target.value))
                                                            }
                                                            inputProps={{ min: 0, max: 100, step: 0.1, style: { textAlign: 'right' } }}
                                                            sx={{ width: 80 }}
                                                        />
                                                    </TableCell>
                                                    {/* Số lượng trả lại — inline editable */}
                                                    <TableCell align="right" sx={{ minWidth: 110 }}>
                                                        <TextField
                                                            type="number"
                                                            size="small"
                                                            value={item.returnedQuantity}
                                                            onChange={(e) =>
                                                                handleUpdateEditItem(index, 'returnedQuantity', Math.max(0, Number(e.target.value)))
                                                            }
                                                            inputProps={{ min: 0, style: { textAlign: 'right' } }}
                                                            sx={{ width: 100 }}
                                                        />
                                                    </TableCell>
                                                    {/* Lý do trả — inline editable, disabled nếu returnedQuantity = 0 */}
                                                    <TableCell sx={{ minWidth: 180 }}>
                                                        <TextField
                                                            size="small"
                                                            placeholder="Lý do trả..."
                                                            value={item.returnReason}
                                                            onChange={(e) =>
                                                                handleUpdateEditItem(index, 'returnReason', e.target.value)
                                                            }
                                                            disabled={item.returnedQuantity === 0}
                                                            fullWidth
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <IconButton size="small" color="error" onClick={() => handleRemoveEditItem(index)}>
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

                <Snackbar open={toast.open} autoHideDuration={4000}
                    onClose={() => setToast(prev => ({ ...prev, open: false }))}
                    anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                    <Alert severity={toast.severity} sx={{ width: '100%' }}>{toast.message}</Alert>
                </Snackbar>
            </Box>
        );
    }

    // ╔══════════════════════════════════════════════════════════════════╗
    // ║  VIEW MODE                                                       ║
    // ╚══════════════════════════════════════════════════════════════════╝
    return (
        <Box sx={{ p: 3 }}>
            {/* Header view */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <IconButton onClick={() => navigate('/exports')}>
                        <FontAwesomeIcon icon={faArrowLeft} />
                    </IconButton>
                    <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                        Chi tiết Xuất hàng #{exportInfo.exportId}
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    color="warning"
                    startIcon={<FontAwesomeIcon icon={faEdit} />}
                    onClick={handleEnterEdit}
                    sx={{ textTransform: 'none', fontWeight: 'bold' }}
                >
                    Chỉnh sửa
                </Button>
            </Box>

            <Grid container spacing={3}>
                {/* Left: thông tin chung */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper sx={{ p: 3, borderRadius: 2 }}>
                        <Typography variant="h6" fontWeight="bold" mb={2} color="text.secondary">
                            Thông tin chung
                        </Typography>

                        <InfoRow label="Mã đơn" value={`#${exportInfo.exportId}`} />
                        <Divider />
                        <InfoRow label="Khách hàng" value={exportInfo.customerName} />
                        <Divider />
                        <InfoRow label="Ngày xuất" value={formatDate(exportInfo.exportDate)} />
                        <Divider />
                        <InfoRow
                            label="Hình thức thanh toán"
                            value={
                                <Chip
                                    label={exportInfo.paymentMethod}
                                    size="small"
                                    variant="outlined"
                                    color={paymentColor(exportInfo.paymentMethod)}
                                />
                            }
                        />
                        <Divider />

                        <Box mt={3} p={2} bgcolor="#e3f2fd" borderRadius={2}>
                            <Typography variant="subtitle2" color="text.secondary">Tổng thanh toán</Typography>
                            <Typography variant="h5" color="primary" fontWeight="bold">
                                {formatCurrency(exportInfo.totalAmount)}
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>

                {/* Right: chi tiết mặt hàng */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper sx={{ p: 3, borderRadius: 2 }}>
                        <Typography variant="h6" fontWeight="bold" mb={2} color="text.secondary">
                            Chi tiết mặt hàng ({exportDetails.length} dòng)
                        </Typography>

                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: 1 }}>
                            <Table size="small">
                                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                                    <TableRow>
                                        <TableCell><strong>Lô hàng</strong></TableCell>
                                        <TableCell><strong>Loại tôm</strong></TableCell>
                                        <TableCell align="right"><strong>Đơn giá</strong></TableCell>
                                        <TableCell align="right"><strong>Số lượng xuất</strong></TableCell>
                                        <TableCell align="right"><strong>Hao hụt</strong></TableCell>
                                        <TableCell align="right"><strong>Trả lại</strong></TableCell>
                                        <TableCell align="right"><strong>Thành tiền</strong></TableCell>
                                        <TableCell><strong>Lý do trả</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {exportDetails.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                Không có chi tiết mặt hàng
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        exportDetails.map((item: ExportDetailResponseItem, index: number) => (
                                            <ExportDetailRow key={index} item={item} formatCurrency={formatCurrency} />
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>
            </Grid>

            <Snackbar open={toast.open} autoHideDuration={4000}
                onClose={() => setToast(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <Alert severity={toast.severity} sx={{ width: '100%' }}>{toast.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default ExportDetailPage;
