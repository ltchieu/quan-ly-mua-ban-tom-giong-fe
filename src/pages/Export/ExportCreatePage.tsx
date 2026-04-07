import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faArrowLeft, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';

import { ExportRequest, ExportDetailRequest } from '../../model/ExportModel';
import { Customer } from '../../model/CustomerModel';
import { Batch, StockItem } from '../../model/BatchModel';
import { createExport } from '../../service/exportService';
import { getCustomers } from '../../service/customerService';
import { getBatches, getStockByBatch } from '../../service/batchService';

const ExportCreatePage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Master Data
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [batches, setBatches] = useState<Batch[]>([]);

    // Form State
    const [customerId, setCustomerId] = useState<number | ''>('');
    const [exportDate, setExportDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [paymentMethod, setPaymentMethod] = useState<string>('Tiền mặt');
    const [details, setDetails] = useState<ExportDetailRequest[]>([]);

    // Item Entry State
    const [selectedBatchId, setSelectedBatchId] = useState<number | ''>('');
    const [availableStock, setAvailableStock] = useState<StockItem[]>([]);
    const [selectedStockId, setSelectedStockId] = useState<number | ''>(''); // importDetailId
    const [quantity, setQuantity] = useState<number | ''>('');
    const [price, setPrice] = useState<number | ''>('');

    // Toast
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const loadMasterData = useCallback(async () => {
        try {
            const [custData, batchData] = await Promise.all([getCustomers(), getBatches()]);
            setCustomers(custData);
            setBatches(batchData);
        } catch (error) {
            console.error("Failed to load master data", error);
        }
    }, []);

    useEffect(() => {
        loadMasterData();
    }, [loadMasterData]);

    // Load available stock when batch changes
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

        const newItem: ExportDetailRequest = {
            importDetailId: Number(selectedStockId),
            quantity: Number(quantity),
            price: Number(price),
        };

        setDetails(prev => [...prev, newItem]);

        // Reset entry fields
        setSelectedStockId('');
        setQuantity('');
        setPrice('');
    }, [selectedStockId, quantity, price, availableStock]);

    const handleRemoveItem = useCallback((index: number) => {
        setDetails(prev => prev.filter((_, i) => i !== index));
    }, []);

    const handleSubmit = useCallback(async () => {
        if (!customerId || details.length === 0) {
            setToast({ open: true, message: 'Vui lòng chọn khách hàng và thêm ít nhất một mặt hàng', severity: 'error' });
            return;
        }

        setLoading(true);
        const request: ExportRequest = {
            customerId: Number(customerId),
            exportDate: new Date(exportDate).toISOString(),
            paymentMethod,
            details
        };

        try {
            await createExport(request);
            setToast({ open: true, message: 'Tạo đơn xuất hàng thành công', severity: 'success' });
            setTimeout(() => navigate('/exports'), 1500);
        } catch (error) {
            console.error("Create export failed", error);
            setToast({ open: true, message: 'Tạo đơn thất bại', severity: 'error' });
            setLoading(false);
        }
    }, [customerId, exportDate, paymentMethod, details, navigate]);

    const calculateTotal = useCallback(() => {
        return details.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    }, [details]);

    // Find display name helper
    const getStockDisplayName = (importDetailId: number) => {
        // This is tricky because availableStock only has current batch items. 
        // For display in table, we might need a lookup map or store display info in details.
        // For simplicity, we can try to find in current availableStock, or we might need to store extra info in details state.
        // Let's modify handleAddItem to store a temp display object? 
        // Or better, just use the importDetailId to render? 
        // For now, I will skip complex display in the table, or assume the user remembers what they added.
        // Best practice: Store display name in the detail state for UI purposes.
        return `Stock #${importDetailId}`;
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <IconButton onClick={() => navigate('/exports')}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                </IconButton>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Tạo Xuất hàng mới
                </Typography>
            </Box>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper sx={{ p: 3, borderRadius: 2 }}>
                        <Typography variant="h6" fontWeight="bold" mb={2} color="text.secondary">
                            Thông tin chung
                        </Typography>

                        <TextField
                            select
                            fullWidth
                            label="Khách hàng"
                            value={customerId}
                            onChange={(e) => setCustomerId(Number(e.target.value))}
                            margin="normal"
                        >
                            {customers.map((cust) => (
                                <MenuItem key={cust.id} value={cust.id}>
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

                        <Box mt={3} p={2} bgcolor="#e3f2fd" borderRadius={2}>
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

                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper sx={{ p: 3, borderRadius: 2 }}>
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
                                    <MenuItem key={b.id} value={b.id}>{b.name}</MenuItem>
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
                                        {s.shrimpName} (Tồn: {s.remainingQuantity}) - Giá nhập: {s.importPrice}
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

                            <IconButton color="primary" onClick={handleAddItem} sx={{ bgcolor: '#e3f2fd', '&:hover': { bgcolor: '#bbdefb' } }}>
                                <FontAwesomeIcon icon={faPlus} />
                            </IconButton>
                        </Box>

                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: 1 }}>
                            <Table size="small">
                                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                                    <TableRow>
                                        <TableCell>Stock ID</TableCell>
                                        <TableCell align="right">Số lượng</TableCell>
                                        <TableCell align="right">Giá bán</TableCell>
                                        <TableCell align="right">Thành tiền</TableCell>
                                        <TableCell align="center">Xóa</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {details.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                Chưa có mặt hàng nào được thêm
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        details.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell>#{item.importDetailId}</TableCell>
                                                <TableCell align="right">{item.quantity}</TableCell>
                                                <TableCell align="right">{item.price.toLocaleString()}</TableCell>
                                                <TableCell align="right">{(item.quantity * item.price).toLocaleString()}</TableCell>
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
