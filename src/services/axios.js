import axios from 'axios';

// Use production API URL if in production, otherwise use env or default
const getApiUrl = () => {
    // Check if we're in browser environment
    if (typeof window !== 'undefined') {
        // In production (using the actual domain), use the API subdomain
        const hostname = window.location.hostname;
        if (hostname.includes('xn--24-3qi3ca8iof.com') || hostname.includes('ดูดวง24.com')) {
            return 'https://api.xn--24-3qi3ca8iof.com/api';
        }
    }
    
    // Use environment variable if set (for development)
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL;
    }
    
    // Default to relative path for same-origin requests
    return '/api';
};

const API_URL = getApiUrl();

// Create axios instance
const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 10000, // 10 seconds default timeout
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add request interceptor to include auth token
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add response interceptor for error handling
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;
