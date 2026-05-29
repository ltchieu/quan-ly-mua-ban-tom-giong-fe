import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Autocomplete from '@mui/material/Autocomplete';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faFilterCircleXmark, faSkull } from '@fortawesome/free-solid-svg-icons';

import { InventoryListDto } from '../../model/InventoryModel';
import { getInventoriesPaginated } from '../../service/inventoryService';
import { Batch } from '../../model/BatchModel';
import { Shrimp, Attribute } from '../../model/ImportModel';
import { TableSkeleton } from '../../component/Skeleton/SkeletonLoaders';
import { getBatches } from '../../service/batchService';
import { getShrimpsName, getAttributesName } from '../../service/importService';
import { TankLossDialog } from '../../component/Inventory/TankLossDialog';


const InventoryListPage: React.FC = () => {
    const navigate = useNavigate();

    const [inventories, setInventories] = useState<InventoryListDto[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(15);
    const [totalElements, setTotalElements] = useState<number>(0);

    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');

    // Tank Loss state and handlers
    const [lossDialogOpen, setLossDialogOpen] = useState<boolean>(false);
    const [selectedLossInv, setSelectedLossInv] = useState<InventoryListDto | null>(null);

    const handleOpenLossDialog = useCallback((inv: InventoryListDto) => {
        setSelectedLossInv(inv);
        setLossDialogOpen(true);
    }, []);


    const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
    const [selectedShrimp, setSelectedShrimp] = useState<Shrimp | null>(null);
    const [selectedAttribute, setSelectedAttribute] = useState<Attribute | null>(null);

    const [batches, setBatches] = useState<Batch[]>([]);
    const [shrimps, setShrimps] = useState<Shrimp[]>([]);
    const [attributes, setAttributes] = useState<Attribute[]>([]);

    useEffect(() => {
        const loadFilterOptions = async () => {
            try {
                const [batchData, shrimpData, attributeData] = await Promise.all([
                    getBatches(),
                    getShrimpsName(),
                    getAttributesName()
                ]);
                setBatches(batchData || []);
                setShrimps(shrimpData || []);
                setAttributes(attributeData || []);
            } catch (error) {
                console.error("Failed to load filter options", error);
            }
        };
        loadFilterOptions();
    }, []);

    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const fetchInventories = useCallback(async () => {
        setLoading(true);
        try {
            let formattedStartDate = startDate ? `${startDate}T00:00:00` : undefined;
            let formattedEndDate = endDate ? `${endDate}T23:59:59` : undefined;
            
            const data = await getInventoriesPaginated({
                page, 
                size: rowsPerPage, 
                startDate: formattedStartDate, 
                endDate: formattedEndDate,
                batchId: selectedBatch?.id || undefined,
                shrimpId: selectedShrimp?.id || undefined,
                attributeId: selectedAttribute?.id || undefined
            });

            if (data) {
                setInventories(data.inventories || []);
                setTotalElements(data.totalElements || 0);
            } else {
                setInventories([]);
                setTotalElements(0);
            }
        } catch (error) {
            console.error('Failed to fetch inventories', error);
            setToast({ open: true, message: 'Lỗi tải danh sách tồn kho', severity: 'error' });
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, startDate, endDate, selectedBatch, selectedShrimp, selectedAttribute]);

    useEffect(() => {
        fetchInventories();
    }, [fetchInventories]);

    const handleLossSuccess = useCallback(() => {
        setToast({ open: true, message: 'Cập nhật hao hụt bể chứa thành công', severity: 'success' });
        fetchInventories();
    }, [fetchInventories]);


    useEffect(() => {
        setPage(0);
    }, [startDate, endDate, selectedBatch, selectedShrimp, selectedAttribute]);

    const handleClearFilters = useCallback(() => {
        setStartDate('');
        setEndDate('');
        setSelectedBatch(null);
        setSelectedShrimp(null);
        setSelectedAttribute(null);
        setPage(0);
    }, []);

    const hasActiveFilters = !!(startDate || endDate || selectedBatch || selectedShrimp || selectedAttribute);

    const handleChangePage = useCallback((event: unknown, newPage: number) => {
        setPage(newPage);
    }, []);

    const handleChangeRowsPerPage = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    }, []);

    const handleViewDetail = useCallback((id: number) => {
        navigate(`/inventories/${id}`);
    }, [navigate]);

    return (
        <Box sx={{ p: 3 }}>
            <Box className="animate-fade-in-down" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
                    Tồn Kho
                </Typography>
            </Box>

            <Paper className="animate-fade-in-up delay-100" sx={{ p: 3, borderRadius: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
                    <TextField
                        label="Từ ngày"
                        type="date"
                        variant="outlined"
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                    <Typography sx={{ color: 'text.secondary' }}>-</Typography>
                    <TextField
                        label="Đến ngày"
                        type="date"
                        variant="outlined"
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                    <Autocomplete
                        options={batches}
                        getOptionLabel={(option) => option.batchName}
                        value={selectedBatch}
                        onChange={(_event, newValue) => setSelectedBatch(newValue)}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Lô hàng"
                                size="small"
                            />
                        )}
                        sx={{ minWidth: 200 }}
                    />
                    <Autocomplete
                        options={shrimps}
                        getOptionLabel={(option) => option.nameShrimp}
                        value={selectedShrimp}
                        onChange={(_event, newValue) => setSelectedShrimp(newValue)}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Loại tôm"
                                size="small"
                            />
                        )}
                        sx={{ minWidth: 200 }}
                    />
                    <Autocomplete
                        options={attributes}
                        getOptionLabel={(option) => option.nameAttribute}
                        value={selectedAttribute}
                        onChange={(_event, newValue) => setSelectedAttribute(newValue)}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Thuộc tính"
                                size="small"
                            />
                        )}
                        sx={{ minWidth: 200 }}
                    />
                    {hasActiveFilters && (
                        <Tooltip title="Xóa bộ lọc">
                            <IconButton
                                color="error"
                                onClick={handleClearFilters}
                                size="small"
                                sx={{ '&:hover': { bgcolor: 'rgba(176, 91, 90, 0.08)' } }}
                            >
                                <FontAwesomeIcon icon={faFilterCircleXmark} />
                            </IconButton>
                        </Tooltip>
                    )}
                </Box>

                <TableContainer>
                    <Table size="medium">
                        <TableHead>
                            <TableRow>
                                <TableCell><strong>ID</strong></TableCell>
                                <TableCell><strong>Lô Hàng</strong></TableCell>
                                <TableCell><strong>Loại Tôm</strong></TableCell>
                                <TableCell><strong>Thuộc Tính</strong></TableCell>
                                <TableCell align="right"><strong>Tồn Kho</strong></TableCell>
                                <TableCell align="center"><strong>Công cụ</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableSkeleton columns={6} rows={rowsPerPage} />
                            ) : inventories.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        Không tìm thấy dữ liệu.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                inventories.map((inv) => (
                                    <TableRow key={inv.id} hover>
                                        <TableCell>{inv.id}</TableCell>
                                        <TableCell sx={{ fontWeight: 'medium' }}>{inv.batchName}</TableCell>
                                        <TableCell>{inv.shrimpName}</TableCell>
                                        <TableCell>{inv.attributeName}</TableCell>
                                        <TableCell align="right">{inv.stockQuantity.toLocaleString()}</TableCell>
                                        <TableCell align="center">
                                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                                                <Tooltip title="Xem chi tiết">
                                                    <IconButton
                                                        color="info"
                                                        onClick={() => handleViewDetail(inv.id)}
                                                        size="small"
                                                    >
                                                        <FontAwesomeIcon icon={faEye} />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Báo hao hụt bể">
                                                    <IconButton
                                                        color="warning"
                                                        onClick={() => handleOpenLossDialog(inv)}
                                                        size="small"
                                                    >
                                                        <FontAwesomeIcon icon={faSkull} />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>

                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    rowsPerPageOptions={[5, 10, 15, 25]}
                    component="div"
                    count={totalElements}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage="Số hàng mỗi trang:"
                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} của ${count !== -1 ? count : `hơn ${to}`}`}
                />
            </Paper>

            <TankLossDialog
                open={lossDialogOpen}
                onClose={() => setLossDialogOpen(false)}
                inventoryId={selectedLossInv?.id || null}
                batchName={selectedLossInv?.batchName || ''}
                shrimpName={selectedLossInv?.shrimpName || ''}
                attributeName={selectedLossInv?.attributeName || ''}
                currentStock={selectedLossInv?.stockQuantity || 0}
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

export default InventoryListPage;
