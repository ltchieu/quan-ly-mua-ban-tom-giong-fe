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
import Tooltip from '@mui/material/Tooltip';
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
    RevenueByTime,
    BatchStatusDistribution,
    LowStockWarning
} from '../../model/StatisticsModel';

// ── FORMATTING HELPERS ───────────────────────────────────────────────────────
const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

const formatNumber = (val: number) => {
    return new Intl.NumberFormat('vi-VN').format(val);
};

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

// ── CUSTOM SVG REVENUE CHART ────────────────────────────────────────────────
const RevenueChart: React.FC<{ data: RevenueByTime[] }> = ({ data }) => {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

    if (data.length === 0) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 260 }}>
                <Typography color="text.secondary">Không có dữ liệu doanh thu</Typography>
            </Box>
        );
    }

    const maxVal = Math.max(...data.map(d => Math.max(d.totalExport, d.totalImport, d.profit))) * 1.15 || 1000000;
    const Left = 80;
    const Right = 40;
    const Top = 40;
    const Bottom = 40;
    const ChartWidth = 800 - Left - Right;
    const ChartHeight = 300 - Top - Bottom;
    const N = data.length;

    const getX = (index: number) => Left + ChartWidth * ((index + 0.5) / N);
    const getY = (val: number) => Top + ChartHeight * (1 - Math.max(0, val) / maxVal);

    const barWidth = Math.min(24, (ChartWidth / N) * 0.3);
    const barGap = 2;

    const points = data.map((d, i) => `${getX(i)},${getY(d.profit)}`);
    const pathD = points.length > 0 ? `M ${points.join(' L ')}` : '';

    return (
        <Box sx={{ position: 'relative', width: '100%' }}>
            <svg width="100%" height="300" viewBox="0 0 800 300" style={{ overflow: 'visible' }}>
                {/* Y-Axis dashed grid lines & labels */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                    const val = maxVal * ratio;
                    const y = Top + ChartHeight * (1 - ratio);
                    return (
                        <g key={index}>
                            <line
                                x1={Left}
                                y1={y}
                                x2={800 - Right}
                                y2={y}
                                stroke="rgba(140, 135, 125, 0.15)"
                                strokeDasharray="4 4"
                            />
                            <text
                                x={Left - 10}
                                y={y + 4}
                                fill="#8C877D"
                                fontSize="11"
                                textAnchor="end"
                            >
                                {val >= 1000000000
                                    ? `${(val / 1000000000).toFixed(1)}Tỷ`
                                    : val >= 1000000
                                        ? `${(val / 1000000).toFixed(0)}Tr`
                                        : formatNumber(val)
                                }
                            </text>
                        </g>
                    );
                })}

                {/* X-Axis line */}
                <line
                    x1={Left}
                    y1={Top + ChartHeight}
                    x2={800 - Right}
                    y2={Top + ChartHeight}
                    stroke="rgba(140, 135, 125, 0.3)"
                    strokeWidth="1"
                />

                {/* Bars (Export & Import) */}
                {data.map((d, i) => {
                    const cx = getX(i);
                    const exportY = getY(d.totalExport);
                    const importY = getY(d.totalImport);
                    const zeroY = Top + ChartHeight;

                    return (
                        <g key={i}>
                            {/* Export Bar (Revenue) */}
                            <rect
                                x={cx - barWidth - barGap}
                                y={exportY}
                                width={barWidth}
                                height={Math.max(2, zeroY - exportY)}
                                fill="#6B8E6B"
                                rx="3"
                            />
                            {/* Import Bar (Cost) */}
                            <rect
                                x={cx + barGap}
                                y={importY}
                                width={barWidth}
                                height={Math.max(2, zeroY - importY)}
                                fill="#D4A373"
                                rx="3"
                            />
                            {/* X label */}
                            <text
                                x={cx}
                                y={zeroY + 20}
                                fill="#8C877D"
                                fontSize="12"
                                fontWeight="medium"
                                textAnchor="middle"
                            >
                                {d.period}
                            </text>
                        </g>
                    );
                })}

                {/* Profit Line */}
                {pathD && (
                    <path
                        d={pathD}
                        fill="none"
                        stroke="#C26B5B"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                )}

                {/* Profit Dots */}
                {data.map((d, i) => (
                    <circle
                        key={i}
                        cx={getX(i)}
                        cy={getY(d.profit)}
                        r={hoveredIndex === i ? "6" : "4"}
                        fill="#FFFFFF"
                        stroke="#C26B5B"
                        strokeWidth="3.5"
                        style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                    />
                ))}

                {/* Vertical Indicator on hover */}
                {hoveredIndex !== null && (
                    <line
                        x1={getX(hoveredIndex)}
                        y1={Top}
                        x2={getX(hoveredIndex)}
                        y2={Top + ChartHeight}
                        stroke="#8C877D"
                        strokeDasharray="4 4"
                        strokeWidth="1.5"
                    />
                )}

                {/* Transparent Hover Areas */}
                {data.map((d, i) => (
                    <rect
                        key={i}
                        x={Left + (ChartWidth / N) * i}
                        y={Top}
                        width={ChartWidth / N}
                        height={ChartHeight}
                        fill="transparent"
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={(e) => {
                            setHoveredIndex(i);
                            const containerRect = e.currentTarget.parentElement?.getBoundingClientRect();
                            if (containerRect) {
                                setTooltipPos({
                                    x: getX(i),
                                    y: getY(Math.max(d.totalExport, d.totalImport)) - 20
                                });
                            }
                        }}
                        onMouseMove={(e) => {
                            const containerRect = e.currentTarget.parentElement?.getBoundingClientRect();
                            if (containerRect) {
                                setTooltipPos({
                                    x: e.clientX - containerRect.left,
                                    y: e.clientY - containerRect.top - 15
                                });
                            }
                        }}
                        onMouseLeave={() => setHoveredIndex(null)}
                    />
                ))}
            </svg>

            {/* Hover Tooltip */}
            {hoveredIndex !== null && (
                <Paper
                    sx={{
                        position: 'absolute',
                        left: tooltipPos.x + 12,
                        top: tooltipPos.y - 40,
                        p: 1.5,
                        borderRadius: 2,
                        pointerEvents: 'none',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        zIndex: 10,
                        minWidth: 200,
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper'
                    }}
                >
                    <Typography variant="subtitle2" fontWeight="bold" color="text.secondary" mb={0.5}>
                        Kỳ báo cáo: {data[hoveredIndex].period}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">Xuất hàng (Doanh thu):</Typography>
                        <Typography variant="caption" fontWeight="bold" color="success.main">
                            {formatCurrency(data[hoveredIndex].totalExport)}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">Nhập hàng (Chi phí):</Typography>
                        <Typography variant="caption" fontWeight="bold" color="warning.dark">
                            {formatCurrency(data[hoveredIndex].totalImport)}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5, pt: 0.5, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="caption" fontWeight="bold">Lợi nhuận dự kiến:</Typography>
                        <Typography variant="caption" fontWeight="bold" color="primary.main">
                            {formatCurrency(data[hoveredIndex].profit)}
                        </Typography>
                    </Box>
                </Paper>
            )}
        </Box>
    );
};

