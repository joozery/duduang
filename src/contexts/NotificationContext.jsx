import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { connectSocket, getSocket } from '../services/socket';

const NotificationContext = createContext(undefined);

// API Base URL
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

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [chatUnreadCount, setChatUnreadCount] = useState(0); // New state for chat messages

    // Fetch chat unread count separately
    const fetchChatUnreadCount = async () => {
        if (!isAuthenticated) return;
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await fetch(`${API_URL}/bookings`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success && Array.isArray(data.data)) {
                // Sum up unreadCount from all bookings
                const totalUnread = data.data.reduce((sum, booking) => sum + (booking.unreadCount || 0), 0);

                // Also check quick questions for unread answers (using similar logic to MyBookingsPage, but simplified)
                // Note: Ideally backend should provide a unified unread endpoint. For now, we rely on bookings unreadCount.
                // Quick Question answers also generate chat messages (User is sender=false), so booking.unreadCount covers it!

                setChatUnreadCount(totalUnread);
            }
        } catch (error) {
            console.error('Error fetching chat unread count:', error);
        }
    };

    const fetchNotifications = useCallback(async () => {
        if (!isAuthenticated) return;
        const token = localStorage.getItem('token');
        if (!token) return;

        // Fetch notifications
        try {
            const response = await fetch(`${API_URL}/notifications`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setNotifications(data.data);
                setUnreadCount(data.unreadCount || data.data.filter(n => !n.isRead).length);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }

        // Also fetch chat unread count
        fetchChatUnreadCount();
    }, [isAuthenticated]);

    // Initial Fetch
    useEffect(() => {
        if (isAuthenticated) {
            fetchNotifications();
        } else {
            setNotifications([]);
            setUnreadCount(0);
            setChatUnreadCount(0);
        }
    }, [isAuthenticated, fetchNotifications]);

    // Mark as Read
    const markAsRead = async (id) => {
        // Optimistic update
        setNotifications(prev =>
            prev.map(notif => (notif._id === id || notif.id === id ? { ...notif, isRead: true } : notif))
        );
        setUnreadCount(prev => Math.max(0, prev - 1));

        const token = localStorage.getItem('token');
        try {
            await fetch(`${API_URL}/notifications/${id}/read`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchNotifications(); // Sync
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        // Optimistic update
        setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
        setUnreadCount(0);

        const token = localStorage.getItem('token');
        try {
            await fetch(`${API_URL}/notifications/read-all`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchNotifications();
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const addNotification = (data) => {
        // Force refresh from backend
        fetchNotifications();
    };

    const removeNotification = async (id) => {
        setNotifications(prev => prev.filter(notif => notif._id !== id && notif.id !== id));
        const token = localStorage.getItem('token');
        try {
            await fetch(`${API_URL}/notifications/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
        } catch (e) { }
    };

    // Connect to Socket.io for real-time updates
    useEffect(() => {
        if (!isAuthenticated || !user) {
            return;
        }

        // Connect socket
        const socket = getSocket(); // getSocket calls connectSocket internally if needed

        // Join specific user room to receive personal events (like incoming calls)
        socket.emit('join-user-room', { userId: user.id || user._id });

        const handleRefresh = () => {
            console.log('Socket event received, refreshing notifications...');
            setTimeout(() => {
                fetchNotifications();
            }, 1000); // Wait 1s for backend to consistent
        };

        const handleIncomingCall = (data) => {
            console.log('📞 Incoming call received:', data);

            // 1. Play Ringtone (File)
            const ringtone = new Audio('/sounds/ringtone.mp3');
            ringtone.loop = true;
            ringtone.play().catch(e => {
                console.warn('Could not play ringtone:', e);
            });

            // 2. Show Modal (SweetAlert2)
            import('sweetalert2').then((Swal) => {
                Swal.default.fire({
                    title: `สายเรียกเข้าจาก ${data.customerName || 'ลูกค้า'}`,
                    text: `บริการ: ${data.service} (${data.method})`,
                    imageUrl: data.customerAvatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user',
                    imageWidth: 100,
                    imageHeight: 100,
                    imageAlt: 'User Avatar',
                    showCancelButton: true,
                    confirmButtonText: 'รับสาย',
                    cancelButtonText: 'ปฏิเสธ',
                    confirmButtonColor: '#10b981',
                    cancelButtonColor: '#ef4444',
                    allowOutsideClick: false,
                    allowEscapeKey: false
                }).then((result) => {
                    // Stop Ringtone
                    ringtone.pause();
                    ringtone.currentTime = 0;

                    if (result.isConfirmed) {
                        // Navigate to Chat/Video Page
                        if (data.method === 'chat') {
                            navigate(`/chat/${data.bookingId}`);
                        } else {
                            navigate(`/call/${data.bookingId}?type=${data.method}`);
                        }
                    } else {
                        // Decline logic (optional: call API to cancel/reject)
                    }
                });
            });

            handleRefresh();
        };

        // Listen for all events that might create notifications
        socket.on('new-message', handleRefresh);
        socket.on('new-booking', handleRefresh);
        socket.on('booking-updated', handleRefresh);
        socket.on('incoming-call', handleIncomingCall);

        return () => {
            if (socket) {
                socket.off('new-message', handleRefresh);
                socket.off('new-booking', handleRefresh);
                socket.off('booking-updated', handleRefresh);
                socket.off('incoming-call', handleIncomingCall);
            }
        };
    }, [isAuthenticated, user, fetchNotifications]);

    const value = {
        notifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        unreadCount,
        chatUnreadCount,
        fetchNotifications
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};
