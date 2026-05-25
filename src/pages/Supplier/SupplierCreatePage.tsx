import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faSave } from '@fortawesome/free-solid-svg-icons';

import { SupplierCreationRequest } from '../../model/SupplierModel';
import { createSupplier } from '../../service/supplierService';

const SupplierCreatePage: React.FC = () => {
    const navigate = useNavigate();

    const [saving, setSaving] = useState<boolean>(false);

    // Form state
    const [fullName, setFullName] = useState<string>('');
    const [phoneNumber, setPhoneNumber] = useState<string>('');
    const [address, setAddress] = useState<string>('');

    // Validation state
    const [touched, setTouched] = useState<boolean>(false);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const handleSave = useCallback(async () => {
        setTouched(true);

        if (!fullName.trim()) {
            setToast({ open: true, message: 'Tên nhà cung cấp không được để trống', severity: 'error' });
            return;
        }

        setSaving(true);
        const payload: SupplierCreationRequest = {
            fullName: fullName.trim(),
            phoneNumber: phoneNumber.trim(),
            address: address.trim(),
        };

        try {
            await createSupplier(payload);
            setToast({ open: true, message: 'Tạo nhà cung cấp thành công', severity: 'success' });
            setTimeout(() => navigate('/supplier'), 1500);
        } catch (error) {
            console.error('Failed to create supplier', error);
            setToast({ open: true, message: 'Lỗi khi tạo nhà cung cấp', severity: 'error' });
        } finally {
            setSaving(false);
        }
    }, [fullName, phoneNumber, address, navigate]);

    return (
        <Box sx={{ p: 3, maxWidth: 700, margin: '0 auto' }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <IconButton onClick={() => navigate('/supplier')}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                </IconButton>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Thêm Nhà cung cấp mới
                </Typography>
            </Box>

            <Paper className="animate-fade-in-up delay-100" sx={{ p: 4, borderRadius: 2 }}>
                <Typography variant="h6" fontWeight="bold" mb={3} color="text.secondary">
                    Thông tin liên hệ
                </Typography>

                <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label="Tên nhà cung cấp"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                            error={touched && !fullName.trim()}
                            helperText={touched && !fullName.trim() ? 'Tên nhà cung cấp là bắt buộc' : ''}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            fullWidth
                            label="Số điện thoại"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label="Địa chỉ"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            multiline
                            rows={3}
                        />
                    </Grid>
                </Grid>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, gap: 2 }}>
                    <Button
                        variant="outlined"
                        color="secondary"
                        onClick={() => navigate('/supplier')}
                        disabled={saving}
                    >
                        Hủy
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <FontAwesomeIcon icon={faSave} />}
                        onClick={handleSave}
                        disabled={saving}
                        sx={{ fontWeight: 'bold', minWidth: 120 }}
                    >
                        {saving ? 'Đang lưu...' : 'Tạo nhà cung cấp'}
                    </Button>
                </Box>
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

export default SupplierCreatePage;
