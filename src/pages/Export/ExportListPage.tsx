import React, { useEffect, useState, useCallback } from 'react';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ConfirmDialog from '../../component/ConfirmDialog';
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from "@mui/material/Tooltip";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEye, faTrash, faEdit, faFilterCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { Export } from '../../model/ExportModel';
import { Customer } from '../../model/CustomerModel';
import { deleteExport, getExports } from '../../service/exportService';
import { getCustomers } from '../../service/customerService';
import useDebounce from '../../hook/useDebounce';

const ExportListPage: React.FC = () => {
    const navigate = useNavigate();
    const [exports, setExports] = useState<Export[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    // Pagination
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(15);
    const [totalElements, setTotalElements] = useState<number>(0);

    // Filter states
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    // Customer list for combobox
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [customersLoading, setCustomersLoading] = useState<boolean>(false);

    // Debounce filter values
    const debouncedStartDate = useDebounce(startDate, 500);
    const debouncedEndDate = useDebounce(endDate, 500);
    const debouncedCustomerId = useDebounce(selectedCustomer?.customerId ?? null, 500);

    // Toast state
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    // Dialog state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    // Load customer list for combobox
    useEffect(() => {
        const loadCustomers = async () => {
            setCustomersLoading(true);
            try {
                const data = await getCustomers();
                setCustomers(data);
            } catch (error) {
                console.error("Failed to load customers", error);
            } finally {
                setCustomersLoading(false);
            }
        };
        loadCustomers();
    }, []);

    // Build ISO datetime string from date input
    const toISOStart = (dateStr: string) => dateStr ? `${dateStr}T00:00:00` : undefined;
    const toISOEnd = (dateStr: string) => dateStr ? `${dateStr}T23:59:59` : undefined;

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getExports(
                page,
                rowsPerPage,
                toISOStart(debouncedStartDate),
                toISOEnd(debouncedEndDate),
                debouncedCustomerId,
            );
            if (data && Array.isArray(data.exports)) {
                setExports(data.exports);
                setTotalElements(data.totalItems);
            } else {
                setExports([]);
                setTotalElements(0);
            }
        } catch (error) {
            console.error("Failed to load exports", error);
            setToast({ open: true, message: 'Lỗi tải danh sách xuất hàng', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, debouncedStartDate, debouncedEndDate, debouncedCustomerId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Reset page to 0 when filters change
    useEffect(() => {
        setPage(0);
    }, [debouncedStartDate, debouncedEndDate, debouncedCustomerId]);

    const handleChangePage = useCallback((_event: unknown, newPage: number) => {
        setPage(newPage);
    }, []);

    const handleChangeRowsPerPage = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    }, []);

    const handleClearFilters = useCallback(() => {
        setStartDate('');
        setEndDate('');
        setSelectedCustomer(null);
        setPage(0);
    }, []);

    const hasActiveFilters = startDate || endDate || selectedCustomer;

    const handleCloseToast = useCallback(() => {
        setToast(prev => ({ ...prev, open: false }));
    }, []);

    const handleDeleteInitiate = useCallback((id: number) => {
        setDeleteId(id);
        setDeleteDialogOpen(true);
    }, []);

    const handleCloseDeleteDialog = useCallback(() => {
        setDeleteDialogOpen(false);
        setDeleteId(null);
    }, []);

    const handleConfirmDelete = useCallback(async () => {
        if (deleteId !== null) {
            try {
                await deleteExport(deleteId);
                setToast({ open: true, message: 'Xóa xuất hàng thành công', severity: 'success' });
                loadData();
            } catch (error) {
                console.error("Failed to delete export", error);
                setToast({ open: true, message: 'Xóa xuất hàng thất bại', severity: 'error' });
            } finally {
                handleCloseDeleteDialog();
            }
        }
    }, [deleteId, loadData, handleCloseDeleteDialog]);

    const handleCancelDelete = useCallback(() => {
        setToast({ open: true, message: 'Đã hủy xóa bản ghi', severity: 'warning' });
        handleCloseDeleteDialog();
    }, [handleCloseDeleteDialog]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('vi-VN');
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Quản lý Xuất hàng
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={() => navigate('/exports/new')}
                    sx={{ borderRadius: 2, textTransform: 'none', fontSize: '1rem' }}
                >
                    Xuất hàng mới
                </Button>
            </Box>

            {/* Filter Section */}
            <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                    <TextField
                        label="Từ ngày"
                        type="date"
                        size="small"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        slotProps={{ inputLabel: { shrink: true } }}
                        sx={{ minWidth: 180 }}
                    />
                    <TextField
                        label="Đến ngày"
                        type="date"
                        size="small"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        slotProps={{ inputLabel: { shrink: true } }}
                        sx={{ minWidth: 180 }}
                    />
                    <Autocomplete
                        options={customers}
                        getOptionLabel={(option) => option.fullName}
                        value={selectedCustomer}
                        onChange={(_event, newValue) => setSelectedCustomer(newValue)}
                        loading={customersLoading}
                        isOptionEqualToValue={(option, value) => option.customerId === value.customerId}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Khách hàng"
                                size="small"
                                slotProps={{
                                    input: {
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {customersLoading ? <CircularProgress color="inherit" size={20} /> : null}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    },
                                }}
                            />
                        )}
                        sx={{ minWidth: 250 }}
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
                    <Table sx={{ minWidth: 650 }} aria-label="export table">
                        <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                            <TableRow>
                                <TableCell><strong>ID</strong></TableCell>
                                <TableCell><strong>Ngày xuất</strong></TableCell>
                                <TableCell><strong>Khách hàng</strong></TableCell>
                                <TableCell align="right"><strong>Tổng tiền</strong></TableCell>
                                <TableCell align="center"><strong>Thanh toán</strong></TableCell>
                                <TableCell align="center"><strong>Hành động</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : (!exports || exports.length === 0) ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        Không tìm thấy dữ liệu xuất hàng.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                exports.map((row) => (
                                    <TableRow
                                        key={row.exportId}
                                        sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f9f9f9' } }}
                                    >
                                        <TableCell component="th" scope="row">#{row.exportId}</TableCell>
                                        <TableCell>{formatDate(row.exportDate)}</TableCell>
                                        <TableCell>{row.customerName}</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                            {formatCurrency(row.totalAmount)}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Chip
                                                label={row.paymentMethod}
                                                color="default"
                                                size="small"
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <Box display="flex" justifyContent="center" gap={1}>
                                                <IconButton color="info" size="small" onClick={() => navigate(`/exports/${row.exportId}`)}>
                                                    <FontAwesomeIcon icon={faEye} />
                                                </IconButton>

                                                <IconButton color="warning" size="small" onClick={() => navigate(`/exports/${row.exportId}`)}>
                                                    <FontAwesomeIcon icon={faEdit} />
                                                </IconButton>

                                                <IconButton color="error" size="small" onClick={() => handleDeleteInitiate(row.exportId)}>
                                                    <FontAwesomeIcon icon={faTrash} />
                                                </IconButton>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                )))}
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
                open={deleteDialogOpen}
                onClose={handleCancelDelete}
                onConfirm={handleConfirmDelete}
                title="Xác nhận xóa"
                content="Bạn có chắc chắn muốn xóa đơn xuất hàng này không?"
            />

            <Snackbar
                open={toast.open}
                autoHideDuration={4000}
                onClose={handleCloseToast}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%' }}>
                    {toast.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ExportListPage;
