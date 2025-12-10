import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { Layout } from './components/layout/Layout';

// User Pages
import { LandingPage } from './pages/user/LandingPage';
import { LoginPage } from './pages/user/LoginPage';
import { RegisterPage } from './pages/user/RegisterPage';
import { AdvisorsPage } from './pages/user/AdvisorsPage';
import { AdvisorDetailPage } from './pages/user/AdvisorDetailPage';
import { BookingPage } from './pages/user/BookingPage';
import { ProfilePage } from './pages/user/ProfilePage';
import { MyBookingsPage } from './pages/user/MyBookingsPage';
import { CreditsPage } from './pages/user/CreditsPage';

// Advisor Pages
import { AdvisorDashboardPage } from './pages/advisor/AdvisorDashboardPage';
import { AdvisorSchedulePage } from './pages/advisor/AdvisorSchedulePage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminAdvisorsPage } from './pages/admin/AdminAdvisorsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';

// Shared Pages
import { VideoCallPage } from './pages/VideoCallPage';
import { ChatPage } from './pages/ChatPage';

// Legal Pages
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/TermsOfServicePage';

// Payment Pages
import { PaymentPage } from './pages/PaymentPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { PaymentFailedPage } from './pages/PaymentFailedPage';

// Components
import { CookieConsent } from './components/ui/CookieConsent';

import './styles/global.css';

function App() {
    return (
        <AuthProvider>
            <NotificationProvider>
                <BrowserRouter>
                    <Layout>
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/" element={<LandingPage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route path="/advisors" element={<AdvisorsPage />} />
                            <Route path="/advisor/:id" element={<AdvisorDetailPage />} />

                            {/* User Routes */}
                            <Route path="/booking/:advisorId" element={<BookingPage />} />
                            <Route path="/profile" element={<ProfilePage />} />
                            <Route path="/my-bookings" element={<MyBookingsPage />} />
                            <Route path="/credits" element={<CreditsPage />} />
                            <Route path="/chat/:bookingId" element={<ChatPage />} />

                            {/* Advisor Routes */}
                            <Route path="/advisor-dashboard" element={<AdvisorDashboardPage />} />
                            <Route path="/advisor-schedule" element={<AdvisorSchedulePage />} />

                            {/* Admin Routes */}
                            <Route path="/admin" element={<AdminDashboardPage />} />
                            <Route path="/admin/users" element={<AdminUsersPage />} />
                            <Route path="/admin/advisors" element={<AdminAdvisorsPage />} />
                            <Route path="/admin/categories" element={<AdminCategoriesPage />} />

                            {/* Video Call */}
                            <Route path="/call/:bookingId" element={<VideoCallPage />} />

                            {/* Payment */}
                            <Route path="/payment" element={<PaymentPage />} />
                            <Route path="/payment-success" element={<PaymentSuccessPage />} />
                            <Route path="/payment-failed" element={<PaymentFailedPage />} />

                            {/* Legal Pages */}
                            <Route path="/privacy" element={<PrivacyPolicyPage />} />
                            <Route path="/terms" element={<TermsOfServicePage />} />

                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </Layout>

                    {/* Cookie Consent Banner */}
                    <CookieConsent />
                </BrowserRouter>
            </NotificationProvider>
        </AuthProvider>
    );
}

export default App;
