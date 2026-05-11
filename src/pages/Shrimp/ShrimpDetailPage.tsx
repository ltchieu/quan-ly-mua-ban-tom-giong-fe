import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faArrowLeft,
    faFish,
    faBoxesStacked,
    faWeightHanging,
    faMoneyBillWave,
    faChartLine,
    faTag,
    faCalendarDay,
} from '@fortawesome/free-solid-svg-icons';

import { ShrimpDetailResponse } from '../../model/ShrimpModel';
import { getShrimpDetail } from '../../service/shrimpService';

// ── helpers ────────────────────────────────────────────────────────────────

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

const formatNumber = (num: number) =>
    new Intl.NumberFormat('vi-VN').format(num);

const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Chưa có';
    return new Date(dateString).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

// ── Stat card component ────────────────────────────────────────────────────

interface StatCardProps {
    icon: any;
    label: string;
    value: string;
    color: string;
    bgColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, color, bgColor }) => (
    <Paper
        sx={{
            p: 2.5,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            transition: 'transform 0.2s, box-shadow 0.2s',
            '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 3,
            },
        }}
    >
        <Box
            sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: bgColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: color,
                fontSize: 20,
                flexShrink: 0,
            }}
        >
            <FontAwesomeIcon icon={icon} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary" noWrap>
                {label}
            </Typography>
            <Typography variant="h6" fontWeight="bold" noWrap>
                {value}
            </Typography>
        </Box>
    </Paper>
);

// ── Main component ─────────────────────────────────────────────────────────

const ShrimpDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState<boolean>(true);
    const [detail, setDetail] = useState<ShrimpDetailResponse | null>(null);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const loadDetail = useCallback(async () => {
        if (!id) return;

        setLoading(true);
        try {
            const data = await getShrimpDetail(Number(id));
            setDetail(data);
        } catch (error) {
            console.error('Failed to load shrimp detail', error);
            setToast({ open: true, message: 'Lỗi tải thông tin tôm giống', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadDetail();
    }, [loadDetail]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!detail) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="error">Không tìm thấy thông tin tôm giống.</Alert>
            </Box>
        );
    }

    const stats = detail.statistics;

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <IconButton onClick={() => navigate('/shrimp')}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                </IconButton>
                <Box
                    sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: 20,
                    }}
                >
                    <FontAwesomeIcon icon={faFish} />
                </Box>
                <Box>
                    <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                        {detail.shrimpName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        ID: #{detail.id}
                    </Typography>
                </Box>
            </Box>

            <Grid container spacing={3}>
                {/* ── Left: Shrimp Info ── */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper sx={{ p: 4, borderRadius: 2, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" mb={3} color="text.secondary">
                            Thông tin loại tôm
                        </Typography>

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="body2" color="text.secondary" mb={0.5}>
                                Mã định danh
                            </Typography>
                            <Typography variant="h5" fontWeight="bold" color="primary.main">
                                #{detail.id}
                            </Typography>
                        </Box>

                        <Divider sx={{ mb: 3 }} />

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="body2" color="text.secondary" mb={0.5}>
                                Tên tôm giống
                            </Typography>
                            <Typography variant="h6" fontWeight="medium">
                                {detail.shrimpName}
                            </Typography>
                        </Box>

                        <Divider sx={{ mb: 3 }} />

                        <Box
                            sx={{
                                p: 2,
                                bgcolor: stats.totalNumberImport > 0 ? '#e8f5e9' : '#fff3e0',
                                borderRadius: 2,
                                textAlign: 'center',
                            }}
                        >
                            <Typography variant="body2" color="text.secondary">
                                Tình trạng
                            </Typography>
                            <Typography
                                variant="subtitle1"
                                fontWeight="bold"
                                color={stats.totalNumberImport > 0 ? 'success.main' : 'warning.main'}
                            >
                                {stats.totalNumberImport > 0 ? 'Đã từng nhập hàng' : 'Chưa có lần nhập'}
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>

                {/* ── Right: Import Statistics ── */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper sx={{ p: 4, borderRadius: 2 }}>
                        <Typography variant="h6" fontWeight="bold" mb={3} color="text.secondary">
                            Thống kê nhập hàng
                        </Typography>

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <StatCard
                                    icon={faBoxesStacked}
                                    label="Tổng số lần nhập"
                                    value={`${formatNumber(stats.totalNumberImport)} lần`}
                                    color="#7c3aed"
                                    bgColor="#ede9fe"
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <StatCard
                                    icon={faWeightHanging}
                                    label="Tổng số lượng đã nhập"
                                    value={formatNumber(stats.totalQuantityImport)}
                                    color="#0891b2"
                                    bgColor="#e0f2fe"
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <StatCard
                                    icon={faMoneyBillWave}
                                    label="Tổng chi phí nhập"
                                    value={formatCurrency(stats.totalCostImport)}
                                    color="#059669"
                                    bgColor="#d1fae5"
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <StatCard
                                    icon={faChartLine}
                                    label="Giá nhập trung bình"
                                    value={formatCurrency(stats.avgImportPrice)}
                                    color="#d97706"
                                    bgColor="#fef3c7"
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <StatCard
                                    icon={faTag}
                                    label="Giá nhập gần nhất"
                                    value={formatCurrency(stats.latestImportPrice)}
                                    color="#dc2626"
                                    bgColor="#fee2e2"
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <StatCard
                                    icon={faCalendarDay}
                                    label="Ngày nhập gần nhất"
                                    value={formatDate(stats.latestImportDate)}
                                    color="#4f46e5"
                                    bgColor="#e0e7ff"
                                />
                            </Grid>
                        </Grid>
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

export default ShrimpDetailPage;
