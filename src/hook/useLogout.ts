import useAuth from "./useAuth";
import { logout as logoutService } from "../service/authService";

const useLogout = () => {
    const { setAuth } = useAuth();

    const logout = async () => {
        setAuth({});
        try {
            await logoutService();
        } catch (err) {
            console.error(err);
        } finally {
            localStorage.removeItem("persist"); // Clear persist flag
        }
    }

    return logout;
}

export default useLogout;
