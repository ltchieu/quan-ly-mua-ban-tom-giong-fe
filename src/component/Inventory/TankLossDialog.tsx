import React, { useState, useEffect, useCallback } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    Typography,
    CircularProgress,
    Divider,
    Alert
} from '@mui/material';
import { updateInventoryLoss } from '../../service/inventoryService';

interface TankLossDialogProps {
    open: boolean;
    onClose: () => void;
    inventoryId: number | null;
    batchName: string;
    shrimpName: string;
    attributeName: string;
    currentStock: number;
    onSuccess: () => void;
}

export const TankLossDialog: React.FC<TankLossDialogProps> = ({
    open,
    onClose,
    inventoryId,
    batchName,
    shrimpName,
    attributeName,
    currentStock,
    onSuccess
}) => {
    const [lossQuantity, setLossQuantity] = useState<number | ''>('');
    const [reason, setReason] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Reset state on open/close
    useEffect(() => {
        if (open) {
            setLossQuantity('');
            setReason(`Kiểm tra hàng ngày: vớt tôm chết từ bể thuộc lô ${batchName}`);
            setError(null);
            setLoading(false);
        }
    }, [open, batchName]);

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (inventoryId === null) return;
        
        if (lossQuantity === '' || Number(lossQuantity) <= 0) {
            setError('Số lượng hao hụt phải lớn hơn 0');
            return;
        }

        if (Number(lossQuantity) > currentStock) {
            setError(`Số lượng hao hụt không được vượt quá số lượng tồn kho hiện tại (${currentStock.toLocaleString()})`);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const result = await updateInventoryLoss(inventoryId, {
                lossQuantity: Number(lossQuantity),
                reason: reason.trim()
            });
            if (result) {
                onSuccess();
                onClose();
            } else {
                setError('Không thể cập nhật hao hụt bể chứa. Vui lòng thử lại.');
            }
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || 'Có lỗi xảy ra khi gọi API cập nhật hao hụt.');
        } finally {
            setLoading(false);
        }
    }, [inventoryId, lossQuantity, currentStock, reason, onSuccess, onClose]);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 'bold', color: 'primary.main', pb: 1 }}>
                Báo Hao Hụt Bể Chứa
            </DialogTitle>
            <Divider />
            <form onSubmit={handleSubmit}>
                <DialogContent sx={{ py: 2 }}>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <Box sx={{ mb: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography color="text.secondary" variant="body2">Lô hàng:</Typography>
                            <Typography fontWeight="bold" variant="body2">{batchName}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography color="text.secondary" variant="body2">Loại tôm:</Typography>
                            <Typography fontWeight="bold" variant="body2">{shrimpName} ({attributeName})</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography color="text.secondary" variant="body2">Tồn kho hiện tại:</Typography>
                            <Typography fontWeight="bold" color="primary.main" variant="body2">
                                {currentStock.toLocaleString()} con
                            </Typography>
                        </Box>
                    </Box>

                    <TextField
                        autoFocus
                        margin="dense"
                        label="Số lượng tôm hao hụt / chết"
                        type="number"
                        fullWidth
                        variant="outlined"
                        value={lossQuantity}
                        onChange={(e) => setLossQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                        disabled={loading}
                        required
                        inputProps={{ min: 1, max: currentStock }}
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        margin="dense"
                        label="Lý do hao hụt"
                        type="text"
                        fullWidth
                        variant="outlined"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        disabled={loading}
                        multiline
                        rows={2}
                        required
                    />
                </DialogContent>
                <Divider />
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={onClose} disabled={loading} color="secondary">
                        Hủy
                    </Button>
                    <Button
                        type="submit"
                        disabled={loading}
                        variant="contained"
                        color="primary"
                        sx={{ minWidth: 100 }}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Cập nhật'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};
