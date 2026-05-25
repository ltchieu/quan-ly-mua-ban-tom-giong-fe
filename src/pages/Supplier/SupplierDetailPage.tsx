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

import { SupplierCreationRequest, SupplierImportSummary } from '../../model/SupplierModel';
import { getSupplierDetail, updateSupplier } from '../../service/supplierService';

// ── helpers ────────────────────────────────────────────────────────────────
const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

const PAYMENT_STATUS_LABEL: Record<string, string> = {
    PAID: 'Đã thanh toán',
    UNPAID: 'Chưa thanh toán',
    'Đã thanh toán': 'Đã thanh toán',
    'Chưa thanh toán': 'Chưa thanh toán',
};

const paymentStatusColor = (status: string): 'success' | 'error' | 'default' => {
    const normalized = status.toUpperCase();
    if (normalized === 'PAID' || status === 'Đã thanh toán') return 'success';
    if (normalized === 'UNPAID' || status === 'Chưa thanh toán') return 'error';
    return 'default';
};

const SupplierDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // Loading states
    const [loading, setLoading] = useState<boolean>(true);
    const [saving, setSaving] = useState<boolean>(false);

    // Form state
    const [supplierName, setSupplierName] = useState<string>('');
    const [phone, setPhone] = useState<string>('');
    const [address, setAddress] = useState<string>('');

    // Import history
    const [imports, setImports] = useState<SupplierImportSummary[]>([]);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const loadSupplier = useCallback(async () => {
        if (!id) return;

        setLoading(true);
        try {
            const data = await getSupplierDetail(Number(id));
            if (data) {
                setSupplierName(data.supplier.nameSupplier || '');
                setPhone(data.supplier.phoneNumber || '');
                setAddress(data.supplier.address || '');
                setImports(data.importFromSuppliers || []);
            } else {
                setToast({ open: true, message: 'Không tìm thấy nhà cung cấp', severity: 'error' });
                setTimeout(() => navigate('/supplier'), 1500);
            }
        } catch (error) {
            console.error('Failed to load supplier details', error);
            setToast({ open: true, message: 'Lỗi tải thông tin nhà cung cấp', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        loadSupplier();
    }, [loadSupplier]);

    const handleSave = useCallback(async () => {
        if (!supplierName.trim()) {
            setToast({ open: true, message: 'Tên nhà cung cấp không được để trống', severity: 'error' });
            return;
        }

        setSaving(true);
        const payload: SupplierCreationRequest = {
            fullName: supplierName.trim(),
            phoneNumber: phone.trim(),
            address: address.trim(),
        };

        try {
            await updateSupplier(Number(id), payload);
            setToast({ open: true, message: 'Cập nhật thông tin thành công', severity: 'success' });
        } catch (error) {
            console.error('Failed to update supplier', error);
            setToast({ open: true, message: 'Lỗi khi cập nhật thông tin', severity: 'error' });
        } finally {
            setSaving(false);
        }
    }, [supplierName, phone, address, id]);

    // Calculate total import amount
    const totalImportAmount = imports.reduce((sum, imp) => sum + imp.totalAmount, 0);

    if (loading) {
        return <DetailPageSkeleton />;
    }

    return (
        <Box sx={{ p: 3 }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <IconButton onClick={() => navigate('/supplier')}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                </IconButton>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Chi tiết Nhà cung cấp
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {/* ── Left: Supplier Info Form ── */}
                <Grid size={{ xs: 12, md: 5 }}>
                    <Paper className="animate-fade-in-up delay-100" sx={{ p: 4, borderRadius: 2 }}>
                        <Typography variant="h6" fontWeight="bold" mb={3} color="text.secondary">
                            Thông tin liên hệ
                        </Typography>

                        <Grid container spacing={3}>
                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    label="Tên nhà cung cấp"
                                    value={supplierName}
                                    onChange={(e) => setSupplierName(e.target.value)}
                                    required
                                    error={!supplierName.trim() && saving}
                                    helperText={!supplierName.trim() && saving ? 'Tên nhà cung cấp là bắt buộc' : ''}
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
                                onClick={() => navigate('/supplier')}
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

                {/* ── Right: Import History ── */}
                <Grid size={{ xs: 12, md: 7 }}>
                    <Paper className="animate-fade-in-up delay-150" sx={{ p: 4, borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6" fontWeight="bold" color="text.secondary">
                                Lịch sử nhập hàng ({imports.length} đơn)
                            </Typography>
                        </Box>

                        {/* Total import amount summary */}
                        <Box sx={{ mb: 3, p: 2, borderRadius: 2, border: '1px solid #E5E4E2' }}>
                            <Typography variant="subtitle2" color="text.secondary">Tổng giá trị nhập hàng</Typography>
                            <Typography variant="h5" color="warning.dark" fontWeight="bold">
                                {formatCurrency(totalImportAmount)}
                            </Typography>
                        </Box>

                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: 1 }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Mã đơn</strong></TableCell>
                                        <TableCell><strong>Ngày nhập</strong></TableCell>
                                        <TableCell><strong>Trạng thái</strong></TableCell>
                                        <TableCell align="right"><strong>Tổng tiền</strong></TableCell>
                                        <TableCell><strong>Ghi chú</strong></TableCell>
                                        <TableCell align="center"><strong>Chi tiết</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {imports.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                                                Chưa có đơn nhập hàng nào
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        imports.map((imp) => (
                                            <TableRow key={imp.importId} hover>
                                                <TableCell sx={{ fontWeight: 'medium' }}>#{imp.importId}</TableCell>
                                                <TableCell>{formatDate(imp.importDate)}</TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={PAYMENT_STATUS_LABEL[imp.paymentStatus] || imp.paymentStatus}
                                                        size="small"
                                                        variant="outlined"
                                                        color={paymentStatusColor(imp.paymentStatus)}
                                                    />
                                                </TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                                    {formatCurrency(imp.totalAmount)}
                                                </TableCell>
                                                <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {imp.note || '—'}
                                                </TableCell>
                                                <TableCell align="center">
                                                    <IconButton
                                                        color="primary"
                                                        size="small"
                                                        onClick={() => navigate(`/imports/${imp.importId}`)}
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

export default SupplierDetailPage;
