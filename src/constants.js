// User Roles
export const UserRoles = {
    USER: 'user',
    ADVISOR: 'advisor',
    ADMIN: 'admin'
};

export const LoginMethods = {
    EMAIL: 'email',
    PHONE: 'phone',
    GOOGLE: 'google',
    FACEBOOK: 'facebook'
};

// Status Constants
export const BookingStatus = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
};

export const PaymentStatus = {
    PENDING: 'pending',
    PAID: 'paid',
    REFUNDED: 'refunded'
};

export const PaymentMethods = {
    CREDIT_CARD: 'credit_card',
    PROMPTPAY: 'promptpay',
    CREDITS: 'credits'
};

export const NotificationTypes = {
    BOOKING: 'booking',
    PAYMENT: 'payment',
    REVIEW: 'review',
    SYSTEM: 'system'
};

export const CallSessionStatus = {
    WAITING: 'waiting',
    ACTIVE: 'active',
    ENDED: 'ended'
};
