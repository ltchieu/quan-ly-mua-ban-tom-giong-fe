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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEye, faTrash, faEdit, faFilterCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { Import } from '../../model/ImportModel';
import { SupplierName } from '../../model/SupplierModel';
import { deleteImport, getImports, getSuppliersName } from '../../service/importService';
import useDebounce from '../../hook/useDebounce';
import Tooltip from "@mui/material/Tooltip";

const ImportListPage: React.FC = () => {
    const navigate = useNavigate();
    const [imports, setImports] = useState<Import[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    // Pagination
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(15);
    const [totalElements, setTotalElements] = useState<number>(0);

    // Filter states
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [selectedSupplier, setSelectedSupplier] = useState<SupplierName | null>(null);

    // Supplier list for combobox
    const [suppliers, setSuppliers] = useState<SupplierName[]>([]);
    const [suppliersLoading, setSuppliersLoading] = useState<boolean>(false);

    // Debounce filter values to avoid excessive API calls
    const debouncedStartDate = useDebounce(startDate, 500);
    const debouncedEndDate = useDebounce(endDate, 500);
    const debouncedSupplierId = useDebounce(selectedSupplier?.id ?? null, 500);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    // Load supplier list for combobox
    useEffect(() => {
        const loadSuppliers = async () => {
            setSuppliersLoading(true);
            try {
                const data = await getSuppliersName();
                setSuppliers(data);
            } catch (error) {
                console.error("Failed to load suppliers", error);
            } finally {
                setSuppliersLoading(false);
            }
        };
        loadSuppliers();
    }, []);

    // Build ISO datetime string from date input (yyyy-MM-dd -> yyyy-MM-ddT00:00:00 or T23:59:59)
    const toISOStart = (dateStr: string) => dateStr ? `${dateStr}T00:00:00` : undefined;
    const toISOEnd = (dateStr: string) => dateStr ? `${dateStr}T23:59:59` : undefined;

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getImports(
                page,
                rowsPerPage,
                toISOStart(debouncedStartDate),
                toISOEnd(debouncedEndDate),
                debouncedSupplierId,
            );
            if (data && Array.isArray(data.imports)) {
                setImports(data.imports);
                setTotalElements(data.totalItems);
            } else {
                setImports([]);
                setTotalElements(0);
            }
        } catch (error) {
            console.error("Failed to load imports", error);
            setToast({ open: true, message: 'Lỗi tải danh sách nhập hàng', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, debouncedStartDate, debouncedEndDate, debouncedSupplierId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Reset page to 0 when filters change
    useEffect(() => {
        setPage(0);
    }, [debouncedStartDate, debouncedEndDate, debouncedSupplierId]);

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
        setSelectedSupplier(null);
        setPage(0);
    }, []);

    const hasActiveFilters = startDate || endDate || selectedSupplier;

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
                await deleteImport(deleteId);
                setToast({ open: true, message: 'Xóa nhập hàng thành công', severity: 'success' });
                loadData();
            } catch (error) {
                console.error("Failed to delete import", error);
                setToast({ open: true, message: 'Xóa nhập hàng thất bại', severity: 'error' });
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

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Đã thanh toán': return 'success';
            case 'Chưa thanh toán': return 'error';
            default: return 'default';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'Đã thanh toán': return 'Đã thanh toán';
            case 'Chưa thanh toán': return 'Chưa thanh toán';
            default: return status;
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Quản lý Nhập hàng
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={() => navigate('/imports/new')}
                    sx={{ borderRadius: 2, textTransform: 'none', fontSize: '1rem' }}
                >
                    Nhập hàng mới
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
                        options={suppliers}
                        getOptionLabel={(option) => option.nameSupplier}
                        value={selectedSupplier}
                        onChange={(_event, newValue) => setSelectedSupplier(newValue)}
                        loading={suppliersLoading}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Nhà cung cấp"
                                size="small"
                                slotProps={{
                                    input: {
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {suppliersLoading ? <CircularProgress color="inherit" size={20} /> : null}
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
                    <Table sx={{ minWidth: 650 }} aria-label="import table">
                        <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                            <TableRow>
                                <TableCell><strong>ID</strong></TableCell>
                                <TableCell><strong>Ngày nhập</strong></TableCell>
                                <TableCell><strong>Nhà cung cấp</strong></TableCell>
                                <TableCell align="right"><strong>Tổng tiền</strong></TableCell>
                                <TableCell align="center"><strong>Trạng thái</strong></TableCell>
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
                            ) : (!imports || !Array.isArray(imports) || imports.length === 0) ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        Không tìm thấy dữ liệu nhập hàng.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                imports.map((row) => (
                                    <TableRow
                                        key={row.id}
                                        sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: '#f9f9f9' } }}
                                    >
                                        <TableCell component="th" scope="row">#{row.id}</TableCell>
                                        <TableCell>{formatDate(row.importDate)}</TableCell>
                                        <TableCell>{row.supplierName}</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                            {formatCurrency(row.totalAmount)}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Chip
                                                label={getStatusLabel(row.paymentStatus)}
                                                color={getStatusColor(row.paymentStatus) as any}
                                                size="small"
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <Box display="flex" justifyContent="center" gap={1}>
                                                <IconButton color="info" size="small" onClick={() => navigate(`/imports/${row.id}`)}>
                                                    <FontAwesomeIcon icon={faEye} />
                                                </IconButton>

                                                <IconButton color="warning" size="small" onClick={() => navigate(`/imports/${row.id}/edit`)}>
                                                    <FontAwesomeIcon icon={faEdit} />
                                                </IconButton>

                                                <IconButton color="error" size="small" onClick={() => handleDeleteInitiate(row.id)}>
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
                content="Bạn có chắc chắn muốn xóa đơn nhập hàng này không?"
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

export default ImportListPage;
