import { useLayoutEffect } from "react";
import { axiosPrivate } from "../api/axios";
import { InternalAxiosRequestConfig, AxiosError, AxiosResponse } from "axios";
import useRefreshToken from "./useRefreshToken";
import useAuth from "./useAuth";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
    exp: number;
    [key: string]: any;
}

const useAxiosPrivate = () => {
    const refresh = useRefreshToken();
    const { auth } = useAuth();

    useLayoutEffect(() => {
        const requestIntercept = axiosPrivate.interceptors.request.use(
            async (config: InternalAxiosRequestConfig) => {
                let token = auth?.accessToken;
                if (!token) return config;

                try {
                    const decoded = jwtDecode<DecodedToken>(token);
                    const expirationTime = decoded.exp * 1000;
                    const currentTime = new Date().getTime();
                    // Refresh if expires in less than 5 minutes (300000ms)
                    if (expirationTime - currentTime < 5 * 60 * 1000) {
                        try {
                            const newAccessToken = await refresh();
                            token = newAccessToken;
                        } catch (refreshError) {
                            console.error("Proactive refresh failed", refreshError);
                            // Optionally redirect to login or let the request fail/succeed with old token
                        }
                    }
                } catch (error) {
                    console.error("Error checking token expiration", error);
                }

                if (!config.headers['Authorization']) {
                    config.headers['Authorization'] = `Bearer ${token}`;
                }
                return config;
            }, (error: AxiosError) => Promise.reject(error)
        );

        const responseIntercept = axiosPrivate.interceptors.response.use(
            (response: AxiosResponse) => response,
            async (error: AxiosError) => {
                const prevRequest = error?.config;
                if (error?.response?.status === 401 && prevRequest && !(prevRequest as any).sent) {
                    (prevRequest as any).sent = true;
                    const newAccessToken = await refresh();
                    prevRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                    return axiosPrivate(prevRequest);
                }
                return Promise.reject(error);
            }
        );

        return () => {
            axiosPrivate.interceptors.request.eject(requestIntercept);
            axiosPrivate.interceptors.response.eject(responseIntercept);
        }
    }, [auth, refresh])

    return axiosPrivate;
}

export default useAxiosPrivate;
