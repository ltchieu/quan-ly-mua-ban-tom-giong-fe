import React from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Skeleton from '@mui/material/Skeleton';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';

// ── Table Skeleton ───────────────────────────────────────────────────────────
interface TableSkeletonProps {
    columns: number;
    rows?: number;
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({ columns, rows = 5 }) => {
    return (
        <>
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <TableRow key={rowIndex}>
                    {Array.from({ length: columns }).map((_, colIndex) => (
                        <TableCell key={colIndex}>
                            <Skeleton
                                variant="text"
                                width={
                                    colIndex === 0 
                                        ? "30%" 
                                        : colIndex === columns - 1 
                                            ? "45%" 
                                            : "80%"
                                }
                                height={24}
                                animation="wave"
                            />
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </>
    );
};

// ── Detail Page Skeleton ─────────────────────────────────────────────────────
export const DetailPageSkeleton: React.FC = () => {
    return (
        <Box sx={{ p: 3 }}>
            {/* Header Skeleton */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <Skeleton variant="circular" width={40} height={40} animation="wave" />
                <Skeleton variant="text" width={280} height={48} animation="wave" />
            </Box>

            <Grid container spacing={3}>
                {/* Left side: Form/Inputs Skeleton */}
                <Grid size={{ xs: 12, md: 5 }}>
                    <Paper sx={{ p: 4, borderRadius: 2 }}>
                        <Skeleton variant="text" width="60%" height={32} sx={{ mb: 3 }} animation="wave" />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <Skeleton variant="rectangular" height={56} sx={{ borderRadius: 1 }} animation="wave" />
                            <Skeleton variant="rectangular" height={56} sx={{ borderRadius: 1 }} animation="wave" />
                            <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 1 }} animation="wave" />
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, gap: 2 }}>
                            <Skeleton variant="rectangular" width={80} height={36} sx={{ borderRadius: 1 }} animation="wave" />
                            <Skeleton variant="rectangular" width={120} height={36} sx={{ borderRadius: 1 }} animation="wave" />
                        </Box>
                    </Paper>
                </Grid>

                {/* Right side: History/Table Skeleton */}
                <Grid size={{ xs: 12, md: 7 }}>
                    <Paper sx={{ p: 4, borderRadius: 2 }}>
                        <Skeleton variant="text" width="40%" height={32} sx={{ mb: 3 }} animation="wave" />
                        <Skeleton variant="rectangular" height={70} sx={{ mb: 3, borderRadius: 1 }} animation="wave" />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Skeleton variant="rectangular" height={42} sx={{ borderRadius: 1 }} animation="wave" />
                            <Skeleton variant="rectangular" height={42} sx={{ borderRadius: 1 }} animation="wave" />
                            <Skeleton variant="rectangular" height={42} sx={{ borderRadius: 1 }} animation="wave" />
                            <Skeleton variant="rectangular" height={42} sx={{ borderRadius: 1 }} animation="wave" />
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

// ── Dashboard Skeleton ───────────────────────────────────────────────────────
export const DashboardSkeleton: React.FC = () => {
    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Skeleton variant="text" width={320} height={48} animation="wave" />
                <Skeleton variant="rectangular" width={140} height={38} sx={{ borderRadius: 1 }} animation="wave" />
            </Box>

            {/* KPI Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                {Array.from({ length: 4 }).map((_, index) => (
                    <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
                        <Paper sx={{ p: 3, borderRadius: 2 }}>
                            <Skeleton variant="text" width="50%" height={20} sx={{ mb: 1 }} animation="wave" />
                            <Skeleton variant="text" width="80%" height={36} sx={{ mb: 1 }} animation="wave" />
                            <Skeleton variant="text" width="40%" height={16} animation="wave" />
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Main Graphs / Charts Grid */}
            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper sx={{ p: 3, borderRadius: 2, height: 350 }}>
                        <Skeleton variant="text" width="30%" height={28} sx={{ mb: 3 }} animation="wave" />
                        <Skeleton variant="rectangular" height={250} sx={{ borderRadius: 1 }} animation="wave" />
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper sx={{ p: 3, borderRadius: 2, height: 350 }}>
                        <Skeleton variant="text" width="60%" height={28} sx={{ mb: 3 }} animation="wave" />
                        <Skeleton variant="circular" width={180} height={180} sx={{ mx: 'auto', mb: 3 }} animation="wave" />
                        <Skeleton variant="text" width="80%" height={20} sx={{ mx: 'auto' }} animation="wave" />
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};
