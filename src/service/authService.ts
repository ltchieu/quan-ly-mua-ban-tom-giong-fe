import axios, { axiosPrivate } from '../api/axios';
import { LoginResponse, LoginRequest } from '../model/Auth';

export const login = async (loginData: LoginRequest): Promise<LoginResponse> => {
    try {
        const response = await axiosPrivate.post(
            '/auth/login',
            loginData
        );

        if (response.data && response.data.code === 1000 && response.data.data) {
            return response.data.data;
        } else {
            throw new Error(
                response.data?.message || "Đăng nhập thất bại vì gửi không đúng định dạng"
            );
        }
    } catch (err: any) {
        if (err.response) {
            console.log("Server returned:", err.response.status, err.response.data);
        }
        console.error("Login API error:", err.response?.data || err.message);
        throw new Error(
            err.response?.data?.message || "An error occurred during login."
        );
    }
}

export const logout = async (): Promise<void> => {
    try {
        await axiosPrivate.post('/auth/logout');
    } catch (err: any) {
        console.error("Logout API error:", err.response?.data || err.message);
        // We still want to proceed with client-side cleanup even if API fails
    }
}
