import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Paper,
    Typography,
    Grid,
    TextField,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Chip,
    IconButton,
    Card,
    CardContent,
    Tooltip,
    LinearProgress,
    Alert,
    TableSortLabel
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faScaleUnbalanced, faCoins, faUserSlash, faArrowTrendUp } from '@fortawesome/free-solid-svg-icons';

import { getCustomers, getCustomerDetail } from '../../service/customerService';
import { CustomerDetailResponse } from '../../model/CustomerModel';
import { TableSkeleton } from '../../component/Skeleton/SkeletonLoaders';

interface CustomerDebtItem {
    customerId: number;
    fullName: string;
    phoneNumber: string;
    address: string;
    totalBought: number;
    totalPaid: number;
    outstandingDebt: number;
    ordersCount: number;
}

type OrderByType = 'fullName' | 'totalBought' | 'totalPaid' | 'outstandingDebt';
type OrderDirType = 'asc' | 'desc';

export const CustomerDebtListPage: React.FC = () => {
    const navigate = useNavigate();

    const [debtData, setDebtData] = useState<CustomerDebtItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // Pagination
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);

    // Filters & Sorting
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | 'DEBT' | 'PAID'>('ALL');
    const [orderBy, setOrderBy] = useState<OrderByType>('outstandingDebt');
    const [orderDir, setOrderDir] = useState<OrderDirType>('desc');

    const fetchAllDebts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const allCustomers = await getCustomers();
            if (allCustomers && allCustomers.length > 0) {
                // Fetch details for all customers in parallel
                const detailPromises = allCustomers.map(cust =>
                    getCustomerDetail(cust.customerId)
                        .then((detail) => {
                            const exports = detail?.exports || [];
                            
                            // Calculate total bought, paid, and outstanding
                            let totalBought = 0;
                            let totalPaid = 0;
                            let outstandingDebt = 0;

                            exports.forEach((exp) => {
                                totalBought += exp.totalPayment;
                                if (exp.paymentMethod === 'DEBT') {
                                    outstandingDebt += exp.totalPayment;
                                } else {
                                    totalPaid += exp.totalPayment;
                                }
                            });

                            return {
                                customerId: cust.customerId,
                                fullName: cust.fullName,
                                phoneNumber: cust.phoneNumber || 'N/A',
                                address: cust.address || 'N/A',
                                totalBought,
                                totalPaid,
                                outstandingDebt,
                                ordersCount: exports.length
                            };
                        })
                        .catch((err) => {
                            console.error(`Failed to load details for customer ${cust.customerId}`, err);
                            return {
                                customerId: cust.customerId,
                                fullName: cust.fullName,
                                phoneNumber: cust.phoneNumber || 'N/A',
                                address: cust.address || 'N/A',
                                totalBought: 0,
                                totalPaid: 0,
                                outstandingDebt: 0,
                                ordersCount: 0
                            };
                        })
                );

                const data = await Promise.all(detailPromises);
                setDebtData(data);
            } else {
                setDebtData([]);
            }
        } catch (err: any) {
            console.error('Failed to load customers for debts', err);
            setError('Lỗi khi tải dữ liệu công nợ. Vui lòng thử lại sau.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllDebts();
    }, [fetchAllDebts]);

    // KPI Metrics calculation
    const kpis = useMemo(() => {
        let totalReceivables = 0;
        let debtorsCount = 0;
        let maxDebtAmount = 0;
        let maxDebtorName = 'N/A';
        let grandTotalBought = 0;
        let grandTotalPaid = 0;

        debtData.forEach((item) => {
            totalReceivables += item.outstandingDebt;
            grandTotalBought += item.totalBought;
            grandTotalPaid += item.totalPaid;
            if (item.outstandingDebt > 0) {
                debtorsCount++;
            }
            if (item.outstandingDebt > maxDebtAmount) {
                maxDebtAmount = item.outstandingDebt;
                maxDebtorName = item.fullName;
            }
        });

        const recoveryRate = grandTotalBought > 0 ? (grandTotalPaid / grandTotalBought) * 100 : 100;

        return {
            totalReceivables,
            debtorsCount,
            maxDebtAmount,
            maxDebtorName,
            recoveryRate
        };
    }, [debtData]);

    // Sorting and filtering logic
    const handleRequestSort = (property: OrderByType) => {
        const isAsc = orderBy === property && orderDir === 'asc';
        setOrderDir(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const filteredAndSortedData = useMemo(() => {
        return debtData
            .filter((item) => {
                // Name search filter
                const matchesSearch = item.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    item.phoneNumber.toLowerCase().includes(searchTerm.toLowerCase());

                // Status filter
                if (statusFilter === 'DEBT') {
                    return matchesSearch && item.outstandingDebt > 0;
                }
                if (statusFilter === 'PAID') {
                    return matchesSearch && item.outstandingDebt === 0;
                }
                return matchesSearch;
            })
            .sort((a, b) => {
                let valueA = a[orderBy];
                let valueB = b[orderBy];

                if (typeof valueA === 'string' && typeof valueB === 'string') {
                    return orderDir === 'asc'
                        ? valueA.localeCompare(valueB)
                        : valueB.localeCompare(valueA);
                }

                // Number comparison
                return orderDir === 'asc'
                    ? (valueA as number) - (valueB as number)
                    : (valueB as number) - (valueA as number);
            });
    }, [debtData, searchTerm, statusFilter, orderBy, orderDir]);

    // Pagination handlers
    const handleChangePage = (event: unknown, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleViewDetail = (id: number) => {
        navigate(`/customer/${id}`);
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
    };

    const paginatedData = useMemo(() => {
        const start = page * rowsPerPage;
        return filteredAndSortedData.slice(start, start + rowsPerPage);
    }, [filteredAndSortedData, page, rowsPerPage]);

    return (
        <Box sx={{ p: 3 }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                        Báo Cáo Công Nợ Khách Hàng
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Theo dõi chi tiết số tiền mua hàng, đã thanh toán và nợ gối đầu gom theo từng khách hàng.
                    </Typography>
                </Box>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {/* KPI Cards Section */}
            <Grid container spacing={3} className="animate-fade-in-up delay-50" sx={{ mb: 4 }}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card variant="outlined" sx={{ position: 'relative', overflow: 'hidden' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography color="text.secondary" variant="subtitle2" fontWeight="medium">
                                    Tổng Phải Thu (Nợ Gối Đầu)
                                </Typography>
                                <FontAwesomeIcon icon={faScaleUnbalanced} style={{ color: '#D4A373', fontSize: 20 }} />
                            </Box>
                            <Typography variant="h5" fontWeight="bold" color="error.main">
                                {loading ? '...' : formatCurrency(kpis.totalReceivables)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Tổng nợ hiện tại của tất cả khách hàng
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card variant="outlined">
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography color="text.secondary" variant="subtitle2" fontWeight="medium">
                                    Khách Hàng Còn Nợ
                                </Typography>
                                <FontAwesomeIcon icon={faUserSlash} style={{ color: '#9E3A3A', fontSize: 20 }} />
                            </Box>
                            <Typography variant="h5" fontWeight="bold" color="primary.main">
                                {loading ? '...' : `${kpis.debtorsCount} / ${debtData.length}`}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Số khách hàng chưa hoàn thành thanh toán
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card variant="outlined">
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography color="text.secondary" variant="subtitle2" fontWeight="medium">
                                    Dư Nợ Lớn Nhất
                                </Typography>
                                <FontAwesomeIcon icon={faCoins} style={{ color: '#6D8A96', fontSize: 20 }} />
                            </Box>
                            <Typography variant="h5" fontWeight="bold" sx={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                {loading ? '...' : formatCurrency(kpis.maxDebtAmount)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                Khách nợ: <strong>{kpis.maxDebtorName}</strong>
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card variant="outlined">
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography color="text.secondary" variant="subtitle2" fontWeight="medium">
                                    Tỷ Lệ Thu Hồi Công Nợ
                                </Typography>
                                <FontAwesomeIcon icon={faArrowTrendUp} style={{ color: '#6B8E6B', fontSize: 20 }} />
                            </Box>
                            <Typography variant="h5" fontWeight="bold" color="success.main">
                                {loading ? '...' : `${kpis.recoveryRate.toFixed(1)}%`}
                            </Typography>
                            <Box sx={{ width: '100%', mt: 0.5 }}>
                                <LinearProgress 
                                    variant="determinate" 
                                    value={loading ? 0 : kpis.recoveryRate} 
                                    color="success"
                                    sx={{ height: 6, borderRadius: 3 }}
                                />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Filters Section */}
            <Paper className="animate-fade-in-up delay-100" sx={{ p: 3, borderRadius: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                    <TextField
                        label="Tìm tên hoặc SĐT"
                        variant="outlined"
                        size="small"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setPage(0);
                        }}
                        sx={{ minWidth: 300 }}
                    />
                    <TextField
                        select
                        label="Trạng thái nợ"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value as 'ALL' | 'DEBT' | 'PAID');
                            setPage(0);
                        }}
                        size="small"
                        sx={{ minWidth: 200 }}
                    >
                        <MenuItem value="ALL">Tất cả</MenuItem>
                        <MenuItem value="DEBT">Còn nợ gối đầu</MenuItem>
                        <MenuItem value="PAID">Đã trả hết</MenuItem>
                    </TextField>
                </Box>

                <TableContainer>
                    <Table size="medium">
                        <TableHead>
                            <TableRow>
                                <TableCell><strong>ID</strong></TableCell>
                                <TableCell>
                                    <TableSortLabel
                                        active={orderBy === 'fullName'}
                                        direction={orderBy === 'fullName' ? orderDir : 'asc'}
                                        onClick={() => handleRequestSort('fullName')}
                                        sx={{ fontWeight: 'bold' }}
                                    >
                                        Khách Hàng
                                    </TableSortLabel>
                                </TableCell>
                                <TableCell><strong>Số Điện Thoại</strong></TableCell>
                                <TableCell align="right">
                                    <TableSortLabel
                                        active={orderBy === 'totalBought'}
                                        direction={orderBy === 'totalBought' ? orderDir : 'asc'}
                                        onClick={() => handleRequestSort('totalBought')}
                                        sx={{ fontWeight: 'bold' }}
                                    >
                                        Tổng Đã Mua
                                    </TableSortLabel>
                                </TableCell>
                                <TableCell align="right">
                                    <TableSortLabel
                                        active={orderBy === 'totalPaid'}
                                        direction={orderBy === 'totalPaid' ? orderDir : 'asc'}
                                        onClick={() => handleRequestSort('totalPaid')}
                                        sx={{ fontWeight: 'bold' }}
                                    >
                                        Tổng Đã Trả
                                    </TableSortLabel>
                                </TableCell>
                                <TableCell align="right">
                                    <TableSortLabel
                                        active={orderBy === 'outstandingDebt'}
                                        direction={orderBy === 'outstandingDebt' ? orderDir : 'asc'}
                                        onClick={() => handleRequestSort('outstandingDebt')}
                                        sx={{ fontWeight: 'bold' }}
                                    >
                                        Nợ Gối Đầu
                                    </TableSortLabel>
                                </TableCell>
                                <TableCell align="center"><strong>Trạng Thái</strong></TableCell>
                                <TableCell align="center"><strong>Chi Tiết</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableSkeleton columns={8} rows={rowsPerPage} />
                            ) : filteredAndSortedData.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                                        Không tìm thấy khách hàng phù hợp.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedData.map((item) => (
                                    <TableRow key={item.customerId} hover>
                                        <TableCell>{item.customerId}</TableCell>
                                        <TableCell sx={{ fontWeight: 'medium' }}>{item.fullName}</TableCell>
                                        <TableCell>{item.phoneNumber}</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 'medium' }}>
                                            {formatCurrency(item.totalBought)}
                                        </TableCell>
                                        <TableCell align="right" color="success.main">
                                            {formatCurrency(item.totalPaid)}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 'bold', color: item.outstandingDebt > 0 ? 'error.main' : 'success.main' }}>
                                            {formatCurrency(item.outstandingDebt)}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Chip
                                                label={item.outstandingDebt > 0 ? 'Còn nợ' : 'Hết nợ'}
                                                color={item.outstandingDebt > 0 ? 'warning' : 'success'}
                                                variant="outlined"
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <Tooltip title="Xem lịch sử mua hàng">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => handleViewDetail(item.customerId)}
                                                    size="small"
                                                    sx={{ '&:hover': { bgcolor: 'rgba(194, 107, 91, 0.08)' } }}
                                                >
                                                    <FontAwesomeIcon icon={faEye} />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    rowsPerPageOptions={[5, 10, 15, 25]}
                    component="div"
                    count={filteredAndSortedData.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage="Số hàng mỗi trang:"
                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} của ${count !== -1 ? count : `hơn ${to}`}`}
                />
            </Paper>
        </Box>
    );
};

export default CustomerDebtListPage;
