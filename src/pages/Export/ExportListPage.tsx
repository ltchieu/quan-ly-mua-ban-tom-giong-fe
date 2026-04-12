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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEye, faTrash, faEdit } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { Export } from '../../model/ExportModel';
import { deleteExport, getExports } from '../../service/exportService';

const ExportListPage: React.FC = () => {
    const navigate = useNavigate();
    const [exports, setExports] = useState<Export[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    // Toast state
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    // Dialog state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getExports();
            if (data && Array.isArray(data.exports)) {
                setExports(data.exports);
            } else {
                setExports([]);
            }
        } catch (error) {
            console.error("Failed to load exports", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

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

            <Paper elevation={3} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                <TableContainer>
                    <Table sx={{ minWidth: 650 }} aria-label="simple table">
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
                                    <TableCell colSpan={6} align="center">Đang tải dữ liệu...</TableCell>
                                </TableRow>
                            ) : (!exports || exports.length === 0) ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">Chưa có dữ liệu</TableCell>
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
