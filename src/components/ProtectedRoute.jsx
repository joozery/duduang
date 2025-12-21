import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const ProtectedRoute = ({ children, requiredRole }) => {
    const { user, isAuthenticated, isLoading } = useAuth();

    // Show loading state
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">กำลังโหลด...</p>
                </div>
            </div>
        );
    }

    // Not authenticated - redirect to login
    if (!isAuthenticated) {
        return <Navigate to={requiredRole === 'admin' ? '/admin/login' : '/login'} replace />;
    }

    // Check role if required
    if (requiredRole && user?.role !== requiredRole) {
        // If user tries to access admin routes, redirect to user home
        if (requiredRole === 'admin') {
            return <Navigate to="/" replace />;
        }
        // If admin tries to access user routes, redirect to admin dashboard
        if (user?.role === 'admin') {
            return <Navigate to="/admin/dashboard" replace />;
        }
    }

    return children;
};
