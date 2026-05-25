import React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import {
    ResponsiveContainer,
    ComposedChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip as RechartsTooltip,
    Legend,
    Bar,
    Line
} from 'recharts';
import { RevenueByTime } from '../model/StatisticsModel';
import { formatCurrency, formatNumber } from '../utils/format';

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload as RevenueByTime;
        return (
            <Paper
                sx={{
                    p: 1.5,
                    borderRadius: 2,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    minWidth: 200,
                }}
            >
                <Typography variant="subtitle2" fontWeight="bold" color="text.secondary" mb={0.5}>
                    Kỳ báo cáo: {data.period}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">Xuất hàng (Doanh thu):</Typography>
                    <Typography variant="caption" fontWeight="bold" color="success.main">
                        {formatCurrency(data.totalExport)}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">Nhập hàng (Chi phí):</Typography>
                    <Typography variant="caption" fontWeight="bold" color="warning.dark">
                        {formatCurrency(data.totalImport)}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5, pt: 0.5, borderTop: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" fontWeight="bold">Lợi nhuận dự kiến:</Typography>
                    <Typography variant="caption" fontWeight="bold" color="primary.main">
                        {formatCurrency(data.profit)}
                    </Typography>
                </Box>
            </Paper>
        );
    }
    return null;
};

interface RevenueChartProps {
    data: RevenueByTime[];
}

export const RevenueChart: React.FC<RevenueChartProps> = ({ data }) => {
    if (data.length === 0) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 260 }}>
                <Typography color="text.secondary">Không có dữ liệu doanh thu</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                    data={data}
                    margin={{ top: 15, right: 10, left: 10, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(140, 135, 125, 0.15)" vertical={false} />
                    <XAxis
                        dataKey="period"
                        stroke="#8C877D"
                        tickLine={false}
                        axisLine={{ stroke: 'rgba(140, 135, 125, 0.3)' }}
                        style={{ fontSize: 12, fontWeight: 500 }}
                        dy={8}
                    />
                    <YAxis
                        stroke="#8C877D"
                        tickLine={false}
                        axisLine={false}
                        width={60}
                        style={{ fontSize: 11 }}
                        tickFormatter={(val) => {
                            const absVal = Math.abs(val);
                            const sign = val < 0 ? '-' : '';
                            if (absVal >= 1000000000) return `${sign}${(absVal / 1000000000).toFixed(1)}Tỷ`;
                            if (absVal >= 1000000) return `${sign}${(absVal / 1000000).toFixed(0)}Tr`;
                            return formatNumber(val);
                        }}
                    />
                    <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(140, 135, 125, 0.05)' }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                    <Bar dataKey="totalExport" name="Xuất hàng (Doanh thu)" fill="#6B8E6B" radius={[4, 4, 0, 0]} maxBarSize={24} />
                    <Bar dataKey="totalImport" name="Nhập hàng (Chi phí)" fill="#D4A373" radius={[4, 4, 0, 0]} maxBarSize={24} />
                    <Line
                        type="monotone"
                        dataKey="profit"
                        name="Lợi nhuận"
                        stroke="#C26B5B"
                        strokeWidth={3.5}
                        dot={{ r: 4, strokeWidth: 2, fill: '#FFFFFF', stroke: '#C26B5B' }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </Box>
    );
};

export default RevenueChart;
