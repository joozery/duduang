import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(undefined);

// API Base URL - Use same logic as axios.js
const getApiUrl = () => {
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        if (hostname.includes('xn--24-3qi3ca8iof.com') || hostname.includes('ดูดวง24.com')) {
            return 'https://api.xn--24-3qi3ca8iof.com/api';
        }
    }
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL;
    }
    return '/api';
};

const API_URL = getApiUrl();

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
    const [token, setToken] = useState(null);

    useEffect(() => {
        // Check for stored auth on mount
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');

        if (storedUser && storedToken) {
            try {
                setUser(JSON.parse(storedUser));
                setToken(storedToken);
            } catch (error) {
                console.error('Failed to parse stored user', error);
                localStorage.removeItem('user');
                localStorage.removeItem('token');
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (credentials, passwordParam, rememberMeParam) => {
        setIsLoading(true);
        try {
            // Support both object and separate parameters
            let email, password, rememberMe;
            if (typeof credentials === 'object' && credentials !== null) {
                email = credentials.identifier || credentials.email;
                password = credentials.password;
                rememberMe = credentials.rememberMe;
            } else {
                // Legacy support - separate parameters
                email = credentials;
                password = passwordParam;
                rememberMe = rememberMeParam;
            }

            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'เข้าสู่ระบบไม่สำเร็จ');
            }

            // Store user and token
            setUser(data.user);
            setToken(data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);

            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (userData) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'สมัครสมาชิกไม่สำเร็จ');
            }

            // Store user and token
            setUser(data.user);
            setToken(data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);

            return data;
        } catch (error) {
            console.error('Register error:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const socialLogin = async (provider) => {
        setIsLoading(true);
        try {
            if (provider === 'line') {
                // Get LINE authorization URL
                const urlResponse = await fetch(`${API_URL}/auth/line/url`);
                const urlData = await urlResponse.json();

                if (!urlData.success) {
                    throw new Error('ไม่สามารถเชื่อมต่อกับ LINE ได้');
                }

                // Store state for verification
                if (urlData.state) {
                    sessionStorage.setItem('line_state', urlData.state);
                }

                // Redirect to LINE login
                window.location.href = urlData.authUrl;
            } else if (provider === 'google') {
                // TODO: Implement Google OAuth
                throw new Error('Google login ยังไม่พร้อมใช้งาน');
            } else {
                throw new Error('Provider ไม่รองรับ');
            }
        } catch (error) {
            console.error('Social login error:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    // Allow manual login (e.g. from Social Login components that handle API calls themselves)
    const loginDirectly = (userData, tokenData) => {
        setUser(userData);
        setToken(tokenData);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', tokenData);
        setIsLoading(false);
    };

    // Handle LINE callback
    const handleLineCallback = async (code) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/auth/line/callback`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ code }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'เข้าสู่ระบบด้วย LINE ไม่สำเร็จ');
            }

            // Store user and token
            setUser(data.user);
            setToken(data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);

            return data;
        } catch (error) {
            console.error('LINE callback error:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        try {
            // Call logout API to update online status
            const token = localStorage.getItem('token');
            if (token) {
                await fetch(`${API_URL}/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });
            }
        } catch (error) {
            console.error('Logout API error:', error);
        } finally {
            setUser(null);
            setToken(null);
            localStorage.removeItem('user');
            localStorage.removeItem('token');
        }
    };

    const updateProfile = async (data) => {
        if (!user || !token) throw new Error('No user logged in');

        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/users/${user.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'อัปเดตโปรไฟล์ไม่สำเร็จ');
            }

            const updatedUser = { ...user, ...data };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));

            return result;
        } catch (error) {
            console.error('Update profile error:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const refreshUser = async () => {
        if (!token) return;

        try {
            const response = await fetch(`${API_URL}/auth/me`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (response.ok && result.success && result.user) {
                setUser(result.user);
                localStorage.setItem('user', JSON.stringify(result.user));
                return result.user;
            }
        } catch (error) {
            console.error('Refresh user error:', error);
        }
    };

    // Listen for credits updates via Socket.io
    useEffect(() => {
        if (!user || !token) return;

        // Import socket dynamically to avoid circular dependencies
        import('../services/socket').then(({ connectSocket }) => {
            const socket = connectSocket();

            // Register user with socket
            socket.emit('join-user-room', { userId: user.id || user._id });

            // Listen for credits updates
            socket.on('credits-updated', async ({ userId, credits }) => {
                // Only update if it's the current user
                if (userId === (user.id || user._id)) {
                    console.log('🔄 Credits updated via socket, refreshing user data...');
                    await refreshUser();
                }
            });

            return () => {
                socket.off('credits-updated');
            };
        }).catch(err => {
            console.error('Failed to setup socket listener:', err);
        });
    }, [user, token]);

    const hasRole = (role) => {
        return user?.role === role;
    };

    const value = {
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        loginDirectly, // Add this
        register,
        socialLogin,
        handleLineCallback,
        logout,
        updateProfile,
        refreshUser,
        hasRole,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
