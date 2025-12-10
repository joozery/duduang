import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for stored auth on mount
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error('Failed to parse stored user', error);
                localStorage.removeItem('user');
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (data) => {
        setIsLoading(true);
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Mock user data based on identifier
            const mockUser = {
                id: '1',
                email: data.identifier.includes('@') ? data.identifier : 'user@example.com',
                phone: data.identifier.includes('@') ? undefined : data.identifier,
                name: 'Demo User',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
                role: 'user',
                credits: 100,
                createdAt: new Date().toISOString(),
            };

            setUser(mockUser);
            if (data.rememberMe) {
                localStorage.setItem('user', JSON.stringify(mockUser));
            }
        } catch (error) {
            throw new Error('Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (data) => {
        setIsLoading(true);
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            const mockUser = {
                id: Math.random().toString(36).substr(2, 9),
                email: data.email,
                phone: data.phone,
                name: data.name,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
                role: data.role,
                credits: data.role === 'user' ? 50 : 0,
                createdAt: new Date().toISOString(),
            };

            setUser(mockUser);
            localStorage.setItem('user', JSON.stringify(mockUser));
        } catch (error) {
            throw new Error('Registration failed');
        } finally {
            setIsLoading(false);
        }
    };

    const socialLogin = async (provider) => {
        setIsLoading(true);
        try {
            // Simulate OAuth flow
            await new Promise(resolve => setTimeout(resolve, 1500));

            const mockUser = {
                id: Math.random().toString(36).substr(2, 9),
                email: `user@${provider}.com`,
                name: `${provider} User`,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${provider}`,
                role: 'user',
                credits: 50,
                createdAt: new Date().toISOString(),
            };

            setUser(mockUser);
            localStorage.setItem('user', JSON.stringify(mockUser));
        } catch (error) {
            throw new Error(`${provider} login failed`);
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const updateProfile = async (data) => {
        if (!user) throw new Error('No user logged in');

        setIsLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 500));

            const updatedUser = { ...user, ...data };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
        } catch (error) {
            throw new Error('Profile update failed');
        } finally {
            setIsLoading(false);
        }
    };

    const hasRole = (role) => {
        return user?.role === role;
    };

    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        socialLogin,
        logout,
        updateProfile,
        hasRole,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
