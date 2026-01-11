import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hook/useAuth";
import { jwtDecode } from "jwt-decode";

interface ProtectedRouteProps {
    allowedRoles: string[];
}

interface DecodedToken {
    roles?: string[] | string;
    role?: string[] | string;
    [key: string]: any;
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
    const { auth } = useAuth();
    const location = useLocation();

    let userRoles = auth?.roles || [];

    // Fallback: If roles are missing from context but we have a token, try to decode it
    if ((!userRoles || userRoles.length === 0) && auth?.accessToken) {
        try {
            const decoded = jwtDecode<DecodedToken>(auth.accessToken);
            // Handle different potential claim names for roles
            const decodedRoles = decoded.roles || decoded.role;
            if (decodedRoles) {
                userRoles = Array.isArray(decodedRoles) ? decodedRoles : [decodedRoles];
            }
        } catch (error) {
            console.error("Error decoding token in ProtectedRoute:", error);
        }
    }

    // Check if the user has at least one of the allowed roles
    const hasAccess = userRoles.find(role => allowedRoles.includes(role));

    if (hasAccess) {
        return <Outlet />;
    }

    if (auth?.accessToken) {
        // User is logged in but unauthorized
        return <Navigate to="/unauthorized" state={{ from: location }} replace />;
    }

    // User is not logged in
    return <Navigate to="/login" state={{ from: location }} replace />;
};

export default ProtectedRoute;
