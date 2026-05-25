import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import { DetailPageSkeleton } from '../../component/Skeleton/SkeletonLoaders';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faSave, faEye } from '@fortawesome/free-solid-svg-icons';

import { CustomerCreationRequest, CustomerExportSummary } from '../../model/CustomerModel';
import { getCustomerDetail, updateCustomer } from '../../service/customerService';

// ── helpers ────────────────────────────────────────────────────────────────
const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

const PAYMENT_METHOD_LABEL: Record<string, string> = {
    CASH: 'Tiền mặt',
    TRANSFER: 'Chuyển khoản',
    DEBT: 'Công nợ',
};

const paymentColor = (pm: string): 'warning' | 'success' | 'info' => {
    if (pm === 'DEBT') return 'warning';
    if (pm === 'CASH') return 'success';
    return 'info';
};

const CustomerDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // State
    const [loading, setLoading] = useState<boolean>(true);
    const [saving, setSaving] = useState<boolean>(false);

    // Form state
    const [customerName, setCustomerName] = useState<string>('');
    const [phone, setPhone] = useState<string>('');
    const [address, setAddress] = useState<string>('');

    // Exports history
    const [exports, setExports] = useState<CustomerExportSummary[]>([]);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const loadCustomer = useCallback(async () => {
        if (!id) return;

        setLoading(true);
        try {
            const data = await getCustomerDetail(Number(id));
            if (data) {
                setCustomerName(data.fullName || '');
                setPhone(data.phoneNumber || '');
                setAddress(data.address || '');
                setExports(data.exports || []);
            } else {
                setToast({ open: true, message: 'Không tìm thấy khách hàng', severity: 'error' });
                setTimeout(() => navigate('/customer'), 1500);
            }
        } catch (error) {
            console.error('Failed to load customer details', error);
            setToast({ open: true, message: 'Lỗi tải thông tin khách hàng', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        loadCustomer();
    }, [loadCustomer]);

    const handleSave = useCallback(async () => {
        if (!customerName.trim()) {
            setToast({ open: true, message: 'Tên khách hàng không được để trống', severity: 'error' });
            return;
        }

        setSaving(true);
        const payload: CustomerCreationRequest = {
            fullName: customerName.trim(),
            phoneNumber: phone.trim(),
            address: address.trim(),
        };

        try {
            await updateCustomer(Number(id), payload);
            setToast({ open: true, message: 'Cập nhật thông tin thành công', severity: 'success' });
        } catch (error) {
            console.error('Failed to update customer', error);
            setToast({ open: true, message: 'Lỗi khi cập nhật thông tin', severity: 'error' });
        } finally {
            setSaving(false);
        }
    }, [customerName, phone, address, id]);

    // Calculate total revenue from exports
    const totalRevenue = exports.reduce((sum, exp) => sum + exp.totalPayment, 0);

    if (loading) {
        return <DetailPageSkeleton />;
    }

    return (
        <Box sx={{ p: 3 }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <IconButton onClick={() => navigate('/customer')}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                </IconButton>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Chi tiết Khách hàng
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {/* ── Left: Customer Info Form ── */}
                <Grid size={{ xs: 12, md: 5 }}>
                    <Paper className="animate-fade-in-up delay-100" sx={{ p: 4, borderRadius: 2 }}>
                        <Typography variant="h6" fontWeight="bold" mb={3} color="text.secondary">
                            Thông tin liên hệ
                        </Typography>

                        <Grid container spacing={3}>
                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    label="Tên khách hàng"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    required
                                    error={!customerName.trim() && saving}
                                    helperText={!customerName.trim() && saving ? 'Tên khách hàng là bắt buộc' : ''}
                                />
                            </Grid>

                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    label="Số điện thoại"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                />
                            </Grid>

                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    label="Địa chỉ"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    multiline
                                    rows={3}
                                />
                            </Grid>
                        </Grid>

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, gap: 2 }}>
                            <Button
                                variant="outlined"
                                color="secondary"
                                onClick={() => navigate('/customer')}
                                disabled={saving}
                            >
                                Hủy
                            </Button>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <FontAwesomeIcon icon={faSave} />}
                                onClick={handleSave}
                                disabled={saving}
                                sx={{ fontWeight: 'bold', minWidth: 120 }}
                            >
                                {saving ? 'Đang lưu...' : 'Cập nhật'}
                            </Button>
                        </Box>
                    </Paper>
                </Grid>

                {/* ── Right: Export History ── */}
                <Grid size={{ xs: 12, md: 7 }}>
                    <Paper className="animate-fade-in-up delay-150" sx={{ p: 4, borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6" fontWeight="bold" color="text.secondary">
                                Lịch sử xuất hàng ({exports.length} đơn)
                            </Typography>
                        </Box>

                        {/* Revenue summary */}
                        <Box sx={{ mb: 3, p: 2, border: '1px solid #E5E4E2', borderRadius: 2 }}>
                            <Typography variant="subtitle2" color="text.secondary">Tổng doanh thu</Typography>
                            <Typography variant="h5" color="primary" fontWeight="bold">
                                {formatCurrency(totalRevenue)}
                            </Typography>
                        </Box>

                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: 1 }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Mã đơn</strong></TableCell>
                                        <TableCell><strong>Ngày xuất</strong></TableCell>
                                        <TableCell><strong>Thanh toán</strong></TableCell>
                                        <TableCell align="right"><strong>Tổng tiền</strong></TableCell>
                                        <TableCell align="center"><strong>Chi tiết</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {exports.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                                                Chưa có đơn xuất hàng nào
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        exports.map((exp) => (
                                            <TableRow key={exp.exportId} hover>
                                                <TableCell sx={{ fontWeight: 'medium' }}>#{exp.exportId}</TableCell>
                                                <TableCell>{formatDate(exp.exportDate)}</TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={PAYMENT_METHOD_LABEL[exp.paymentMethod] || exp.paymentMethod}
                                                        size="small"
                                                        variant="outlined"
                                                        color={paymentColor(exp.paymentMethod)}
                                                    />
                                                </TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                                    {formatCurrency(exp.totalPayment)}
                                                </TableCell>
                                                <TableCell align="center">
                                                    <IconButton
                                                        color="primary"
                                                        size="small"
                                                        onClick={() => navigate(`/exports/${exp.exportId}`)}
                                                        sx={{ '&:hover': { bgcolor: 'rgba(194, 107, 91, 0.08)' } }}
                                                    >
                                                        <FontAwesomeIcon icon={faEye} />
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

export default CustomerDetailPage;
