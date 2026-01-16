import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import useAuth from '../hook/useAuth';
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { Sidebar } from './SideBar';
import UserMenu from './UserMenu';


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

    return (
        <Box sx={{ display: "flex" }}>
            <Sidebar />
            <Box
                component="main"
                sx={{ flexGrow: 1, py: 2, backgroundColor: "#F9FAFB" }}
            >
                <Box display="flex" justifyContent="flex-end" sx={{ mb: 7, mr: 7 }}>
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
        </Box>
    );
}

export default Layout;
