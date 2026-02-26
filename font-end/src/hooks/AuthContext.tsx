import React, { createContext, useState, useContext, ReactNode } from 'react';
import { useAuthStore } from '../store/AuthStore';

export type UserRole = 'admin' | 'nong_dan' | 'thuong_lai' | 'doanh_nghiep';

interface AuthContextType {
    role: string | null;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const user = useAuthStore((state) => state.user);
    const role = user?.vaiTro?.maGiaTri as UserRole | null;

    const isAuthenticated = !!user;

    return (
        <AuthContext.Provider value={{ role, isAuthenticated }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth phải được sử dụng bên trong AuthProvider');
    }
    return context;
};
