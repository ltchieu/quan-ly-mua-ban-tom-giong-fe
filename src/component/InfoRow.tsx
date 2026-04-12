import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface InfoRowProps {
    label: string;
    value: React.ReactNode;
}

/**
 * Một dòng thông tin gồm nhãn (trái) và giá trị (phải).
 * value nhận ReactNode nên có thể truyền text hoặc bất kỳ element nào (Chip, Badge...).
 * Box được dùng thay Typography để tránh lỗi nested block-element trong <p>.
 */
const InfoRow: React.FC<InfoRowProps> = ({ label, value }) => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
        <Box sx={{ fontSize: '0.875rem', fontWeight: 500 }}>{value}</Box>
    </Box>
);

export default React.memo(InfoRow);
