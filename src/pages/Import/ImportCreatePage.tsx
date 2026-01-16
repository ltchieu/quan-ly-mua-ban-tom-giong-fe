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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlusCircle, faTrash, faSave, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { Product, Supplier, ImportDetail } from '../../model/ImportModel';
import { createImport, getProducts, getSuppliers } from '../../service/importService';

const ImportCreatePage: React.FC = () => {
    const navigate = useNavigate();

    // Form State
    const [supplierId, setSupplierId] = useState<number | string>('');
    const [importDate, setImportDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [note, setNote] = useState<string>('');
    const [details, setDetails] = useState<Partial<ImportDetail>[]>([]);

    // Data Source
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(() => {
        const loadInitData = async () => {
            const [supData, prodData] = await Promise.all([getSuppliers(), getProducts()]);
            setSuppliers(supData);
            setProducts(prodData);
        };
        loadInitData();
    }, []);

    const handleAddRow = () => {
        setDetails([...details, { productId: undefined, quantity: 1, price: 0 }]);
    };

    const handleRemoveRow = (index: number) => {
        const newDetails = [...details];
        newDetails.splice(index, 1);
        setDetails(newDetails);
    };

    const handleRowChange = (index: number, field: keyof ImportDetail, value: any) => {
        const newDetails = [...details];
        newDetails[index] = { ...newDetails[index], [field]: value };
        setDetails(newDetails);
    };

    const calculateTotal = () => {
        return details.reduce((sum, item) => sum + ((item.quantity || 0) * (item.price || 0)), 0);
    };

    const handleSubmit = async () => {
        if (!supplierId) {
            alert("Vui lòng chọn nhà cung cấp");
            return;
        }
        if (details.length === 0) {
            alert("Vui lòng thêm ít nhất 1 sản phẩm");
            return;
        }

        // Validate details
        for (const item of details) {
            if (!item.productId || !item.quantity || !item.price) {
                alert("Vui lòng điền đầy đủ thông tin sản phẩm");
                return;
            }
        }

        const newImport = {
            importDate: new Date(importDate).toISOString(),
            supplierId: Number(supplierId),
            totalAmount: calculateTotal(),
            paymentStatus: 'Unpaid' as const, // Default
            note: note,
            details: details as ImportDetail[]
        };

        try {
            await createImport(newImport);
            alert("Tạo phiếu nhập thành công!");
            navigate('/imports');
        } catch (error) {
            console.error(error);
            alert("Có lỗi xảy ra");
        }
    };

    return (
        <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Button startIcon={<FontAwesomeIcon icon={faArrowLeft} />} onClick={() => navigate('/imports')} sx={{ mr: 2 }}>
                    Quay lại
                </Button>
                <Typography variant="h4" component="h1" fontWeight="bold">
                    Tạo Phiếu Nhập Hàng
                </Typography>
            </Box>

            <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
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
                                    {option.name} - {option.phone}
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
                        Thêm sản phẩm
                    </Button>
                </Typography>

                <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                    <Table>
                        <TableHead sx={{ bgcolor: '#fafafa' }}>
                            <TableRow>
                                <TableCell width="40%">Sản phẩm</TableCell>
                                <TableCell width="20%">Số lượng</TableCell>
                                <TableCell width="25%">Đơn giá</TableCell>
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
                                            value={row.productId ?? ''}
                                            onChange={(e) => handleRowChange(index, 'productId', Number(e.target.value))}
                                            placeholder="Chọn sản phẩm"
                                        >
                                            {products.map((p) => (
                                                <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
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
                        Lưu Phiếu Nhập
                    </Button>
                </Box>
            </Paper>
        </Box>
    );
};

export default ImportCreatePage;
