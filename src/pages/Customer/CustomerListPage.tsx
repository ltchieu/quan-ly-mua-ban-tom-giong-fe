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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEye } from '@fortawesome/free-solid-svg-icons';
import IconButton from '@mui/material/IconButton';

import { CustomerApiDto } from '../../model/CustomerModel';
import { getCustomersPaginated } from '../../service/customerService';
import useDebounce from '../../hook/useDebounce';

const CustomerListPage: React.FC = () => {
    const navigate = useNavigate();

    // State
    const [customers, setCustomers] = useState<CustomerApiDto[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(15);
    const [totalElements, setTotalElements] = useState<number>(0);

    const [searchName, setSearchName] = useState<string>('');
    // Debounce search input to avoid API calls on every keystroke (500ms delay)
    const debouncedSearchName = useDebounce(searchName, 500);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    // Fetch data function
    const fetchCustomers = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getCustomersPaginated(page, rowsPerPage, debouncedSearchName);
            if (data) {
                setCustomers(data.customers);
                setTotalElements(data.totalElements);
            } else {
                setCustomers([]);
                setTotalElements(0);
            }
        } catch (error) {
            console.error('Failed to fetch customers', error);
            setToast({ open: true, message: 'Lỗi tải danh sách khách hàng', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, debouncedSearchName]);

    // Effect to trigger fetch when dependencies change
    useEffect(() => {
        fetchCustomers();
    }, [fetchCustomers]);

    // Reset page to 0 when search term changes
    useEffect(() => {
        setPage(0);
    }, [debouncedSearchName]);

    const handleChangePage = useCallback((event: unknown, newPage: number) => {
        setPage(newPage);
    }, []);

    const handleChangeRowsPerPage = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    }, []);

    const handleViewDetail = useCallback((id: number) => {
        navigate(`/customer/${id}`);
    }, [navigate]);

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Quản lý Khách hàng
                </Typography>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={() => navigate('/customer/new')}
                    sx={{ fontWeight: 'bold' }}
                >
                    Thêm mới
                </Button>
            </Box>

            <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                    <TextField
                        label="Tìm kiếm theo tên"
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
                                <TableCell><strong>Tên Khách hàng</strong></TableCell>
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
                            ) : customers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        Không tìm thấy khách hàng nào.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                customers.map((customer) => (
                                    <TableRow key={customer.customerId} hover>
                                        <TableCell>{customer.customerId}</TableCell>
                                        <TableCell sx={{ fontWeight: 'medium' }}>{customer.fullName}</TableCell>
                                        <TableCell>{customer.phoneNumber || 'N/A'}</TableCell>
                                        <TableCell>{customer.address || 'N/A'}</TableCell>
                                        <TableCell align="center">
                                            <IconButton
                                                color="primary"
                                                onClick={() => handleViewDetail(customer.customerId)}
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

export default CustomerListPage;
