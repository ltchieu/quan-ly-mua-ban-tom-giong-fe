import React, { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { DashboardSkeleton } from '../../component/Skeleton/SkeletonLoaders';
import Tooltip from '@mui/material/Tooltip';
import { formatCurrency, formatNumber } from '../../utils/format';
import RevenueChart from '../../component/RevenueChart';
import StatusDonutChart from '../../component/StatusDonutChart';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCoins,
    faWarehouse,
    faUsers,
    faHandshake,
    faLayerGroup,
    faChartLine,
    faExclamationTriangle,
    faFileInvoiceDollar,
    faSync,
    faFilter,
    faClock
} from '@fortawesome/free-solid-svg-icons';

import { getStatisticsOverview } from '../../service/statisticsService';
import {
    StatisticsResponse,
} from '../../model/StatisticsModel';

// ── FORMATTING HELPERS ───────────────────────────────────────────────────────
const formatDate = (dateString: string) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// ── MAIN COMPONENT ───────────────────────────────────────────────────────────
const OverviewPage: React.FC = () => {
    // States for filters
    const [topLimit, setTopLimit] = useState<number>(5);
    const [stockThreshold, setStockThreshold] = useState<number>(50);

    // States for data fetching
    const [loading, setLoading] = useState<boolean>(true);
    const [data, setData] = useState<StatisticsResponse | null>(null);

    // Toast feedback
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const overview = await getStatisticsOverview(topLimit, stockThreshold);
            if (overview) {
                setData(overview);
            } else {
                setToast({ open: true, message: 'Không thể lấy dữ liệu thống kê từ máy chủ', severity: 'error' });
            }
        } catch (error) {
            console.error('Failed to load overview data', error);
            setToast({ open: true, message: 'Đã xảy ra lỗi khi tải dữ liệu', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [topLimit, stockThreshold]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleRefresh = () => {
        fetchData();
        setToast({ open: true, message: 'Làm mới dữ liệu thành công', severity: 'success' });
    };

    if (loading && !data) {
        return <DashboardSkeleton />;
    }

    // Safely extract parts
    const kpis = data?.kpiCards;
    const revenueByTime = data?.revenueByTime || [];
    const topProducts = data?.topProducts || [];
    const batchStatus = data?.batchStatusDistribution || [];
    const topCustomers = data?.topCustomers || [];
    const topSuppliers = data?.topSuppliers || [];
    const lowStock = data?.lowStockWarnings || [];
    const paymentStatus = data?.paymentStatus;

    return (
        <Box sx={{ p: 3, bgcolor: 'background.default', minHeight: '100vh' }}>
            {/* Header & Filter Row */}
            <Box className="animate-fade-in-down" sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2, mb: 4 }}>
                <Box>
                    <Typography variant="h4" component="h1" fontWeight="bold" color="primary" sx={{ mb: 0.5 }}>
                        Tổng Quan Hệ Thống
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FontAwesomeIcon icon={faClock} /> Số liệu thống kê thời gian thực
                    </Typography>
                </Box>

                {/* Filters Panel */}
                <Paper className="animate-scale-in delay-100" sx={{ p: 2, borderRadius: 2, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', width: { xs: '100%', md: 'auto' } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FontAwesomeIcon icon={faFilter} style={{ color: '#8C877D' }} />
                        <Typography variant="body2" fontWeight="bold" color="text.secondary">Bộ lọc:</Typography>
                    </Box>
                    <TextField
                        label="Giới hạn Top"
                        type="number"
                        size="small"
                        value={topLimit}
                        onChange={(e) => setTopLimit(Math.max(1, parseInt(e.target.value) || 5))}
                        sx={{ width: 100 }}
                    />
                    <TextField
                        label="Cảnh báo tồn kho"
                        type="number"
                        size="small"
                        value={stockThreshold}
                        onChange={(e) => setStockThreshold(Math.max(0, parseFloat(e.target.value) || 50))}
                        sx={{ width: 140 }}
                        slotProps={{
                            input: {
                                endAdornment: <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>kg/con</Typography>
                            }
                        }}
                    />
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <FontAwesomeIcon icon={faSync} />}
                        onClick={handleRefresh}
                        disabled={loading}
                        sx={{ fontWeight: 'bold' }}
                    >
                        Làm mới
                    </Button>
                </Paper>
            </Box>

            {/* KPI METRICS GRID */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {/* 1. Revenue Card */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper
                        className="animate-scale-in delay-100"
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderLeft: '4px solid',
                            borderColor: 'success.main',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                            }
                        }}
                    >
                        <Box>
                            <Typography variant="overline" color="text.secondary" fontWeight="bold">Doanh Thu Xuất Hàng</Typography>
                            <Typography variant="h5" fontWeight="bold" color="success.main" sx={{ mt: 0.5 }}>
                                {kpis ? formatCurrency(kpis.totalRevenue) : '0 ₫'}
                            </Typography>
                        </Box>
                        <Box sx={{ bgcolor: 'rgba(107, 142, 107, 0.1)', p: 1.5, borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={faCoins} size="lg" style={{ color: '#6B8E6B' }} />
                        </Box>
                    </Paper>
                </Grid>

                {/* 2. Cost Card */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper
                        className="animate-scale-in delay-150"
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderLeft: '4px solid',
                            borderColor: 'warning.main',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                            }
                        }}
                    >
                        <Box>
                            <Typography variant="overline" color="text.secondary" fontWeight="bold">Chi Phí Nhập Hàng</Typography>
                            <Typography variant="h5" fontWeight="bold" color="warning.dark" sx={{ mt: 0.5 }}>
                                {kpis ? formatCurrency(kpis.totalCost) : '0 ₫'}
                            </Typography>
                        </Box>
                        <Box sx={{ bgcolor: 'rgba(212, 163, 115, 0.1)', p: 1.5, borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={faFileInvoiceDollar} size="lg" style={{ color: '#D4A373' }} />
                        </Box>
                    </Paper>
                </Grid>

                {/* 3. Profit Card */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper
                        className="animate-scale-in delay-200"
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderLeft: '4px solid',
                            borderColor: 'primary.main',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                            }
                        }}
                    >
                        <Box>
                            <Typography variant="overline" color="text.secondary" fontWeight="bold">Lợi Nhuận Ước Tính</Typography>
                            <Typography variant="h5" fontWeight="bold" color="primary.main" sx={{ mt: 0.5 }}>
                                {kpis ? formatCurrency(kpis.estimatedProfit) : '0 ₫'}
                            </Typography>
                        </Box>
                        <Box sx={{ bgcolor: 'rgba(194, 107, 91, 0.1)', p: 1.5, borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={faChartLine} size="lg" style={{ color: '#C26B5B' }} />
                        </Box>
                    </Paper>
                </Grid>

                {/* 4. Stock Card */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper
                        className="animate-scale-in delay-250"
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderLeft: '4px solid',
                            borderColor: 'info.main',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                            }
                        }}
                    >
                        <Box>
                            <Typography variant="overline" color="text.secondary" fontWeight="bold">Ước Tính Tồn Kho</Typography>
                            <Typography variant="h5" fontWeight="bold" color="info.main" sx={{ mt: 0.5 }}>
                                {kpis ? formatNumber(kpis.estimatedStock) : '0'} <Typography component="span" variant="caption">con/kg</Typography>
                            </Typography>
                        </Box>
                        <Box sx={{ bgcolor: 'rgba(109, 138, 150, 0.1)', p: 1.5, borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={faWarehouse} size="lg" style={{ color: '#6D8A96' }} />
                        </Box>
                    </Paper>
                </Grid>

                {/* 5. Batches Card */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper
                        className="animate-scale-in delay-300"
                        sx={{
                            p: 2.5,
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2.5,
                            transition: 'transform 0.2s',
                            '&:hover': { transform: 'translateY(-2px)' }
                        }}
                    >
                        <Box sx={{ bgcolor: 'rgba(140, 135, 125, 0.1)', p: 2, borderRadius: 2, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={faLayerGroup} size="xl" style={{ color: '#8C877D' }} />
                        </Box>
                        <Box>
                            <Typography variant="body2" color="text.secondary" fontWeight="medium">Quản lý Lô Hàng</Typography>
                            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 0.5 }}>
                                <Typography variant="h4" fontWeight="bold">{kpis?.activeBatch || 0}</Typography>
                                <Typography variant="body2" color="text.secondary">đang chạy / {kpis?.totalBatch || 0} tổng số</Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>

                {/* 6. Customers Card */}
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Paper
                        className="animate-scale-in delay-350"
                        sx={{
                            p: 2.5,
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2.5,
                            transition: 'transform 0.2s',
                            '&:hover': { transform: 'translateY(-2px)' }
                        }}
                    >
                        <Box sx={{ bgcolor: 'rgba(140, 135, 125, 0.1)', p: 2, borderRadius: 2, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={faUsers} size="xl" style={{ color: '#8C877D' }} />
                        </Box>
                        <Box>
                            <Typography variant="body2" color="text.secondary" fontWeight="medium">Khách Hàng</Typography>
                            <Typography variant="h4" fontWeight="bold" sx={{ mt: 0.5 }}>{kpis?.totalCustomer || 0}</Typography>
                        </Box>
                    </Paper>
                </Grid>

                {/* 7. Suppliers Card */}
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Paper
                        className="animate-scale-in delay-400"
                        sx={{
                            p: 2.5,
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2.5,
                            transition: 'transform 0.2s',
                            '&:hover': { transform: 'translateY(-2px)' }
                        }}
                    >
                        <Box sx={{ bgcolor: 'rgba(140, 135, 125, 0.1)', p: 2, borderRadius: 2, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={faHandshake} size="xl" style={{ color: '#8C877D' }} />
                        </Box>
                        <Box>
                            <Typography variant="body2" color="text.secondary" fontWeight="medium">Nhà Cung Cấp</Typography>
                            <Typography variant="h4" fontWeight="bold" sx={{ mt: 0.5 }}>{kpis?.totalSupplier || 0}</Typography>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            {/* CHARTS SECTION */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {/* Revenue Graph */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Paper className="animate-fade-in-up delay-450" sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h6" fontWeight="bold" color="text.primary">
                                Doanh Thu & Chi Phí Theo Thời Gian
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 12, height: 12, borderRadius: 1, bgcolor: '#6B8E6B' }} />
                                    <Typography variant="caption" color="text.secondary" fontWeight="medium">Xuất hàng</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 12, height: 12, borderRadius: 1, bgcolor: '#D4A373' }} />
                                    <Typography variant="caption" color="text.secondary" fontWeight="medium">Nhập hàng</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 16, height: 3, bgcolor: '#C26B5B' }} />
                                    <Typography variant="caption" color="text.secondary" fontWeight="medium">Lợi nhuận</Typography>
                                </Box>
                            </Box>
                        </Box>
                        <RevenueChart data={revenueByTime} />
                    </Paper>
                </Grid>

                {/* Payment Status Summary */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper className="animate-fade-in-up delay-450" sx={{ p: 3, borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h6" fontWeight="bold" color="text.primary" sx={{ mb: 3 }}>
                            Trạng Thái Thanh Toán & Công Nợ
                        </Typography>

                        {/* Export Payment Ratios */}
                        <Box sx={{ mb: 4 }}>
                            <Typography variant="subtitle2" fontWeight="bold" color="text.secondary" mb={1.5}>
                                Doanh thu Xuất hàng (Khách hàng trả)
                            </Typography>
                            {paymentStatus?.exportPaymentStatus && paymentStatus.exportPaymentStatus.length > 0 ? (
                                (() => {
                                    const totalExpAmt = paymentStatus.exportPaymentStatus.reduce((sum, s) => sum + s.totalAmount, 0);
                                    const paidObj = paymentStatus.exportPaymentStatus.find(s => s.paymentStatus === 'PAID') || { totalAmount: 0, total: 0 };
                                    const debtObj = paymentStatus.exportPaymentStatus.find(s => s.paymentStatus === 'DEBT') || { totalAmount: 0, total: 0 };
                                    const paidPct = totalExpAmt > 0 ? (paidObj.totalAmount / totalExpAmt) * 100 : 0;
                                    const debtPct = totalExpAmt > 0 ? (debtObj.totalAmount / totalExpAmt) * 100 : 0;

                                    return (
                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                <Typography variant="body2" color="text.secondary">Tổng thu: <strong>{formatCurrency(totalExpAmt)}</strong></Typography>
                                                <Typography variant="body2" color="text.secondary">({paidObj.total + debtObj.total} đơn)</Typography>
                                            </Box>
                                            {/* Stacked Ratio Bar */}
                                            <Box sx={{ height: 24, borderRadius: 1.5, bgcolor: 'divider', overflow: 'hidden', display: 'flex', mb: 1.5 }}>
                                                {paidPct > 0 && (
                                                    <Tooltip title={`Đã thu: ${formatCurrency(paidObj.totalAmount)} (${Math.round(paidPct)}%)`}>
                                                        <Box sx={{ width: `${paidPct}%`, bgcolor: '#6B8E6B', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF' }}>
                                                            {paidPct > 15 && <Typography variant="caption" fontWeight="bold">{Math.round(paidPct)}%</Typography>}
                                                        </Box>
                                                    </Tooltip>
                                                )}
                                                {debtPct > 0 && (
                                                    <Tooltip title={`Chưa thu (Nợ): ${formatCurrency(debtObj.totalAmount)} (${Math.round(debtPct)}%)`}>
                                                        <Box sx={{ width: `${debtPct}%`, bgcolor: '#9E3A3A', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF' }}>
                                                            {debtPct > 15 && <Typography variant="caption" fontWeight="bold">{Math.round(debtPct)}%</Typography>}
                                                        </Box>
                                                    </Tooltip>
                                                )}
                                            </Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="success.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    ● Đã thu: <strong>{formatCurrency(paidObj.totalAmount)}</strong>
                                                </Typography>
                                                <Typography variant="caption" color="error.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    ● Công nợ: <strong>{formatCurrency(debtObj.totalAmount)}</strong>
                                                </Typography>
                                            </Box>
                                        </Box>
                                    );
                                })()
                            ) : (
                                <Typography variant="body2" color="text.secondary">Không có số liệu thanh toán xuất hàng</Typography>
                            )}
                        </Box>

                        {/* Import Payment Ratios */}
                        <Box sx={{ mt: 'auto' }}>
                            <Typography variant="subtitle2" fontWeight="bold" color="text.secondary" mb={1.5}>
                                Chi phí Nhập hàng (Trả nhà cung cấp)
                            </Typography>
                            {paymentStatus?.importPaymentStatus && paymentStatus.importPaymentStatus.length > 0 ? (
                                (() => {
                                    const totalImpAmt = paymentStatus.importPaymentStatus.reduce((sum, s) => sum + s.totalAmount, 0);
                                    const paidObj = paymentStatus.importPaymentStatus.find(s => s.paymentStatus === 'PAID') || { totalAmount: 0, total: 0 };
                                    const debtObj = paymentStatus.importPaymentStatus.find(s => s.paymentStatus === 'DEBT') || { totalAmount: 0, total: 0 };
                                    const paidPct = totalImpAmt > 0 ? (paidObj.totalAmount / totalImpAmt) * 100 : 0;
                                    const debtPct = totalImpAmt > 0 ? (debtObj.totalAmount / totalImpAmt) * 100 : 0;

                                    return (
                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                <Typography variant="body2" color="text.secondary">Tổng chi: <strong>{formatCurrency(totalImpAmt)}</strong></Typography>
                                                <Typography variant="body2" color="text.secondary">({paidObj.total + debtObj.total} đơn)</Typography>
                                            </Box>
                                            {/* Stacked Ratio Bar */}
                                            <Box sx={{ height: 24, borderRadius: 1.5, bgcolor: 'divider', overflow: 'hidden', display: 'flex', mb: 1.5 }}>
                                                {paidPct > 0 && (
                                                    <Tooltip title={`Đã thanh toán: ${formatCurrency(paidObj.totalAmount)} (${Math.round(paidPct)}%)`}>
                                                        <Box sx={{ width: `${paidPct}%`, bgcolor: '#6B8E6B', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF' }}>
                                                            {paidPct > 15 && <Typography variant="caption" fontWeight="bold">{Math.round(paidPct)}%</Typography>}
                                                        </Box>
                                                    </Tooltip>
                                                )}
                                                {debtPct > 0 && (
                                                    <Tooltip title={`Chưa thanh toán: ${formatCurrency(debtObj.totalAmount)} (${Math.round(debtPct)}%)`}>
                                                        <Box sx={{ width: `${debtPct}%`, bgcolor: '#D4A373', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF' }}>
                                                            {debtPct > 15 && <Typography variant="caption" fontWeight="bold">{Math.round(debtPct)}%</Typography>}
                                                        </Box>
                                                    </Tooltip>
                                                )}
                                            </Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="success.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    ● Đã trả: <strong>{formatCurrency(paidObj.totalAmount)}</strong>
                                                </Typography>
                                                <Typography variant="caption" color="warning.dark" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    ● Còn nợ: <strong>{formatCurrency(debtObj.totalAmount)}</strong>
                                                </Typography>
                                            </Box>
                                        </Box>
                                    );
                                })()
                            ) : (
                                <Typography variant="body2" color="text.secondary">Không có số liệu thanh toán nhập hàng</Typography>
                            )}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            {/* STATUS DISTRIBUTION & STOCK WARNINGS */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {/* Donut Chart Batch Status */}
                <Grid size={{ xs: 12, md: 5 }}>
                    <Paper className="animate-fade-in-up delay-500" sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" color="text.primary" sx={{ mb: 2 }}>
                            Tình Trạng Lô Hàng Hiện Tại
                        </Typography>
                        <StatusDonutChart data={batchStatus} />
                    </Paper>
                </Grid>

                {/* Stock Warning Box */}
                <Grid size={{ xs: 12, md: 7 }}>
                    <Paper className="animate-fade-in-up delay-500" sx={{ p: 3, borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h6" fontWeight="bold" color="text.primary" sx={{ mb: 2 }}>
                            Cảnh Báo Tồn Kho Thấp (Dưới {stockThreshold} kg/con)
                        </Typography>

                        <Box sx={{ overflowY: 'auto', flexGrow: 1, maxHeight: 220, pr: 1 }}>
                            {lowStock.length === 0 ? (
                                <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 160, gap: 1.5 }}>
                                    <Box sx={{ bgcolor: 'rgba(107, 142, 107, 0.1)', p: 2, borderRadius: '50%', color: 'success.main' }}>
                                        <FontAwesomeIcon icon={faWarehouse} size="xl" />
                                    </Box>
                                    <Typography variant="body2" color="text.secondary" fontWeight="medium">
                                        Không có cảnh báo. Hệ thống tồn kho an toàn!
                                    </Typography>
                                </Box>
                            ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                    {lowStock.map((warning, index) => (
                                        <Box
                                            key={index}
                                            sx={{
                                                p: 2,
                                                borderRadius: 1.5,
                                                border: '1px solid',
                                                borderColor: 'error.main',
                                                bgcolor: 'rgba(158, 58, 58, 0.03)',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: 2
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <FontAwesomeIcon icon={faExclamationTriangle} style={{ color: '#9E3A3A' }} />
                                                <Box>
                                                    <Typography variant="body2" fontWeight="bold" color="text.primary">
                                                        {warning.shrimpName} ({warning.characteristic})
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Lô hàng: {warning.batchName}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            <Chip
                                                label={`Tồn: ${formatNumber(warning.remainingQuantity)}`}
                                                color="error"
                                                size="small"
                                                sx={{ fontWeight: 'bold' }}
                                            />
                                        </Box>
                                    ))}
                                </Box>
                            )}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            {/* TOP LISTS SECTION */}
            <Grid container spacing={3}>
                {/* Top Products */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper className="animate-fade-in-up delay-500" sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" color="text.primary" sx={{ mb: 2 }}>
                            Sản Phẩm Bán Chạy Nhất
                        </Typography>
                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: 1.5 }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Sản phẩm</strong></TableCell>
                                        <TableCell align="right"><strong>Doanh thu</strong></TableCell>
                                        <TableCell align="right"><strong>Tỷ lệ</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {topProducts.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                Không có dữ liệu
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        topProducts.map((p, index) => (
                                            <TableRow key={index} hover>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight="bold">{p.shrimpName}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{p.characteristic}</Typography>
                                                </TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                                                    {formatCurrency(p.totalRevenue)}
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Typography variant="body2" fontWeight="medium" mb={0.5}>
                                                        {p.revenuePercentage}%
                                                    </Typography>
                                                    {/* Progress bar */}
                                                    <Box sx={{ width: '100%', bgcolor: 'divider', height: 4, borderRadius: 2, overflow: 'hidden' }}>
                                                        <Box sx={{ width: `${p.revenuePercentage}%`, bgcolor: 'primary.main', height: '100%' }} />
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>

                {/* Top Customers */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper className="animate-fade-in-up delay-500" sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" color="text.primary" sx={{ mb: 2 }}>
                            Khách Hàng Chi Tiêu Nhiều Nhất
                        </Typography>
                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: 1.5 }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Khách hàng</strong></TableCell>
                                        <TableCell align="center"><strong>Đơn</strong></TableCell>
                                        <TableCell align="right"><strong>Tổng chi</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {topCustomers.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                Không có dữ liệu
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        topCustomers.map((c, index) => (
                                            <TableRow key={index} hover>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight="bold">{c.customerName}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{c.phone}</Typography>
                                                </TableCell>
                                                <TableCell align="center">{c.totalOrders}</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                                    {formatCurrency(c.totalSpent)}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>

                {/* Top Suppliers */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper className="animate-fade-in-up delay-500" sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" color="text.primary" sx={{ mb: 2 }}>
                            Nhà Cung Cấp Hàng Đầu
                        </Typography>
                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: 1.5 }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Nhà cung cấp</strong></TableCell>
                                        <TableCell align="center"><strong>Đơn</strong></TableCell>
                                        <TableCell align="right"><strong>Tổng nhập</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {topSuppliers.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                Không có dữ liệu
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        topSuppliers.map((s, index) => (
                                            <TableRow key={index} hover>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight="bold">{s.supplierName}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{s.phone}</Typography>
                                                </TableCell>
                                                <TableCell align="center">{s.totalImports}</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'warning.dark' }}>
                                                    {formatCurrency(s.totalCost)}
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

            {/* Notification Snackbar */}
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

export default OverviewPage;
