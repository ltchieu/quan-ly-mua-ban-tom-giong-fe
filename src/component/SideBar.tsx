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
import { faBook, faChartPie, faFish, faHandshake, faLayerGroup, faTruckMoving, faUsers } from "@fortawesome/free-solid-svg-icons";
import useAuth from "../hook/useAuth";

const drawerWidth = 280;

const navItems = [
    { text: "Overview", icon: <FontAwesomeIcon icon={faChartPie} />, path: "/" },
    { text: "Nhập hàng", icon: <FontAwesomeIcon icon={faBook} />, path: "/imports" },
    { text: "Xuất hàng", icon: <FontAwesomeIcon icon={faTruckMoving} />, path: "/exports" },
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
                    backgroundColor: "#111827",
                    color: "#FFFFFF",
                    borderRight: "none",
                },
            }}
        >
            <Box sx={{ p: 3 }}>
                {/* Phần logo */}
                <Box sx={{ p: 3 }}>

                    <Box
                        sx={{
                            border: "1px solid #4B5563",
                            borderRadius: 3,
                            p: 1.5,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <Box>
                            <Typography variant="body2" color="#D1D5DB">
                                Workspace
                            </Typography>
                            <Typography variant="subtitle1" fontWeight="bold">
                                Devias
                            </Typography>
                        </Box>
                        {/* <UnfoldMoreIcon sx={{ color: "#9CA3AF" }} /> */}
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
                                        backgroundColor: isActive ? "#635bff" : "transparent",
                                        "&:hover": {
                                            backgroundColor: "rgba(99, 102, 241, 0.1)",
                                        },
                                    }}
                                >
                                    <ListItemIcon
                                        sx={{
                                            color: isActive ? "white" : "#9CA3AF",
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
                                                color: isActive ? "#FFFFFF" : "#9CA3AF",
                                                fontWeight: 500,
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
