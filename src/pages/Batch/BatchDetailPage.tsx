import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { DetailPageSkeleton } from '../../component/Skeleton/SkeletonLoaders';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faChartBar, faListAlt, faFileInvoiceDollar } from '@fortawesome/free-solid-svg-icons';

import { BatchDetailResponse } from '../../model/BatchModel';
import { getBatchDetail } from '../../service/batchService';

const getStatusColor = (status: string) => {
    switch (status) {
        case 'IN_PROGRESS': return 'primary';
        case 'COMPLETED': return 'success';
        case 'CANCELLED': return 'error';
        default: return 'default';
    }
};

const getStatusLabel = (status: string) => {
    switch (status) {
        case 'IN_PROGRESS': return 'Đang tiến hành';
        case 'COMPLETED': return 'Đã hoàn thành';
        case 'CANCELLED': return 'Đã hủy';
        default: return status;
    }
};

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

const formatNumber = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num);
};

const BatchDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [batch, setBatch] = useState<BatchDetailResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    useEffect(() => {
        const fetchDetail = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const data = await getBatchDetail(Number(id));
                if (data) {
                    setBatch(data);
                } else {
                    setToast({ open: true, message: 'Không tìm thấy thông tin lô hàng', severity: 'error' });
                }
            } catch (error) {
                console.error("fetchDetail error:", error);
                setToast({ open: true, message: 'Lỗi tải chi tiết lô hàng', severity: 'error' });
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    if (loading) {
        return <DetailPageSkeleton />;
    }

    if (!batch) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography>Không có dữ liệu.</Typography>
                <Button sx={{ mt: 2 }} onClick={() => navigate('/batch')} startIcon={<FontAwesomeIcon icon={faArrowLeft} />}>Quay lại</Button>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Button 
                        variant="outlined" 
                        color="secondary" 
                        startIcon={<FontAwesomeIcon icon={faArrowLeft} />} 
                        onClick={() => navigate('/batch')}
                    >
                        Trở về
                    </Button>
                    <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                        Chi tiết Lô Hàng #{batch.id}
                    </Typography>
                </Box>
                <Chip label={getStatusLabel(batch.status)} color={getStatusColor(batch.status) as any} sx={{ fontWeight: 'bold', px: 1 }} />
            </Box>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Card className="animate-fade-in-up delay-100" sx={{ height: '100%', borderRadius: 2 }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <FontAwesomeIcon icon={faListAlt} color="#1976d2" size="lg" />
                                <Typography variant="h6" fontWeight="bold">Thông tin chung</Typography>
                            </Box>
                            <Divider sx={{ mb: 2 }} />
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography color="text.secondary">Tên Lô Hàng:</Typography>
                                    <Typography fontWeight="medium">{batch.batchName}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography color="text.secondary">Ngày tạo:</Typography>
                                    <Typography fontWeight="medium">
                                        {batch.createdAt ? new Date(batch.createdAt).toLocaleString('vi-VN') : 'N/A'}
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 8 }}>
                    <Card className="animate-fade-in-up delay-150" sx={{ height: '100%', borderRadius: 2 }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <FontAwesomeIcon icon={faChartBar} color="#9c27b0" size="lg" />
                                <Typography variant="h6" fontWeight="bold">Thống kê xuất hàng</Typography>
                            </Box>
                            <Divider sx={{ mb: 2 }} />
                            <Grid container spacing={2}>
                                <Grid size={4}>
                                    <Box sx={{ border: '1px solid #E5E4E2', p: 2, borderRadius: 2, textAlign: 'center' }}>
                                        <Typography color="text.secondary" variant="body2">Số lần xuất</Typography>
                                        <Typography variant="h5" fontWeight="bold" color="secondary">
                                            {formatNumber(batch.exportStatistics?.totalExportCount || 0)}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid size={4}>
                                    <Box sx={{ border: '1px solid #E5E4E2', p: 2, borderRadius: 2, textAlign: 'center' }}>
                                        <Typography color="text.secondary" variant="body2">Tổng SL xuất</Typography>
                                        <Typography variant="h5" fontWeight="bold" color="primary">
                                            {formatNumber(batch.exportStatistics?.totalExportQuantity || 0)}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid size={4}>
                                    <Box sx={{ border: '1px solid #E5E4E2', p: 2, borderRadius: 2, textAlign: 'center' }}>
                                        <Typography color="text.secondary" variant="body2">Tổng doanh thu</Typography>
                                        <Typography variant="h6" fontWeight="bold" color="success.main">
                                            {formatCurrency(batch.exportStatistics?.totalExportRevenue || 0)}
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                            {batch.exportStatistics?.customerList && batch.exportStatistics.customerList.length > 0 && (
                                <Box sx={{ mt: 2 }}>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Khách hàng đã mua:</Typography>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                        {batch.exportStatistics.customerList.map((c, i) => (
                                            <Chip key={i} label={c} size="small" variant="outlined" />
                                        ))}
                                    </Box>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={12}>
                    <Paper className="animate-fade-in-up delay-200" sx={{ p: 3, borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <FontAwesomeIcon icon={faListAlt} color="#00acc1" size="lg" />
                            <Typography variant="h6" fontWeight="bold">Danh sách Tôm Giống</Typography>
                        </Box>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Tên Tôm</strong></TableCell>
                                        <TableCell><strong>Đặc tính</strong></TableCell>
                                        <TableCell align="right"><strong>SL Nhập</strong></TableCell>
                                        <TableCell align="right"><strong>Giá Nhập</strong></TableCell>
                                        <TableCell align="right"><strong>Tổng tiền</strong></TableCell>
                                        <TableCell align="right"><strong>SL Xuất</strong></TableCell>
                                        <TableCell align="right"><strong>SL Tồn</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {batch.shrimpList && batch.shrimpList.length > 0 ? (
                                        batch.shrimpList.map((shrimp, idx) => (
                                            <TableRow key={idx} hover>
                                                <TableCell>{shrimp.shrimpName}</TableCell>
                                                <TableCell>{shrimp.characteristic}</TableCell>
                                                <TableCell align="right">{formatNumber(shrimp.importQuantity)}</TableCell>
                                                <TableCell align="right">{formatCurrency(shrimp.importPrice)}</TableCell>
                                                <TableCell align="right">{formatCurrency(shrimp.totalAmount)}</TableCell>
                                                <TableCell align="right">{formatNumber(shrimp.exportedQuantity)}</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: shrimp.remainingQuantity > 0 ? 'success.main' : 'error.main' }}>
                                                    {formatNumber(shrimp.remainingQuantity)}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={7} align="center" sx={{ py: 2, color: 'text.secondary' }}>
                                                Không có dữ liệu tôm giống.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>

                <Grid size={12}>
                    <Paper className="animate-fade-in-up delay-250" sx={{ p: 3, borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <FontAwesomeIcon icon={faFileInvoiceDollar} color="#ff9800" size="lg" />
                            <Typography variant="h6" fontWeight="bold">Danh sách Phiếu Nhập</Typography>
                        </Box>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>ID Phiếu</strong></TableCell>
                                        <TableCell><strong>Ngày nhập</strong></TableCell>
                                        <TableCell><strong>Nhà cung cấp</strong></TableCell>
                                        <TableCell><strong>SĐT / Địa chỉ</strong></TableCell>
                                        <TableCell><strong>Ghi chú</strong></TableCell>
                                        <TableCell align="center"><strong>Thanh toán</strong></TableCell>
                                        <TableCell align="right"><strong>Tổng tiền</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {batch.importReceipt && batch.importReceipt.length > 0 ? (
                                        batch.importReceipt.map((receipt, idx) => (
                                            <TableRow key={idx} hover>
                                                <TableCell>#{receipt.receiptId}</TableCell>
                                                <TableCell>
                                                    {receipt.importDate ? new Date(receipt.importDate).toLocaleString('vi-VN') : 'N/A'}
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 'medium' }}>{receipt.supplierName || 'N/A'}</TableCell>
                                                <TableCell>
                                                    {receipt.supplierPhone || 'N/A'}<br/>
                                                    <Typography variant="caption" color="text.secondary">{receipt.supplierAddress}</Typography>
                                                </TableCell>
                                                <TableCell>{receipt.note || '-'}</TableCell>
                                                <TableCell align="center">
                                                    <Chip label={receipt.paymentStatus} size="small" 
                                                        color={receipt.paymentStatus === 'PAID' ? 'success' : receipt.paymentStatus === 'UNPAID' ? 'error' : 'warning'} />
                                                </TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                                    {formatCurrency(receipt.totalCost)}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={7} align="center" sx={{ py: 2, color: 'text.secondary' }}>
                                                Không có phiếu nhập nào.
                                            </TableCell>
                                        </TableRow>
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

export default BatchDetailPage;
