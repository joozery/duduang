import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { th } from 'date-fns/locale';

// Date formatting
export const formatDate = (date, formatStr = 'PPP') => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatStr, { locale: th });
};

export const formatDateTime = (date) => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'PPP p', { locale: th });
};

export const formatRelativeTime = (date) => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return formatDistanceToNow(dateObj, { addSuffix: true, locale: th });
};

// Currency formatting
export const formatCurrency = (amount, currency = 'THB') => {
    return new Intl.NumberFormat('th-TH', {
        style: 'currency',
        currency,
    }).format(amount);
};

// Credits formatting
export const formatCredits = (amount) => {
    return `${new Intl.NumberFormat('th-TH').format(amount)} เครดิต`;
};

export const formatNumber = (num) => {
    return new Intl.NumberFormat('th-TH').format(num);
};

// String utilities
export const truncate = (str, length = 100) => {
    if (str.length <= length) return str;
    return str.substring(0, length) + '...';
};

export const capitalize = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
};

export const slugify = (str) => {
    return str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

// Validation
export const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

export const isValidPhone = (phone) => {
    // Thai phone number format
    const phoneRegex = /^(\+66|0)[0-9]{9}$/;
    return phoneRegex.test(phone.replace(/[-\s]/g, ''));
};

export const isValidPassword = (password) => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    return (
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password)
    );
};

// Array utilities
export const groupBy = (array, key) => {
    return array.reduce((result, item) => {
        const groupKey = String(item[key]);
        if (!result[groupKey]) {
            result[groupKey] = [];
        }
        result[groupKey].push(item);
        return result;
    }, {});
};

export const unique = (array) => {
    return Array.from(new Set(array));
};

// Color utilities
export const getCategoryColor = (categoryId) => {
    const colors = {
        '1': '#8b5cf6',
        '2': '#f59e0b',
        '3': '#3b82f6',
        '4': '#10b981',
        '5': '#ec4899',
    };
    return colors[categoryId] || '#8b5cf6';
};

export const getStatusColor = (status) => {
    const colors = {
        pending: {
            bg: '#fef3c7',
            text: '#92400e',
            border: '#fbbf24',
        },
        confirmed: {
            bg: '#dbeafe',
            text: '#1e40af',
            border: '#3b82f6',
        },
        completed: {
            bg: '#d1fae5',
            text: '#065f46',
            border: '#10b981',
        },
        cancelled: {
            bg: '#fee2e2',
            text: '#991b1b',
            border: '#ef4444',
        },
    };
    return (
        colors[status] || {
            bg: '#e5e7eb',
            text: '#374151',
            border: '#9ca3af',
        }
    );
};

// Time utilities
export const formatDuration = (minutes) => {
    if (minutes < 60) {
        return `${minutes} นาที`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours} ชม. ${mins} นาที` : `${hours} ชั่วโมง`;
};

export const getDayOfWeekThai = (dayIndex) => {
    const days = [
        'อาทิตย์',
        'จันทร์',
        'อังคาร',
        'พุธ',
        'พฤหัสบดี',
        'ศุกร์',
        'เสาร์',
    ];
    return days[dayIndex] || '';
};

// Local storage utilities
export const storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Error saving to localStorage', error);
        }
    },
    get: (key) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading from localStorage', error);
            return null;
        }
    },
    remove: (key) => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error('Error removing from localStorage', error);
        }
    },
    clear: () => {
        try {
            localStorage.clear();
        } catch (error) {
            console.error('Error clearing localStorage', error);
        }
    },
};

// Debounce
export const debounce = (func, wait) => {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
};

// Generate avatar URL
export const getAvatarUrl = (name, size = 100) => {
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
        name
    )}&size=${size}`;
};

// Rating helpers
export const getRatingText = (rating) => {
    if (rating >= 4.5) return 'ยอดเยี่ยม';
    if (rating >= 4.0) return 'ดีมาก';
    if (rating >= 3.5) return 'ดี';
    if (rating >= 3.0) return 'ปานกลาง';
    return 'ควรปรับปรุง';
};

export const getRatingColor = (rating) => {
    if (rating >= 4.5) return '#10b981';
    if (rating >= 4.0) return '#3b82f6';
    if (rating >= 3.5) return '#f59e0b';
    if (rating >= 3.0) return '#f97316';
    return '#ef4444';
};
