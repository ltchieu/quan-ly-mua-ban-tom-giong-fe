import React, { useEffect, useState } from 'react';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlusCircle, faTrash, faSave, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { useNavigate, useParams } from 'react-router-dom';
import { Shrimp, ImportRequest, ImportDetailRequest, Attribute } from '../../model/ImportModel';
import { createImport, getAttributesName, getShrimpsName, getSuppliersName, getImportById, updateImport } from '../../service/importService';
import { SupplierName } from '../../model/SupplierModel';

import useAuth from '../../hook/useAuth';

const ImportCreatePage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const isEditMode = Boolean(id);

    const { auth } = useAuth();
    // Form State
    const [supplierId, setSupplierId] = useState<number | string>('');
    const [importDate, setImportDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [note, setNote] = useState<string>('');
    const [details, setDetails] = useState<ImportDetailRequest[]>([]);

    // Data Source
    const [suppliers, setSuppliers] = useState<SupplierName[]>([]);
    const [shrimps, setShrimps] = useState<Shrimp[]>([]);
    const [attributes, setAttributes] = useState<Attribute[]>([]);

    // Toast notification state
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const showToast = (message: string, severity: 'success' | 'error' | 'warning') => {
        setToast({ open: true, message, severity });
    };

    useEffect(() => {
        const loadInitData = async () => {
            const [supData, shrimpData, attributeData] = await Promise.all([getSuppliersName(), getShrimpsName(), getAttributesName()]);
            setSuppliers(supData);
            setShrimps(shrimpData);
            setAttributes(attributeData);

            if (isEditMode && id) {
                try {
                    const importData = await getImportById(Number(id));
                    if (importData) {
                        setSupplierId(importData.supplierId);
                        setImportDate(new Date(importData.importDate).toISOString().split('T')[0]);
                        // setNote(importData.note || '');

                        const mappedDetails: ImportDetailRequest[] = importData.importDetails.map(d => ({
                            importDetailId: d.importDetailId,
                            importId: Number(id),
                            quantity: d.quantity,
                            price: d.price,
                            shrimpId: d.shrimpId,
                            attributeId: d.attributeId,
                            batchId: d.batchId,
                            batchName: d.batchName
                        }));
                        setDetails(mappedDetails);
                    }
                } catch (error) {
                    console.error("Failed to fetch import details:", error);
                }
            }
        };
        loadInitData();
    }, []);

    const handleAddRow = () => {
        setDetails([...details, { shrimpId: 0, quantity: 1, price: 0, batchName: '', batchId: undefined, importId: isEditMode ? Number(id) : undefined }]);
    };

    const handleRemoveRow = (index: number) => {
        const newDetails = [...details];
        newDetails.splice(index, 1);
        setDetails(newDetails);
    };

    const handleRowChange = (index: number, field: keyof ImportDetailRequest, value: any) => {
        const newDetails = [...details];
        newDetails[index] = { ...newDetails[index], [field]: value };
        // If switching between batchId and batchName, clear the other?
        if (field === 'batchName' && value) {
            const updatedItem = { ...newDetails[index] };
            delete updatedItem.batchId;
            newDetails[index] = updatedItem;
        } else if (field === 'batchId' && value) {
            const updatedItem = { ...newDetails[index] };
            delete updatedItem.batchName;
            newDetails[index] = updatedItem;
        }
        setDetails(newDetails);
    };

    const calculateTotal = () => {
        return details.reduce((sum, item) => sum + ((item.quantity || 0) * (item.price || 0)), 0);
    };

    const handleSubmit = async () => {
        if (!supplierId) {
            showToast("Vui lòng chọn nhà cung cấp", 'warning');
            return;
        }
        if (details.length === 0) {
            showToast("Vui lòng thêm ít nhất 1 sản phẩm", 'warning');
            return;
        }

        // Validate details
        for (const item of details) {
            if (!item.shrimpId || !item.quantity || !item.price) {
                showToast("Vui lòng điền đầy đủ thông tin sản phẩm", 'warning');
                return;
            }
        }

        const newImport: ImportRequest = {
            id: isEditMode ? Number(id) : undefined,
            supplierId: Number(supplierId),
            totalAmount: calculateTotal(),
            paymentStatus: "Chưa thanh toán",
            note: note,
            employeeId: auth?.userId ? Number(auth.userId) : 1,
            importDetails: details
        };

        try {
            if (isEditMode && id) {
                await updateImport(Number(id), newImport);
                showToast("Cập nhật phiếu nhập thành công!", 'success');
            } else {
                await createImport(newImport);
                showToast("Tạo phiếu nhập thành công!", 'success');
            }
            setTimeout(() => navigate('/imports'), 1500);
        } catch (error) {
            console.error(error);
            showToast("Có lỗi xảy ra khi lưu phiếu nhập", 'error');
        }
    };

    return (
        <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Button startIcon={<FontAwesomeIcon icon={faArrowLeft} />} onClick={() => navigate('/imports')} sx={{ mr: 2 }}>
                    Quay lại
                </Button>
                <Typography variant="h4" component="h1" fontWeight="bold">
                    {isEditMode ? `Cập nhật Phiếu Nhập #${id}` : 'Tạo Phiếu Nhập Hàng'}
                </Typography>
            </Box>

            <Paper className="animate-fade-in-up delay-100" elevation={3} sx={{ p: 4, borderRadius: 2 }}>
                <Grid container spacing={3} mb={4}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            select
                            label="Nhà cung cấp"
                            fullWidth
                            value={supplierId}
                            onChange={(e) => setSupplierId(e.target.value)}
                        >
                            {suppliers.map((option) => (
                                <MenuItem key={option.id} value={option.id}>
                                    {option.nameSupplier}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Ngày nhập"
                            type="date"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            value={importDate}
                            onChange={(e) => setImportDate(e.target.value)}
                        />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            label="Ghi chú"
                            multiline
                            rows={2}
                            fullWidth
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                        />
                    </Grid>
                </Grid>

                <Typography variant="h6" gutterBottom sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Chi tiết đơn hàng
                    <Button
                        startIcon={<FontAwesomeIcon icon={faPlusCircle} />}
                        variant="outlined"
                        onClick={handleAddRow}
                        size="small"
                    >
                        Thêm chi tiết nhập hàng
                    </Button>
                </Typography>

                <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell width="30%">Tên loại tôm</TableCell>
                                <TableCell width="30%">Thuộc tính</TableCell>
                                <TableCell width="15%">Số lượng</TableCell>
                                <TableCell width="20%">Đơn giá</TableCell>
                                <TableCell width="10%">Thành tiền</TableCell>
                                <TableCell width="5%"></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {details.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        Chưa có sản phẩm nào
                                    </TableCell>
                                </TableRow>
                            ) : details.map((row, index) => (
                                <TableRow key={index}>
                                    <TableCell>
                                        <TextField
                                            select
                                            size="small"
                                            fullWidth
                                            value={row.shrimpId ?? ''}
                                            onChange={(e) => handleRowChange(index, 'shrimpId', Number(e.target.value))}
                                            placeholder="Chọn tên loại tôm"
                                        >
                                            {shrimps.map((p) => (
                                                <MenuItem key={p.id} value={p.id}>{p.nameShrimp}</MenuItem>
                                            ))}
                                        </TextField>
                                    </TableCell>
                                    <TableCell>
                                        <TextField
                                            select
                                            size="small"
                                            fullWidth
                                            value={row.attributeId ?? ''}
                                            onChange={(e) => handleRowChange(index, 'attributeId', Number(e.target.value))}
                                            placeholder="Chọn thuộc tính tôm"
                                        >
                                            {attributes.map((p) => (
                                                <MenuItem key={p.id} value={p.id}>{p.nameAttribute}</MenuItem>
                                            ))}
                                        </TextField>
                                    </TableCell>
                                    <TableCell>
                                        <TextField
                                            type="number"
                                            size="small"
                                            fullWidth
                                            value={row.quantity}
                                            onChange={(e) => handleRowChange(index, 'quantity', Number(e.target.value))}
                                            inputProps={{ min: 1 }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <TextField
                                            type="number"
                                            size="small"
                                            fullWidth
                                            value={row.price}
                                            onChange={(e) => handleRowChange(index, 'price', Number(e.target.value))}
                                            InputProps={{
                                                endAdornment: <Typography variant="caption" sx={{ ml: 1 }}>VND</Typography>
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography fontWeight="bold">
                                            {new Intl.NumberFormat('vi-VN').format((row.quantity || 0) * (row.price || 0))}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <IconButton color="error" size="small" onClick={() => handleRemoveRow(index)}>
                                            <FontAwesomeIcon icon={faTrash} />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                <Divider sx={{ my: 3 }} />

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
                    <Typography variant="h5">
                        Tổng cộng: <Box component="span" color="primary.main" fontWeight="bold">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(calculateTotal())}
                        </Box>
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 2 }}>
                    <Button variant="outlined" color="inherit" onClick={() => navigate('/imports')}>
                        Hủy bỏ
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        startIcon={<FontAwesomeIcon icon={faSave} />}
                        onClick={handleSubmit}
                    >
                        {isEditMode ? 'Cập nhật' : 'Lưu Phiếu Nhập'}
                    </Button>
                </Box>
            </Paper>

            <Snackbar
                open={toast.open}
                autoHideDuration={4000}
                onClose={() => setToast(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert
                    onClose={() => setToast(prev => ({ ...prev, open: false }))}
                    severity={toast.severity}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {toast.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ImportCreatePage;
