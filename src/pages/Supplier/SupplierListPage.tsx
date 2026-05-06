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
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEye, faFilterCircleXmark } from '@fortawesome/free-solid-svg-icons';

import { SupplierApiDto } from '../../model/SupplierModel';
import { getSuppliersPaginated } from '../../service/supplierService';
import useDebounce from '../../hook/useDebounce';

const SupplierListPage: React.FC = () => {
    const navigate = useNavigate();

    // State
    const [suppliers, setSuppliers] = useState<SupplierApiDto[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(15);
    const [totalElements, setTotalElements] = useState<number>(0);

    // Filter
    const [searchName, setSearchName] = useState<string>('');
    const debouncedSearchName = useDebounce(searchName, 500);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const hasActiveFilters = Boolean(searchName);

    // Fetch data
    const fetchSuppliers = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getSuppliersPaginated(page, rowsPerPage, debouncedSearchName);
            if (data) {
                setSuppliers(data.suppliers);
                setTotalElements(data.totalItems);
            } else {
                setSuppliers([]);
                setTotalElements(0);
            }
        } catch (error) {
            console.error('Failed to fetch suppliers', error);
            setToast({ open: true, message: 'Lỗi tải danh sách nhà cung cấp', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, debouncedSearchName]);

    useEffect(() => {
        fetchSuppliers();
    }, [fetchSuppliers]);

    // Reset page when filter changes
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

    const handleClearFilters = useCallback(() => {
        setSearchName('');
        setPage(0);
    }, []);

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Quản lý Nhà cung cấp
                </Typography>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={() => navigate('/supplier/new')}
                    sx={{ fontWeight: 'bold', borderRadius: 2, textTransform: 'none', fontSize: '1rem' }}
                >
                    Thêm mới
                </Button>
            </Box>

            {/* Filter Section */}
            <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <TextField
                        label="Tìm kiếm theo tên"
                        variant="outlined"
                        size="small"
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
                        sx={{ minWidth: 300 }}
                    />
                    {hasActiveFilters && (
                        <Tooltip title="Xóa bộ lọc">
                            <IconButton
                                color="error"
                                onClick={handleClearFilters}
                                size="small"
                                sx={{ bgcolor: '#ffebee', '&:hover': { bgcolor: '#ffcdd2' } }}
                            >
                                <FontAwesomeIcon icon={faFilterCircleXmark} />
                            </IconButton>
                        </Tooltip>
                    )}
                </Box>
            </Paper>

            <Paper elevation={3} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                <TableContainer>
                    <Table size="medium" aria-label="supplier table">
                        <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                            <TableRow>
                                <TableCell><strong>ID</strong></TableCell>
                                <TableCell><strong>Tên Nhà cung cấp</strong></TableCell>
                                <TableCell><strong>Số điện thoại</strong></TableCell>
                                <TableCell><strong>Địa chỉ</strong></TableCell>
                                <TableCell align="center"><strong>Hành động</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : suppliers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        Không tìm thấy nhà cung cấp nào.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                suppliers.map((supplier) => (
                                    <TableRow key={supplier.id} hover>
                                        <TableCell>{supplier.id}</TableCell>
                                        <TableCell sx={{ fontWeight: 'medium' }}>{supplier.nameSupplier}</TableCell>
                                        <TableCell>{supplier.phoneNumber || 'N/A'}</TableCell>
                                        <TableCell>{supplier.address || 'N/A'}</TableCell>
                                        <TableCell align="center">
                                            <IconButton
                                                color="primary"
                                                onClick={() => navigate(`/supplier/${supplier.id}`)}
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

export default SupplierListPage;
