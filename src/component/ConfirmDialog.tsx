import React from 'react';
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

interface ConfirmDialogProps {
    open: boolean;
    title?: string;
    content?: string;
    onClose: () => void;
    onConfirm: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    open,
    title = "Delete Confirmation",
    content = "Do you want to delete this record?",
    onClose,
    onConfirm
}) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
            PaperProps={{
                sx: {
                    position: 'fixed',
                    top: 30,
                    m: 0,
                    width: '400px',
                    borderRadius: 3
                }
            }}
        >
            <DialogTitle id="alert-dialog-title" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                <Typography variant="h6" fontWeight="bold">{title}</Typography>
                <IconButton aria-label="close" onClick={onClose} size="small">
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ textAlign: 'center' }}>
                <Box sx={{ display: 'flex', mb: 1, gap: 1, alignItems: 'center' }}>
                    <InfoOutlinedIcon sx={{ fontSize: 40, ml: 2.5, color: 'text.secondary' }} />
                    <DialogContentText id="alert-dialog-description" sx={{ fontSize: '1rem', color: 'text.secondary' }}>
                        {content}
                    </DialogContentText>
                </Box>
            </DialogContent>

            <DialogActions sx={{ justifyContent: 'flex-end', pr: 3, pb: 3, gap: 2 }}>
                <Button onClick={onClose} variant="text"
                    sx={{
                        color: '#00bcd4',
                        fontWeight: 'bold'
                    }}>
                    No
                </Button>
                <Button onClick={onConfirm} variant="contained" color="primary"
                    sx={{
                        bgcolor: '#00bcd4',
                        '&:hover': { bgcolor: '#00acc1' },
                        fontWeight: 'bold',
                        px: 2.4,
                    }}>
                    Yes
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default React.memo(ConfirmDialog);
