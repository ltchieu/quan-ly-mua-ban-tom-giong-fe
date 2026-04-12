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
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEye, faTrash, faEdit } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { Import } from '../../model/ImportModel';
import { deleteImport, getImports } from '../../service/importService';

const ImportListPage: React.FC = () => {
    const navigate = useNavigate();
    const [imports, setImports] = useState<Import[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getImports();
            if (data && Array.isArray(data.imports)) {
                setImports(data.imports);
            } else {
                console.warn("Data received from API is valid pagination object:", data);
                setImports([]);
            }
        } catch (error) {
            console.error("Failed to load imports", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);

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

            <Paper elevation={3} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                <TableContainer>
                    <Table sx={{ minWidth: 650 }} aria-label="simple table">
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
                                    <TableCell colSpan={7} align="center">Đang tải dữ liệu...</TableCell>
                                </TableRow>
                            ) : (!imports || !Array.isArray(imports) || imports.length === 0) ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">Chưa có dữ liệu</TableCell>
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
            </Paper>
            <ConfirmDialog
                open={deleteDialogOpen}
                onClose={handleCancelDelete}
                onConfirm={handleConfirmDelete}
                title="Delete Confirmation"
                content="Do you want to delete this record?"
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
