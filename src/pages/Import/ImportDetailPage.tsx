
import React, { useEffect, useState } from 'react';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faPrint } from '@fortawesome/free-solid-svg-icons';
import { useNavigate, useParams } from 'react-router-dom';
import { ImportDetailResponse } from '../../model/ImportModel';
import { getImportById } from '../../service/importService';
import { DetailPageSkeleton } from '../../component/Skeleton/SkeletonLoaders';

const ImportDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [importDetail, setImportDetail] = useState<ImportDetailResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchImportDetail = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const data = await getImportById(Number(id));
                if (data) {
                    setImportDetail(data);
                } else {
                    setError("Không tìm thấy thông tin phiếu nhập");
                }
            } catch (err) {
                console.error("Failed to fetch import details:", err);
                setError("Có lỗi xảy ra khi tải thông tin");
            } finally {
                setLoading(false);
            }
        };

        fetchImportDetail();
    }, [id]);

    if (loading) {
        return <DetailPageSkeleton />;
    }

    if (error || !importDetail) {
        return (
            <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography color="error">{error || "Không tìm thấy dữ liệu"}</Typography>
                <Button startIcon={<FontAwesomeIcon icon={faArrowLeft} />} onClick={() => navigate('/imports')} sx={{ mt: 2 }}>
                    Quay lại danh sách
                </Button>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Button startIcon={<FontAwesomeIcon icon={faArrowLeft} />} onClick={() => navigate('/imports')} sx={{ mr: 2 }}>
                        Quay lại
                    </Button>
                    <Typography variant="h4" component="h1" fontWeight="bold">
                        Chi Tiết Phiếu Nhập #{importDetail.importId}
                    </Typography>
                </Box>
                <Button variant="outlined" startIcon={<FontAwesomeIcon icon={faPrint} />}>
                    In Phiếu
                </Button>
            </Box>

            <Paper className="animate-fade-in-up delay-100" elevation={3} sx={{ p: 4, borderRadius: 2, mb: 4 }}>
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Typography variant="subtitle2" color="text.secondary">Nhà cung cấp</Typography>
                        <Typography variant="body1" fontWeight="bold" fontSize="1.1rem">{importDetail.supplierName}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Typography variant="subtitle2" color="text.secondary">Ngày nhập</Typography>
                        <Typography variant="body1" fontWeight="bold">
                            {new Date(importDetail.importDate).toLocaleDateString('vi-VN')}
                        </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Typography variant="subtitle2" color="text.secondary">Trạng thái thanh toán</Typography>
                        <Chip
                            label={importDetail.paymentStatus}
                            color={importDetail.paymentStatus === 'Đã thanh toán' ? 'success' : 'warning'}
                            size="small"
                            sx={{ mt: 0.5 }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Typography variant="subtitle2" color="text.secondary">Tổng tiền</Typography>
                        <Typography variant="h6" color="primary.main" fontWeight="bold">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(importDetail.totalAmount)}
                        </Typography>
                    </Grid>
                </Grid>
            </Paper>

            <Typography className="animate-fade-in-up delay-150" variant="h6" gutterBottom fontWeight="bold">
                Danh sách sản phẩm nhập
            </Typography>

            <TableContainer className="animate-fade-in-up delay-200" component={Paper} variant="outlined">
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Sản phẩm</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Lô hàng</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Thuộc tính</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Số lượng</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Đơn giá</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Thành tiền</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {importDetail.importDetails.map((item, index) => (
                            <TableRow key={index}>
                                <TableCell>{item.shrimpName}</TableCell>
                                <TableCell>
                                    {item.batchName || `Batch ID: ${item.batchId}`}
                                </TableCell>
                                <TableCell>{item.attributeName || '-'}</TableCell>
                                <TableCell align="right">{item.quantity}</TableCell>
                                <TableCell align="right">
                                    {new Intl.NumberFormat('vi-VN').format(item.price)}
                                </TableCell>
                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                    {new Intl.NumberFormat('vi-VN').format(item.quantity * item.price)}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default ImportDetailPage;
