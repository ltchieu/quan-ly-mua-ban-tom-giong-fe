import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Paper,
    Typography,
    Grid,
    CircularProgress,
    Button,
    Divider,
    Card,
    CardContent,
    Snackbar,
    Alert
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { DetailPageSkeleton } from '../../component/Skeleton/SkeletonLoaders';

import { InventoryDetailDto } from '../../model/InventoryModel';
import { getInventoryDetail } from '../../service/inventoryService';
import { TankLossDialog } from '../../component/Inventory/TankLossDialog';


const InventoryDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [inventory, setInventory] = useState<InventoryDetailDto | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [lossDialogOpen, setLossDialogOpen] = useState<boolean>(false);
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const fetchDetail = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        try {
            const data = await getInventoryDetail(Number(id));
            setInventory(data);
        } catch (error) {
            console.error("Lỗi khi tải chi tiết tồn kho:", error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchDetail();
    }, [fetchDetail]);

    const handleLossSuccess = useCallback(() => {
        setToast({ open: true, message: 'Cập nhật hao hụt bể chứa thành công', severity: 'success' });
        fetchDetail();
    }, [fetchDetail]);


    if (loading) {
        return <DetailPageSkeleton />;
    }

    if (!inventory) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography color="error">Không tìm thấy thông tin tồn kho.</Typography>
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/inventories')} sx={{ mt: 2 }}>
                    Quay lại
                </Button>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3, maxWidth: 1000, margin: '0 auto' }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Button
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate('/inventories')}
                        sx={{ color: 'text.secondary', mr: 2 }}
                    >
                        Danh sách
                    </Button>
                    <Typography variant="h4" fontWeight="bold" color="primary">
                        Chi tiết Tồn Kho #{inventory.id}
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    color="warning"
                    onClick={() => setLossDialogOpen(true)}
                    sx={{ fontWeight: 'bold' }}
                >
                    Báo hao hụt bể ⚡
                </Button>
            </Box>


            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper className="animate-fade-in-up delay-100" sx={{ p: 3, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" mb={2}>Thông tin chung</Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">Lô Hàng:</Typography>
                                <Typography fontWeight="medium">{inventory.batch?.batchName || 'N/A'}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">Loại Tôm:</Typography>
                                <Typography fontWeight="medium">{inventory.shrimpName}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">Thuộc Tính:</Typography>
                                <Typography fontWeight="medium">{inventory.attributeName}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">Cập nhật lần cuối:</Typography>
                                <Typography fontWeight="medium">
                                    {inventory.updatedAt ? new Date(inventory.updatedAt).toLocaleString('vi-VN') : 'N/A'}
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper className="animate-fade-in-up delay-150" sx={{ p: 3, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" mb={2}>Số lượng (Thống kê)</Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 6 }}>
                                <Card variant="outlined" sx={{ bgcolor: 'rgba(255, 255, 255, 0.5)' }}>
                                    <CardContent sx={{ pb: '16px !important' }}>
                                        <Typography color="text.secondary" variant="body2">Tồn Kho Hiện Tại</Typography>
                                        <Typography variant="h5" fontWeight="bold" color="primary">
                                            {inventory.stockQuantity.toLocaleString()}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <Card variant="outlined" sx={{ bgcolor: 'rgba(255, 255, 255, 0.5)' }}>
                                    <CardContent sx={{ pb: '16px !important' }}>
                                        <Typography color="text.secondary" variant="body2">Số Lượng Nhập</Typography>
                                        <Typography variant="h5" fontWeight="bold">
                                            {inventory.importQuantity.toLocaleString()}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <Card variant="outlined" sx={{ bgcolor: 'rgba(255, 255, 255, 0.5)' }}>
                                    <CardContent sx={{ pb: '16px !important' }}>
                                        <Typography color="text.secondary" variant="body2">Số Lượng Xuất</Typography>
                                        <Typography variant="h5" fontWeight="bold">
                                            {inventory.exportedQuantity.toLocaleString()}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <Card variant="outlined" sx={{ bgcolor: 'rgba(255, 255, 255, 0.5)' }}>
                                    <CardContent sx={{ pb: '16px !important' }}>
                                        <Typography color="text.secondary" variant="body2">Hoàn Trả / Hao Hụt</Typography>
                                        <Typography variant="body1" fontWeight="medium">
                                            {inventory.returnedQuantity.toLocaleString()} / {inventory.deadOrLostQuantity.toLocaleString()}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                <Grid size={{ xs: 12 }}>
                    <Paper className="animate-fade-in-up delay-200" sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight="bold" mb={2}>Thông tin Giá trị</Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">Giá Nhập (đơn vị):</Typography>
                                <Typography fontWeight="medium">{inventory.price?.importPrice?.toLocaleString() || 0} VND</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">Tổng Chi Phí Nhập:</Typography>
                                <Typography fontWeight="medium">{inventory.price?.totalImportCost?.toLocaleString() || 0} VND</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">Giá Trị Ước Tính (Tồn kho):</Typography>
                                <Typography fontWeight="bold" color="primary">{inventory.price?.estimatedValue?.toLocaleString() || 0} VND</Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            <TankLossDialog
                open={lossDialogOpen}
                onClose={() => setLossDialogOpen(false)}
                inventoryId={inventory.id}
                batchName={inventory.batch?.batchName || ''}
                shrimpName={inventory.shrimpName || ''}
                attributeName={inventory.attributeName || ''}
                currentStock={inventory.stockQuantity || 0}
                onSuccess={handleLossSuccess}
            />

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


export default InventoryDetailPage;
