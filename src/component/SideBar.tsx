import React from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import { Link, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBook, faChartPie, faFish, faHandshake, faLayerGroup, faTruckMoving, faUsers, faBox, faFileInvoiceDollar } from "@fortawesome/free-solid-svg-icons";
import useAuth from "../hook/useAuth";

const drawerWidth = 280;

const navItems = [
    { text: "Overview", icon: <FontAwesomeIcon icon={faChartPie} />, path: "/" },
    { text: "Nhập hàng", icon: <FontAwesomeIcon icon={faBook} />, path: "/imports" },
    { text: "Xuất hàng", icon: <FontAwesomeIcon icon={faTruckMoving} />, path: "/exports" },
    { text: "Công nợ", icon: <FontAwesomeIcon icon={faFileInvoiceDollar} />, path: "/customer/debts" },
    { text: "Tồn kho", icon: <FontAwesomeIcon icon={faBox} />, path: "/inventories" },
    { text: "Tôm giống", icon: <FontAwesomeIcon icon={faFish} />, path: "/shrimp" },
    { text: "Nhà cung cấp", icon: <FontAwesomeIcon icon={faHandshake} />, path: "/supplier" },
    { text: "Khách hàng", icon: <FontAwesomeIcon icon={faUsers} />, path: "/customer" },
    { text: "Lô hàng", icon: <FontAwesomeIcon icon={faLayerGroup} />, path: "/batch" },
];


export const Sidebar: React.FC = () => {
    const location = useLocation();
    const { auth } = useAuth();

    const getNavItems = () => {
        if (auth.role === "ADMIN") {
            return navItems;
        }
        // Default to ADMIN items
        return navItems;
    };

    const displayNavItems = getNavItems();

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: {
                    width: drawerWidth,
                    boxSizing: "border-box",
                    bgcolor: "background.default",
                    color: "text.primary",
                    borderRight: "1px solid",
                    borderColor: "divider",
                },
            }}
        >
            <Box sx={{ p: 3 }}>
                {/* Phần logo */}
                <Box sx={{ p: 3 }}>
                    <Box
                        sx={{
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 3,
                            p: 1.5,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            bgcolor: "background.paper",
                        }}
                    >
                        <Box>
                            <Typography variant="body2" color="text.secondary">
                                Workspace
                            </Typography>
                            <Typography variant="subtitle1" fontWeight="bold">
                                Quản lý Tôm Giống
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* Phần các mục điều hướng */}
            <List sx={{ px: 2 }}>
                {displayNavItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            to={item.path}
                            key={item.text}
                            style={{ textDecoration: "none" }}
                        >
                            <ListItem disablePadding sx={{ mb: 0.5 }}>
                                <ListItemButton
                                    sx={{
                                        borderRadius: 2,
                                        backgroundColor: isActive ? "rgba(194, 107, 91, 0.08)" : "transparent",
                                        "&:hover": {
                                            backgroundColor: isActive ? "rgba(194, 107, 91, 0.12)" : "rgba(140, 135, 125, 0.08)",
                                        },
                                    }}
                                >
                                    <ListItemIcon
                                        sx={{
                                            color: isActive ? "primary.main" : "text.secondary",
                                            minWidth: "auto",
                                            mr: 2,
                                        }}
                                    >
                                        {item.icon}
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={item.text}
                                        sx={{
                                            "& .MuiTypography-root": {
                                                color: isActive ? "primary.main" : "text.primary",
                                                fontWeight: isActive ? 600 : 500,
                                            },
                                        }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        </Link>
                    );
                })}
            </List>
        </Drawer>
    );
};
