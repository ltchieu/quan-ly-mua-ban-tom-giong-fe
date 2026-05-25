import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {
    PieChart,
    Pie,
    Cell,
    Tooltip as RechartsTooltip
} from 'recharts';
import { BatchStatusDistribution } from '../model/StatisticsModel';

interface StatusDonutChartProps {
    data: BatchStatusDistribution[];
}

export const StatusDonutChart: React.FC<StatusDonutChartProps> = ({ data }) => {
    const total = data.reduce((sum, item) => sum + item.total, 0);

    if (total === 0) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                <Typography color="text.secondary">Không có dữ liệu lô hàng</Typography>
            </Box>
        );
    }

    const getColor = (status: string) => {
        switch (status) {
            case 'COMPLETED': return '#6B8E6B'; // Success (green)
            case 'IN_PROGRESS': return '#6D8A96'; // Info (blue)
            case 'CANCELLED': return '#9E3A3A'; // Error (red)
            default: return '#8C877D';
        }
    };

    const getLabel = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'Đã hoàn thành';
            case 'IN_PROGRESS': return 'Đang tiến hành';
            case 'CANCELLED': return 'Đã hủy';
            default: return status;
        }
    };

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: 3, py: 1 }}>
            <Box sx={{ position: 'relative', width: 160, height: 160 }}>
                <PieChart width={160} height={160}>
                    <Pie
                        data={data}
                        dataKey="total"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={2}
                        isAnimationActive={true}
                    >
                        {data.map((item, index) => (
                            <Cell key={index} fill={getColor(item.status)} />
                        ))}
                    </Pie>
                    <RechartsTooltip formatter={(value, name) => [value, getLabel(name as string)]} />
                </PieChart>
                <Box sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    pointerEvents: 'none'
                }}>
                    <Typography variant="h5" fontWeight="bold" color="text.primary">{total}</Typography>
                    <Typography variant="overline" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>Lô hàng</Typography>
                </Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {data.map((item) => (
                    <Box key={item.status} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: getColor(item.status) }} />
                        <Typography variant="body2" color="text.primary">
                            {getLabel(item.status)}: <strong>{item.total}</strong> ({Math.round((item.total / total) * 100)}%)
                        </Typography>
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

export default StatusDonutChart;
