import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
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
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEye, faFish } from '@fortawesome/free-solid-svg-icons';

import { ShrimpResponse } from '../../model/ShrimpModel';
import { getShrimpsList } from '../../service/shrimpService';
import useDebounce from '../../hook/useDebounce';

const ShrimpListPage: React.FC = () => {
    const navigate = useNavigate();

    // State
    const [shrimps, setShrimps] = useState<ShrimpResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(15);
    const [totalElements, setTotalElements] = useState<number>(0);

    const [searchName, setSearchName] = useState<string>('');
    const debouncedSearchName = useDebounce(searchName, 500);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    // Fetch data
    const fetchShrimps = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getShrimpsList(page, rowsPerPage, debouncedSearchName);
            setShrimps(data.shrimpList || []);
            setTotalElements(data.totalItems);
        } catch (error) {
            console.error('Failed to fetch shrimps', error);
            setToast({ open: true, message: 'Lỗi tải danh sách tôm giống', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, debouncedSearchName]);

    useEffect(() => {
        fetchShrimps();
    }, [fetchShrimps]);

    // Reset page when search changes
    useEffect(() => {
        setPage(0);
    }, [debouncedSearchName]);

    const handleChangePage = useCallback((_event: unknown, newPage: number) => {
        setPage(newPage);
    }, []);

    const handleChangeRowsPerPage = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    }, []);

    const handleViewDetail = useCallback((id: number) => {
        navigate(`/shrimp/${id}`);
    }, [navigate]);

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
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
                    <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                        Quản lý Tôm Giống
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={() => navigate('/shrimp/new')}
                    sx={{ fontWeight: 'bold' }}
                >
                    Thêm mới
                </Button>
            </Box>

            <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                    <TextField
                        label="Tìm kiếm theo tên tôm"
                        variant="outlined"
                        size="small"
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
                        sx={{ minWidth: 300 }}
                    />
                </Box>

                <TableContainer>
                    <Table size="medium">
                        <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                            <TableRow>
                                <TableCell><strong>ID</strong></TableCell>
                                <TableCell><strong>Tên Tôm Giống</strong></TableCell>
                                <TableCell align="center"><strong>Trạng thái</strong></TableCell>
                                <TableCell align="center"><strong>Hành động</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : shrimps.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        Không tìm thấy loại tôm giống nào.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                shrimps.map((shrimp) => (
                                    <TableRow key={shrimp.id} hover>
                                        <TableCell>{shrimp.id}</TableCell>
                                        <TableCell sx={{ fontWeight: 'medium' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <FontAwesomeIcon icon={faFish} style={{ color: '#0ea5e9', fontSize: 14 }} />
                                                {shrimp.nameShrimp}
                                            </Box>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Chip
                                                label="Đang hoạt động"
                                                size="small"
                                                color="success"
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <IconButton
                                                color="primary"
                                                onClick={() => handleViewDetail(shrimp.id)}
                                                size="small"
                                                sx={{ bgcolor: '#e3f2fd', '&:hover': { bgcolor: '#bbdefb' } }}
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

export default ShrimpListPage;
