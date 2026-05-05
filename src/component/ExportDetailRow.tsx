import React from 'react';
import Chip from '@mui/material/Chip';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import { ExportDetailResponseItem } from '../model/ExportModel';

interface ExportDetailRowProps {
    item: ExportDetailResponseItem;
    formatCurrency: (amount: number) => string;
}

const ExportDetailRow: React.FC<ExportDetailRowProps> = ({ item, formatCurrency }) => (
    <TableRow sx={{ '&:last-child td': { border: 0 }, '&:hover': { bgcolor: '#fafafa' } }}>
        {/* Lô hàng — lấy từ importDetail.batchName */}
        <TableCell>
            {item.importDetail.batchName || `Lô #${item.importDetail.batchId}`}
        </TableCell>

        {/* Loại tôm + tính chất — lấy từ importDetail */}
        <TableCell>
            {item.importDetail.shrimpName}
            {item.importDetail.attributeName && (
                <Typography component="span" variant="caption" color="text.secondary" ml={0.5}>
                    ({item.importDetail.attributeName})
                </Typography>
            )}
        </TableCell>

        {/* Đơn giá */}
        <TableCell align="right">
            {formatCurrency(item.unitPrice)}
        </TableCell>

        {/* Số lượng xuất thực tế */}
        <TableCell align="right">{item.actualQuantity.toLocaleString()}</TableCell>

        {/* Tỷ lệ hao hụt (%) */}
        <TableCell align="right">
            {item.deductionRate > 0 ? (
                <Typography variant="body2" sx={{ fontWeight: 500, color: 'warning.main' }}>
                    {item.deductionRate}%
                </Typography>
            ) : (
                <Typography variant="body2" color="text.secondary">0%</Typography>
            )}
        </TableCell>

        {/* Số lượng trả lại */}
        <TableCell align="right">
            {item.returnedQuantity > 0 ? (
                <Chip
                    label={item.returnedQuantity.toLocaleString()}
                    size="small"
                    color="warning"
                    variant="outlined"
                />
            ) : (
                <Typography variant="body2" color="text.disabled">0</Typography>
            )}
        </TableCell>

        {/* Thành tiền — dùng totalAmount của từng dòng */}
        <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
            {formatCurrency(item.totalAmount)}
        </TableCell>

        {/* Lý do trả */}
        <TableCell sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
            {item.returnReason || '—'}
        </TableCell>
    </TableRow>
);

export default React.memo(ExportDetailRow);
