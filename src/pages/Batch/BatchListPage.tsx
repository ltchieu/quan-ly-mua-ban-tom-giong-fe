import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faBan } from '@fortawesome/free-solid-svg-icons';

import { BatchApiDto } from '../../model/BatchModel';
import { getBatchListPaginated, cancelBatchStatus } from '../../service/batchService';
import ConfirmDialog from '../../component/ConfirmDialog';

const getStatusColor = (status: string) => {
    switch (status) {
        case 'IN_PROGRESS': return 'info';
        case 'COMPLETED': return 'success';
        case 'CANCELLED': return 'default';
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

const BatchListPage: React.FC = () => {
    const navigate = useNavigate();

    const [batches, setBatches] = useState<BatchApiDto[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(15);
    const [totalElements, setTotalElements] = useState<number>(0);

    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);

    const fetchBatches = useCallback(async () => {
        setLoading(true);
        try {
            let formattedStartDate = startDate ? `${startDate}T00:00:00` : undefined;
            let formattedEndDate = endDate ? `${endDate}T23:59:59` : undefined;
            
            const data = await getBatchListPaginated(page, rowsPerPage, formattedStartDate, formattedEndDate);
            if (data) {
                setBatches(data.batchList);
                setTotalElements(data.totalItems);
            } else {
                setBatches([]);
                setTotalElements(0);
            }
        } catch (error) {
            console.error('Failed to fetch batches', error);
            setToast({ open: true, message: 'Lỗi tải danh sách lô hàng', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, startDate, endDate]);

    useEffect(() => {
        fetchBatches();
    }, [fetchBatches]);

    useEffect(() => {
        setPage(0);
    }, [startDate, endDate]);

    const handleChangePage = useCallback((event: unknown, newPage: number) => {
        setPage(newPage);
    }, []);

    const handleChangeRowsPerPage = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    }, []);

    const handleViewDetail = useCallback((id: number) => {
        navigate(`/batch/${id}`);
    }, [navigate]);

    const openCancelConfirm = (id: number) => {
        setSelectedBatchId(id);
        setConfirmOpen(true);
    };

    const handleCancelBatch = async () => {
        if (selectedBatchId !== null) {
            try {
                const success = await cancelBatchStatus(selectedBatchId);
                if (success) {
                    setToast({ open: true, message: 'Đã hủy lô hàng thành công!', severity: 'success' });
                    fetchBatches();
                } else {
                    setToast({ open: true, message: 'Lỗi khi hủy lô hàng', severity: 'error' });
                }
            } catch (error) {
                setToast({ open: true, message: 'Lỗi khi hủy lô hàng', severity: 'error' });
            } finally {
                setConfirmOpen(false);
                setSelectedBatchId(null);
            }
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Quản lý Lô Hàng
                </Typography>
            </Box>

            <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
                    <TextField
                        label="Từ ngày"
                        type="date"
                        variant="outlined"
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                    <Typography sx={{ color: 'text.secondary' }}>-</Typography>
                    <TextField
                        label="Đến ngày"
                        type="date"
                        variant="outlined"
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </Box>

                <TableContainer>
                    <Table size="medium">
                        <TableHead>
                            <TableRow>
                                <TableCell><strong>ID</strong></TableCell>
                                <TableCell><strong>Tên Lô Hàng</strong></TableCell>
                                <TableCell><strong>Ngày tạo</strong></TableCell>
                                <TableCell><strong>Trạng thái</strong></TableCell>
                                <TableCell align="center"><strong>Công cụ</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : batches.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        Không tìm thấy lô hàng nào.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                batches.map((batch) => (
                                    <TableRow key={batch.id} hover>
                                        <TableCell>{batch.id}</TableCell>
                                        <TableCell sx={{ fontWeight: 'medium' }}>{batch.batchName}</TableCell>
                                        <TableCell>
                                            {batch.createdDate ? new Date(batch.createdDate).toLocaleString('vi-VN') : 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            <Chip label={getStatusLabel(batch.status)} color={getStatusColor(batch.status) as any} size="small" />
                                        </TableCell>
                                        <TableCell align="center">
                                            <Tooltip title="Xem chi tiết">
                                                <IconButton
                                                    color="info"
                                                    onClick={() => handleViewDetail(batch.id)}
                                                    size="small"
                                                    sx={{ mr: 1 }}
                                                >
                                                    <FontAwesomeIcon icon={faEye} />
                                                </IconButton>
                                            </Tooltip>
                                            {batch.status !== 'CANCELLED' && (
                                                <Tooltip title="Hủy lô hàng">
                                                    <IconButton
                                                        color="error"
                                                        onClick={() => openCancelConfirm(batch.id)}
                                                        size="small"
                                                        sx={{ '&:hover': { bgcolor: 'rgba(176, 91, 90, 0.08)' } }}
                                                    >
                                                        <FontAwesomeIcon icon={faBan} />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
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
                    count={totalElements}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage="Số hàng mỗi trang:"
                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} của ${count !== -1 ? count : `hơn ${to}`}`}
                />
            </Paper>

            <ConfirmDialog 
                open={confirmOpen}
                title="Xác nhận hủy"
                content="Bạn có chắc chắn muốn hủy lô hàng này không? Hành động này không thể hoàn tác."
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleCancelBatch}
            />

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

export default BatchListPage;
