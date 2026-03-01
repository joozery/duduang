import { io } from 'socket.io-client';

// Get WebSocket URL based on environment
const getSocketUrl = () => {
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        if (hostname.includes('xn--24-3qi3ca8iof.com') || hostname.includes('ดูดวง24.com')) {
            return 'https://api.xn--24-3qi3ca8iof.com';
        }
    }
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL.replace('/api', '');
    }
    return window.location.origin;
};

let socket = null;
let connectionAttempts = 0;
const MAX_ATTEMPTS = 3;

export const connectSocket = () => {
    // If socket exists and is connected, return it
    if (socket && socket.connected) {
        return socket;
    }

    // If socket exists but not connected, and we've tried too many times, use polling
    if (socket && connectionAttempts >= MAX_ATTEMPTS) {
        console.warn('⚠️ WebSocket failed, falling back to polling');
        socket.disconnect();
        socket = null;
    }

    // Create new socket connection
    if (!socket) {
        const socketUrl = getSocketUrl();
        const usePolling = connectionAttempts >= MAX_ATTEMPTS;
        
        // Validate socket URL before connecting
        if (!socketUrl || (!socketUrl.startsWith('http://') && !socketUrl.startsWith('https://') && !socketUrl.startsWith('ws://') && !socketUrl.startsWith('wss://'))) {
            console.error('❌ Invalid socket URL:', socketUrl);
            throw new Error('Invalid socket URL configuration');
        }

        socket = io(socketUrl, {
            transports: usePolling ? ['polling'] : ['polling', 'websocket'], // Try polling first, then websocket
            reconnection: true,
            reconnectionDelay: 2000, // Start with 2s delay
            reconnectionDelayMax: 30000, // Max 30s delay (increased from 10s)
            reconnectionAttempts: 5, // Max 5 attempts
            timeout: 20000,
            forceNew: false, // Reuse existing connection if possible
            autoConnect: true,
            // Add exponential backoff for reconnection
            randomizationFactor: 0.5 // Add randomness to prevent thundering herd
        });

        socket.on('connect', () => {
            console.log('✅ Socket connected:', socket.id || 'connected');
            connectionAttempts = 0; // Reset on successful connection
        });

        socket.on('disconnect', (reason) => {
            console.log('❌ Socket disconnected:', reason);
            if (reason === 'io server disconnect') {
                // Server disconnected, reconnect manually
                socket.connect();
            }
        });

        socket.on('connect_error', (error) => {
            connectionAttempts++;
            const errorMsg = error.message || error.toString();
            console.warn(`⚠️ Socket connection error (attempt ${connectionAttempts}/${MAX_ATTEMPTS}):`, errorMsg);
            
            // Check for DNS/network errors
            if (errorMsg.includes('ERR_NAME_NOT_RESOLVED') || 
                errorMsg.includes('ENOTFOUND') ||
                errorMsg.includes('getaddrinfo') ||
                errorMsg.includes('network')) {
                console.error('❌ DNS/Network error detected. Check socket URL:', socketUrl);
                console.error('   - Verify DNS resolution for:', socketUrl);
                console.error('   - Check if server is accessible');
            }
            
            // After max attempts, switch to polling only
            if (connectionAttempts >= MAX_ATTEMPTS && socket.io.opts.transports.includes('websocket')) {
                console.info('ℹ️ Switching to polling transport after max attempts');
                socket.disconnect();
                socket = null;
                // Will reconnect with polling on next call
            }
        });

        socket.on('reconnect_attempt', (attemptNumber) => {
            console.info(`🔄 Reconnection attempt ${attemptNumber}`);
        });

        socket.on('reconnect_failed', () => {
            console.error('❌ Socket reconnection failed');
        });
    }
    
    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export const getSocket = () => {
    if (!socket) {
        return connectSocket();
    }
    return socket;
};

