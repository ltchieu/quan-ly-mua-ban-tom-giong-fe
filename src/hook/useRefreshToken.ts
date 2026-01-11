import axios from '../api/axios';
import useAuth from './useAuth';
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
    roles?: string[] | string;
    role?: string[] | string;
    [key: string]: any;
}

const useRefreshToken = () => {
    const { setAuth } = useAuth();

    const refresh = async () => {
        const response = await axios.post('/auth/refreshtoken', {}, {
            withCredentials: true
        });

        const newAccessToken = response.data.data.accessToken;

        // Decode token to get roles since backend doesn't return them in the refresh response body
        let newRoles: string[] = [];
        try {
            const decoded = jwtDecode<DecodedToken>(newAccessToken);
            const decodedRoles = decoded.roles || decoded.role;
            if (decodedRoles) {
                newRoles = Array.isArray(decodedRoles) ? decodedRoles : [decodedRoles];
            }
        } catch (error) {
            console.error("Error decoding refreshed token", error);
        }

        setAuth(prev => {
            console.log("Previous Auth:", JSON.stringify(prev));
            console.log("New Token:", newAccessToken);

            return {
                ...prev,
                roles: newRoles.length > 0 ? newRoles : prev.roles,
                accessToken: newAccessToken
            }
        });
        return newAccessToken;
    }
    return refresh;
};

export default useRefreshToken;