// ── CUSTOM SVG BATCH STATUS DONUT CHART ──────────────────────────────────────
const StatusDonutChart: React.FC<{ data: BatchStatusDistribution[] }> = ({ data }) => {
    const total = data.reduce((sum, item) => sum + item.total, 0);

    if (total === 0) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                <Typography color="text.secondary">Không có dữ liệu lô hàng</Typography>
            </Box>
        );
    }

    const r = 70;
    const circ = 2 * Math.PI * r; // ~439.8
    let accumulatedPercent = 0;

    const getColor = (status: string) => {
        switch (status) {
            case 'COMPLETED': return '#6B8E6B'; // Success (green)
            case 'IN_PROGRESS': return '#6D8A96'; // Info (blue)
            case 'CANCELLED': return '#9E3A3A'; // Error (red)
            default: return '#8C877D';
        }
    };

    const getLabel = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'Đã hoàn thành';
            case 'IN_PROGRESS': return 'Đang tiến hành';
            case 'CANCELLED': return 'Đã hủy';
            default: return status;
        }
    };

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: 3, py: 1 }}>
            <Box sx={{ position: 'relative', width: 160, height: 160 }}>
                <svg width="100%" height="100%" viewBox="0 0 200 200">
                    {data.map((item, index) => {
                        const percent = item.total / total;
                        const strokeLength = percent * circ;
                        const strokeOffset = circ - (accumulatedPercent * circ);
                        accumulatedPercent += percent;

                        return (
                            <circle
                                key={index}
                                cx="100"
                                cy="100"
                                r={r}
                                fill="transparent"
                                stroke={getColor(item.status)}
                                strokeWidth="18"
                                strokeDasharray={`${strokeLength} ${circ - strokeLength}`}
                                strokeDashoffset={strokeOffset}
                                transform="rotate(-90 100 100)"
                                style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
                            />
                        );
                    })}
                </svg>
                <Box sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center'
                }}>
                    <Typography variant="h5" fontWeight="bold" color="text.primary">{total}</Typography>
                    <Typography variant="overline" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>Lô hàng</Typography>
                </Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {data.map((item) => (
                    <Box key={item.status} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: getColor(item.status) }} />
                        <Typography variant="body2" color="text.primary">
                            {getLabel(item.status)}: <strong>{item.total}</strong> ({Math.round((item.total / total) * 100)}%)
                        </Typography>
                    </Box>
                ))}
            </Box>
        </Box>
    );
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
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', flexDirection: 'column', gap: 2 }}>
                <CircularProgress color="primary" />
                <Typography variant="body2" color="text.secondary">Đang tải dữ liệu tổng quan...</Typography>
            </Box>
        );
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
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2, mb: 4 }}>
                <Box>
                    <Typography variant="h4" component="h1" fontWeight="bold" color="primary" sx={{ mb: 0.5 }}>
                        Tổng Quan Hệ Thống
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FontAwesomeIcon icon={faClock} /> Số liệu thống kê thời gian thực
                    </Typography>
                </Box>

                {/* Filters Panel */}
                <Paper sx={{ p: 2, borderRadius: 2, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', width: { xs: '100%', md: 'auto' } }}>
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
                    <Paper sx={{ p: 3, borderRadius: 2, height: '100%' }}>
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
                    <Paper sx={{ p: 3, borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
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
                    <Paper sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" color="text.primary" sx={{ mb: 2 }}>
                            Tình Trạng Lô Hàng Hiện Tại
                        </Typography>
                        <StatusDonutChart data={batchStatus} />
                    </Paper>
                </Grid>

                {/* Stock Warning Box */}
                <Grid size={{ xs: 12, md: 7 }}>
                    <Paper sx={{ p: 3, borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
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
                    <Paper sx={{ p: 3, borderRadius: 2, height: '100%' }}>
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
                    <Paper sx={{ p: 3, borderRadius: 2, height: '100%' }}>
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
                    <Paper sx={{ p: 3, borderRadius: 2, height: '100%' }}>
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
