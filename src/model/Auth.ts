export interface User {
    username: string;
    roles: string[];
    // Add other user properties here
}

export interface LoginResponse {
    accessToken: string;
    roles: string[];
    role: string; // Adapted for new Login.tsx which expects single role
    userId: string;
}

export interface LoginRequest {
    identifier: string;
    password: string;
}
