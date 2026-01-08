import { createContext, useState, ReactNode, FC } from "react";

// Define the shape of the auth state
export interface AuthState {
    user?: string;
    roles?: string[];
    role?: string; // Support single role
    accessToken?: string;
    userId?: string; // Add userId if needed based on description
}

interface AuthContextType {
    auth: AuthState;
    setAuth: React.Dispatch<React.SetStateAction<AuthState>>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Define props for AuthProvider
interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
    const [auth, setAuth] = useState<AuthState>({});

    return (
        <AuthContext.Provider value={{ auth, setAuth }}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthContext;
