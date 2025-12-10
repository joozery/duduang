// Mock Data
export const mockCategories = [
    {
        id: 'tarot',
        nameTh: 'ไพ่ยิปซี',
        nameEn: 'Tarot Reading',
        icon: 'Sparkles',
        description: 'ดูดวงด้วยไพ่ทาโร่',
    },
    {
        id: 'astrology',
        nameTh: 'โหราศาสตร์',
        nameEn: 'Astrology',
        icon: 'Star',
        description: 'ดวงดาว ราศี และดวงชะตา',
    },
    {
        id: 'numerology',
        nameTh: 'เลขศาสตร์',
        nameEn: 'Numerology',
        icon: 'Hash',
        description: 'ทำนายจากตัวเลข',
    },
    {
        id: 'palmistry',
        nameTh: 'ดูลายมือ',
        nameEn: 'Palm Reading',
        icon: 'Hand',
        description: 'อ่านอนาคตจากฝ่ามือ',
    },
    {
        id: 'crystalball',
        nameTh: 'แก้วโบกเต้า',
        nameEn: 'Crystal Ball',
        icon: 'Circle',
        description: 'ทำนายด้วยแก้วโบกเต้า',
    },
];

export const mockAdvisors = [
    {
        id: 'adv1',
        email: 'maya@example.com',
        name: 'Maya Celestial',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maya',
        role: 'advisor',
        credits: 0,
        createdAt: '2024-01-15T10:00:00Z',
        bio: 'Professional tarot reader with 10+ years of experience. Specializing in love, career, and life path guidance.',
        categories: ['tarot', 'astrology'],
        rating: 4.9,
        reviewCount: 234,
        pricePerHour: 500,
        isApproved: true,
        availability: [],
        totalEarnings: 125000,
        completedSessions: 234,
    },
    {
        id: 'adv2',
        email: 'luna@example.com',
        name: 'Luna Starlight',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
        role: 'advisor',
        credits: 0,
        createdAt: '2024-02-20T10:00:00Z',
        bio: 'Astrology expert and spiritual counselor. Helping you understand your cosmic journey.',
        categories: ['astrology', 'numerology'],
        rating: 4.8,
        reviewCount: 189,
        pricePerHour: 450,
        isApproved: true,
        availability: [],
        totalEarnings: 98000,
        completedSessions: 189,
    },
    {
        id: 'adv3',
        email: 'sage@example.com',
        name: 'Sage Wisdom',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sage',
        role: 'advisor',
        credits: 0,
        createdAt: '2024-03-10T10:00:00Z',
        bio: 'Numerology and life path specialist. Unlock the secrets hidden in your numbers.',
        categories: ['numerology', 'palmistry'],
        rating: 4.7,
        reviewCount: 156,
        pricePerHour: 400,
        isApproved: true,
        availability: [],
        totalEarnings: 76000,
        completedSessions: 156,
    },
    {
        id: 'adv4',
        email: 'crystal@example.com',
        name: 'Crystal Vision',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Crystal',
        role: 'advisor',
        credits: 0,
        createdAt: '2024-04-05T10:00:00Z',
        bio: 'Crystal ball gazing and psychic readings. See what the future holds for you.',
        categories: ['crystalball', 'tarot'],
        rating: 4.6,
        reviewCount: 128,
        pricePerHour: 550,
        isApproved: true,
        availability: [],
        totalEarnings: 68000,
        completedSessions: 128,
    },
];

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// API Service Functions
export const api = {
    // Categories
    getCategories: async () => {
        await delay(300);
        return mockCategories;
    },

    // Advisors
    getAdvisors: async (filters) => {
        await delay(500);
        let filtered = [...mockAdvisors];

        if (filters?.categories && filters.categories.length > 0) {
            filtered = filtered.filter(advisor =>
                advisor.categories.some(cat => filters.categories?.includes(cat))
            );
        }

        if (filters?.minRating) {
            filtered = filtered.filter(advisor => advisor.rating >= filters.minRating);
        }

        if (filters?.maxPrice) {
            filtered = filtered.filter(advisor => advisor.pricePerHour <= filters.maxPrice);
        }

        if (filters?.minPrice) {
            filtered = filtered.filter(advisor => advisor.pricePerHour >= filters.minPrice);
        }

        if (filters?.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            filtered = filtered.filter(
                advisor =>
                    advisor.name.toLowerCase().includes(query) ||
                    advisor.bio.toLowerCase().includes(query)
            );
        }

        // Sorting
        if (filters?.sortBy) {
            filtered.sort((a, b) => {
                let comparison = 0;
                switch (filters.sortBy) {
                    case 'rating':
                        comparison = a.rating - b.rating;
                        break;
                    case 'price':
                        comparison = a.pricePerHour - b.pricePerHour;
                        break;
                    case 'reviews':
                        comparison = a.reviewCount - b.reviewCount;
                        break;
                    default:
                        comparison = 0;
                }
                return filters.sortOrder === 'desc' ? -comparison : comparison;
            });
        }

        return filtered;
    },

    getAdvisorById: async (id) => {
        await delay(300);
        return mockAdvisors.find(adv => adv.id === id) || null;
    },

    // Bookings
    getBookings: async (userId) => {
        await delay(400);
        // Mock bookings
        return [];
    },

    createBooking: async (bookingData) => {
        await delay(500);
        const newBooking = {
            id: Math.random().toString(36).substr(2, 9),
            ...bookingData,
            status: 'pending',
            paymentStatus: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        return newBooking;
    },

    updateBookingStatus: async (bookingId, status) => {
        await delay(300);
        // Mock update
    },

    // Reviews
    getReviewsForAdvisor: async (advisorId) => {
        await delay(400);
        // Mock reviews
        return [
            {
                id: '1',
                bookingId: 'b1',
                userId: 'u1',
                advisorId,
                rating: 5,
                comment: 'Amazing reading! Very accurate and insightful. Highly recommend!',
                createdAt: '2024-11-20T10:00:00Z',
                user: {
                    id: 'u1',
                    name: 'Sarah Johnson',
                    email: 'sarah@example.com',
                    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
                    role: 'user',
                    credits: 50,
                    createdAt: '2024-01-01T10:00:00Z',
                },
            },
            {
                id: '2',
                bookingId: 'b2',
                userId: 'u2',
                advisorId,
                rating: 4,
                comment: 'Very helpful and professional. Will book again!',
                createdAt: '2024-11-15T10:00:00Z',
                user: {
                    id: 'u2',
                    name: 'Michael Chen',
                    email: 'michael@example.com',
                    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
                    role: 'user',
                    credits: 100,
                    createdAt: '2024-02-01T10:00:00Z',
                },
            },
        ];
    },

    createReview: async (reviewData) => {
        await delay(400);
        const newReview = {
            id: Math.random().toString(36).substr(2, 9),
            ...reviewData,
            createdAt: new Date().toISOString(),
        };
        return newReview;
    },

    // Payments
    createPayment: async (paymentData) => {
        await delay(1000);
        const newPayment = {
            id: Math.random().toString(36).substr(2, 9),
            ...paymentData,
            status: 'success',
            transactionId: `TXN${Date.now()}`,
            createdAt: new Date().toISOString(),
        };
        return newPayment;
    },

    // Statistics
    getDashboardStats: async () => {
        await delay(400);
        return {
            totalUsers: 1250,
            totalAdvisors: 48,
            totalBookings: 3420,
            totalRevenue: 1580000,
            activeBookings: 23,
            pendingApprovals: 5,
        };
    },

    getAdvisorStats: async (advisorId) => {
        await delay(400);
        const advisor = mockAdvisors.find(a => a.id === advisorId);
        return {
            totalEarnings: advisor?.totalEarnings || 0,
            completedSessions: advisor?.completedSessions || 0,
            averageRating: advisor?.rating || 0,
            totalReviews: advisor?.reviewCount || 0,
            upcomingBookings: 5,
            thisMonthEarnings: 15000,
        };
    },
};
