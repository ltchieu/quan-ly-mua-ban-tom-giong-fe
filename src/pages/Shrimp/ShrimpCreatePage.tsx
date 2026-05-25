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
import { faArrowLeft, faSave, faFish } from '@fortawesome/free-solid-svg-icons';

import { createShrimp } from '../../service/shrimpService';

const ShrimpCreatePage: React.FC = () => {
    const navigate = useNavigate();

    const [saving, setSaving] = useState<boolean>(false);
    const [shrimpName, setShrimpName] = useState<string>('');
    const [touched, setTouched] = useState<boolean>(false);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const handleSave = useCallback(async () => {
        setTouched(true);

        if (!shrimpName.trim()) {
            setToast({ open: true, message: 'Tên tôm giống không được để trống', severity: 'error' });
            return;
        }

        setSaving(true);
        try {
            const result = await createShrimp(shrimpName.trim());
            setToast({
                open: true,
                message: `Tạo thành công: ${result.nameShrimp} (ID: ${result.id})`,
                severity: 'success',
            });
            setTimeout(() => navigate('/shrimp'), 1500);
        } catch (error) {
            console.error('Failed to create shrimp', error);
            setToast({ open: true, message: 'Lỗi khi tạo loại tôm mới', severity: 'error' });
        } finally {
            setSaving(false);
        }
    }, [shrimpName, navigate]);

    return (
        <Box sx={{ p: 3, maxWidth: 700, margin: '0 auto' }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <IconButton onClick={() => navigate('/shrimp')}>
                    <FontAwesomeIcon icon={faArrowLeft} />
                </IconButton>
                <Box
                    sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: '#C26B5B',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: 18,
                    }}
                >
                    <FontAwesomeIcon icon={faFish} />
                </Box>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Thêm Tôm Giống Mới
                </Typography>
            </Box>

            <Paper className="animate-fade-in-up delay-100" sx={{ p: 4, borderRadius: 2 }}>
                <Typography variant="h6" fontWeight="bold" mb={3} color="text.secondary">
                    Thông tin loại tôm
                </Typography>

                <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label="Tên tôm giống"
                            placeholder="VD: Tôm Sú, Tôm Thẻ Chân Trắng..."
                            value={shrimpName}
                            onChange={(e) => setShrimpName(e.target.value)}
                            required
                            error={touched && !shrimpName.trim()}
                            helperText={touched && !shrimpName.trim() ? 'Tên tôm giống là bắt buộc' : ''}
                        />
                    </Grid>
                </Grid>

                <Alert severity="info" sx={{ mt: 3, borderRadius: 2 }}>
                    Tên tôm giống sẽ được gửi trực tiếp đến hệ thống. Hãy đảm bảo tên chính xác và không bị trùng lặp.
                </Alert>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, gap: 2 }}>
                    <Button
                        variant="outlined"
                        color="secondary"
                        onClick={() => navigate('/shrimp')}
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
                        {saving ? 'Đang lưu...' : 'Tạo tôm giống'}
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

export default ShrimpCreatePage;
