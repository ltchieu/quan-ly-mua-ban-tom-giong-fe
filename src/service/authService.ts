import axios from '../api/axios';
import { LoginResponse, LoginRequest } from '../model/Auth';

const LOGIN_URL = '/auth/login';

export const login = async ({ identifier, password }: LoginRequest): Promise<LoginResponse> => {
    const response = await axios.post(
        LOGIN_URL,
        JSON.stringify({ user: identifier, pwd: password }),
        {
            headers: { 'Content-Type': 'application/json' },
            withCredentials: true
        }
    );
    return response.data;
}
