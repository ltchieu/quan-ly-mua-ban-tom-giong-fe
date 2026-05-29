import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from "react-router-dom";
import useAuth from '../hook/useAuth';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import Popover from "@mui/material/Popover";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import { Sidebar } from './SideBar';
import UserMenu from './UserMenu';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-solid-svg-icons';

interface NotificationItem {
    id: string;
    message: string;
    alertType: 'WARNING' | 'CRITICAL';
    timestamp: Date;
    isRead: boolean;
}

const Layout = () => {
    const buttonSx = {
        padding: "0.5em 2em",
        border: "none",
        borderRadius: "5px",
        fontWeight: "bold",
        textTransform: "none",
        cursor: "pointer",
        color: "#2c9caf",
        transition: "all 1000ms",
        fontSize: "15px",
        position: "relative",
        overflow: "hidden",
        outline: "2px solid #2c9caf",
        backgroundColor: "transparent",

        "&::before": {
            content: '""',
            position: "absolute",
            left: "-50px",
            top: 0,
            width: 0,
            height: "100%",
            backgroundColor: "#2c9caf",
            transform: "skewX(45deg)",
            zIndex: -1,
            transition: "width 1000ms",
        },

        "&:hover": {
            color: "#ffffff",
            transform: "scale(1.1)",
            outline: "2px solid #70bdca",
            boxShadow: "4px 5px 17px -4px #268391",
            backgroundColor: "transparent",

            "&::before": {
                width: "250%",
            },
        },

        "&:active": {
            transform: "scale(1.05)",
        },
    };

    const { auth } = useAuth();
    const navigate = useNavigate();

    // WebSocket state for global inventory alerts
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [notifAnchorEl, setNotifAnchorEl] = useState<null | HTMLElement>(null);
    const notifOpen = Boolean(notifAnchorEl);

    const handleNotifClick = (event: React.MouseEvent<HTMLElement>) => {
        setNotifAnchorEl(event.currentTarget);
    };

    const handleNotifClose = () => {
        setNotifAnchorEl(null);
    };

    const handleMarkAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    const handleClearAll = () => {
        setNotifications([]);
    };

    const handleMarkAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    };

    useEffect(() => {
        if (!auth?.accessToken) return;

        // Establish connection to backend WebSocket
        const socket = new SockJS('http://localhost:8080/ws');
        const stompClient = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                console.log('Connected to WebSocket for real-time inventory alerts!');
                stompClient.subscribe('/topic/inventory-alerts', (message) => {
                    try {
                        const alertData = JSON.parse(message.body);
                        const newNotif: NotificationItem = {
                            id: alertData.id || String(Date.now() + Math.random()),
                            message: alertData.message || `Cảnh báo lô hàng ${alertData.batchName} (${alertData.shrimpName})`,
                            alertType: alertData.alertType || 'WARNING',
                            timestamp: new Date(),
                            isRead: false
                        };
                        setNotifications(prev => [newNotif, ...prev]);
                    } catch (e) {
                        console.error('Error parsing WebSocket alert message', e);
                    }
                });
            },
            onStompError: (frame) => {
                console.error('STOMP Broker reported error: ' + frame.headers['message']);
            },
            onWebSocketClose: () => {
                console.log('WebSocket connection closed.');
            }
        });

        stompClient.activate();

        return () => {
            stompClient.deactivate();
        };
    }, [auth?.accessToken]);

    return (
        <Box sx={{ display: "flex" }}>
            <Sidebar />
            <Box
                component="main"
                sx={{ flexGrow: 1, py: 2, bgcolor: "background.default" }}
            >
                <Box display="flex" justifyContent="flex-end" alignItems="center" gap={2} sx={{ mb: 7, mr: 7 }}>
                    <IconButton onClick={handleNotifClick} color="inherit">
                        <Badge badgeContent={notifications.filter(n => !n.isRead).length} color="error">
                            <FontAwesomeIcon icon={faBell} size="lg" />
                        </Badge>
                    </IconButton>
                    {auth?.accessToken ? (
                        <UserMenu />
                    ) : (
                        <Button onClick={() => navigate("/login")} sx={buttonSx}>
                            Log in
                        </Button>
                    )}
                </Box>
                <Box>
                    <Outlet />
                </Box>
            </Box>

            {/* Notification Dropdown */}
            <Popover
                anchorEl={notifAnchorEl}
                open={notifOpen}
                onClose={handleNotifClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                PaperProps={{
                    sx: {
                        width: 360,
                        maxHeight: 480,
                        borderRadius: 2,
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
                        mt: 1.5,
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                    }
                }}
            >
                {/* Header */}
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="subtitle1" fontWeight="bold">
                        Thông báo
                    </Typography>
                    {notifications.length > 0 && (
                        <Box display="flex" gap={1}>
                            <Button size="small" onClick={handleMarkAllRead} sx={{ textTransform: 'none', fontSize: '0.75rem' }}>
                                Đọc tất cả
                            </Button>
                            <Button size="small" color="error" onClick={handleClearAll} sx={{ textTransform: 'none', fontSize: '0.75rem' }}>
                                Xóa tất cả
                            </Button>
                        </Box>
                    )}
                </Box>

                {/* List */}
                <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
                    {notifications.length === 0 ? (
                        <Box sx={{ py: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                            <FontAwesomeIcon icon={faBell} size="2x" style={{ color: '#ccc' }} />
                            <Typography variant="body2" color="text.secondary">
                                Không có thông báo mới
                            </Typography>
                        </Box>
                    ) : (
                        <List disablePadding>
                            {notifications.map((notif, index) => (
                                <Box key={notif.id}>
                                    {index > 0 && <Divider />}
                                    <ListItem 
                                        onClick={() => handleMarkAsRead(notif.id)}
                                        sx={{ 
                                            py: 1.5, 
                                            px: 2, 
                                            cursor: 'pointer',
                                            bgcolor: notif.isRead ? 'transparent' : 'action.hover',
                                            '&:hover': {
                                                bgcolor: 'action.selected'
                                            },
                                            display: 'flex',
                                            alignItems: 'start',
                                            gap: 1.5
                                        }}
                                    >
                                        {/* Status indicator */}
                                        <Box 
                                            sx={{ 
                                                width: 8, 
                                                height: 8, 
                                                borderRadius: '50%', 
                                                bgcolor: notif.alertType === 'CRITICAL' ? 'error.main' : 'warning.main',
                                                mt: 0.8,
                                                flexShrink: 0
                                            }} 
                                        />
                                        <Box sx={{ flexGrow: 1 }}>
                                            <Typography variant="body2" color="text.primary" sx={{ fontWeight: notif.isRead ? 'normal' : 'bold', lineHeight: 1.4 }}>
                                                {notif.message}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                                {notif.timestamp.toLocaleTimeString('vi-VN')} - {notif.timestamp.toLocaleDateString('vi-VN')}
                                            </Typography>
                                        </Box>
                                    </ListItem>
                                </Box>
                            ))}
                        </List>
                    )}
                </Box>
            </Popover>
        </Box>
    );
}

export default Layout;
