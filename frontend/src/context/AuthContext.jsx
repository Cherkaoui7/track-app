import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';
import { syncEchoAuth } from '../services/echo';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        bootstrapAuth();
    }, []);

    const bootstrapAuth = async () => {
        const token = localStorage.getItem('token');

        if (!token) {
            localStorage.removeItem('user');
            setLoading(false);
            return;
        }

        syncEchoAuth();

        try {
            const response = await authAPI.getUser();
            setUser(response.data);
            localStorage.setItem('user', JSON.stringify(response.data));
        } catch {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setUser(null);
            syncEchoAuth();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        await authAPI.csrf();
        const response = await authAPI.login(email, password);
        const { user: userData, token } = response.data;

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        syncEchoAuth();

        return userData;
    };

    const register = async (data) => {
        await authAPI.csrf();
        const response = await authAPI.register(data);
        const { user: userData, token } = response.data;

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        syncEchoAuth();

        return userData;
    };

    const logout = async () => {
        try {
            await authAPI.logout();
        } catch {
            // ignore remote logout errors
        }

        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        syncEchoAuth();
    };

    const isAuthenticated = !!user;
    const hasRole = (...roles) => !!user && roles.includes(user.role);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                isAuthenticated,
                hasRole,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
