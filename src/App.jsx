import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { Layout } from './components/layout/Layout';
import { AdminLayout } from './components/admin/AdminLayout';

// User Pages
import { LandingPage } from './pages/user/LandingPage';
import { LoginPage } from './pages/user/LoginPage';
import { RegisterPage } from './pages/user/RegisterPage';
import { ForgotPasswordPage } from './pages/user/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/user/ResetPasswordPage';
import { AdvisorsPage } from './pages/user/AdvisorsPage';
import { AdvisorDetailPage } from './pages/user/AdvisorDetailPage';
import { AdvisorProfilePage } from './pages/user/AdvisorProfilePage';
import { AdvisorProfilePage as AdvisorMyProfilePage } from './pages/advisor/AdvisorProfilePage';
import { ArticleDetailPage } from './pages/user/ArticleDetailPage';
import { ArticlesPage } from './pages/user/ArticlesPage';
import { BookingPage } from './pages/user/BookingPage';
import { ProfilePage } from './pages/user/ProfilePage';
import { MyBookingsPage } from './pages/user/MyBookingsPage';
import { CreditsPage } from './pages/user/CreditsPage';
import { LineCallbackPage } from './pages/user/LineCallbackPage';
import { BroadcastPage } from './pages/user/BroadcastPage';
import { BroadcastListPage } from './pages/user/BroadcastListPage';
import { BroadcastDetailPage } from './pages/user/BroadcastDetailPage';
import { MyFavoritesPage } from './pages/user/MyFavoritesPage';

// Advisor Pages
import { AdvisorDashboardPage } from './pages/advisor/AdvisorDashboardPage';
import { AdvisorSchedulePage } from './pages/advisor/AdvisorSchedulePage';
import { AdvisorRegistrationPage } from './pages/AdvisorRegistrationPage';
import { WithdrawalHistoryPage } from './pages/advisor/WithdrawalHistoryPage';
import { AdvisorPolicyPage } from './pages/advisor/AdvisorPolicyPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminManagementPage } from './pages/admin/AdminManagementPage';
import { AdminArticlesPage } from './pages/admin/AdminArticlesPage';
import { AdminBannersPage } from './pages/admin/AdminBannersPage';
import { AdminWithdrawalsPage } from './pages/admin/AdminWithdrawalsPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminAdvisorsPage } from './pages/admin/AdminAdvisorsPage';
import { AdminCreditsPage } from './pages/admin/AdminCreditsPage';
import { AdminCreditSettingsPage } from './pages/admin/AdminCreditSettingsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminTransactionPage } from './pages/admin/AdminTransactionPage';
import { AdminSpecialtiesPage } from './pages/admin/AdminSpecialtiesPage';
import { AdminSiteSettingsPage } from './pages/admin/AdminSiteSettingsPage';
import { AdminAdvisorPolicyPage } from './pages/admin/AdminAdvisorPolicyPage';
import { AdminRankSettingsPage } from './pages/admin/AdminRankSettingsPage';

// Shared Pages
import { VideoCallPage } from './pages/VideoCallPage';
import { ChatPage } from './pages/ChatPage';

// Legal Pages
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/TermsOfServicePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

// Payment Pages
import { PaymentPage } from './pages/PaymentPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { PaymentFailedPage } from './pages/PaymentFailedPage';

// Components
import { CookieConsent } from './components/ui/CookieConsent';
import { ProtectedRoute } from './components/ProtectedRoute';

import './styles/global.css';

function App() {
    // Audio Unlocker for Autoplay Policy
    React.useEffect(() => {
        const unlockAudio = () => {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                const ctx = new AudioContext();
                const buffer = ctx.createBuffer(1, 1, 22050);
                const source = ctx.createBufferSource();
                source.buffer = buffer;
                source.connect(ctx.destination);
                source.start(0);

                // Resume if suspended
                if (ctx.state === 'suspended') {
                    ctx.resume();
                }

                console.log('🔊 Audio Context Unlocked');
                window.removeEventListener('click', unlockAudio);
                window.removeEventListener('touchstart', unlockAudio);
                window.removeEventListener('keydown', unlockAudio);
            }
        };

        window.addEventListener('click', unlockAudio);
        window.addEventListener('touchstart', unlockAudio);
        window.addEventListener('keydown', unlockAudio);

        return () => {
            window.removeEventListener('click', unlockAudio);
            window.removeEventListener('touchstart', unlockAudio);
            window.removeEventListener('keydown', unlockAudio);
        };
    }, []);

    return (
        <HelmetProvider>
            <AuthProvider>
                <BrowserRouter>
                    <NotificationProvider>
                        <Routes>
                            {/* Admin Login - No Layout */}
                            <Route path="/admin/login" element={<AdminLoginPage />} />

                            {/* Admin Routes - Protected for admin role only */}
                            <Route path="/admin/dashboard" element={
                                <ProtectedRoute requiredRole="admin">
                                    <AdminDashboard />
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/users" element={
                                <ProtectedRoute requiredRole="admin">
                                    <AdminUsersPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/admins" element={
                                <ProtectedRoute requiredRole="admin">
                                    <AdminManagementPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/advisors" element={
                                <ProtectedRoute requiredRole="admin">
                                    <AdminAdvisorsPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/credits" element={
                                <ProtectedRoute requiredRole="admin">
                                    <AdminCreditsPage />
                                </ProtectedRoute>
                            } />


                            <Route path="/admin/credit-settings" element={
                                <ProtectedRoute requiredRole="admin">
                                    <AdminCreditSettingsPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/rank-settings" element={
                                <ProtectedRoute requiredRole="admin">
                                    <AdminRankSettingsPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/site-settings" element={
                                <ProtectedRoute requiredRole="admin">
                                    <AdminLayout>
                                        <AdminSiteSettingsPage />
                                    </AdminLayout>
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/advisor-policy" element={
                                <ProtectedRoute requiredRole="admin">
                                    <AdminLayout>
                                        <AdminAdvisorPolicyPage />
                                    </AdminLayout>
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/banners" element={<AdminBannersPage />} />
                            <Route path="/admin/withdrawals" element={<AdminWithdrawalsPage />} />
                            <Route path="/admin/reviews" element={<AdminReviewsPage />} />
                            <Route path="/admin/articles" element={<AdminArticlesPage />} />
                            <Route path="/admin/bookings" element={
                                <AdminLayout>
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">การจอง</h1>
                                        <p className="text-gray-600">จัดการการจองทั้งหมดในระบบ</p>
                                    </div>
                                </AdminLayout>
                            } />
                            <Route path="/admin/reviews" element={
                                <AdminLayout>
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">รีวิว</h1>
                                        <p className="text-gray-600">จัดการรีวิวและคะแนนทั้งหมด</p>
                                    </div>
                                </AdminLayout>
                            } />

                            <Route path="/admin/reports" element={
                                <AdminLayout>
                                    <AdminReportsPage />
                                </AdminLayout>
                            } />
                            <Route path="/admin/transactions" element={
                                <AdminLayout>
                                    <AdminTransactionPage />
                                </AdminLayout>
                            } />
                            <Route path="/admin/specialties" element={
                                <AdminLayout>
                                    <AdminSpecialtiesPage />
                                </AdminLayout>
                            } />
                            <Route path="/admin/settings" element={
                                <AdminLayout>
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">ตั้งค่า</h1>
                                        <p className="text-gray-600">ตั้งค่าระบบและการแจ้งเตือน</p>
                                    </div>
                                </AdminLayout>
                            } />
                            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

                            {/* Auth Routes - No Layout */}
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                            <Route path="/reset-password/:resetToken" element={<ResetPasswordPage />} />
                            <Route path="/auth/line/callback" element={<LineCallbackPage />} />

                            {/* Main App Routes with Layout */}
                            <Route element={<Layout />}>
                                {/* Public Routes */}
                                <Route path="/" element={<LandingPage />} />
                                <Route path="/advisors" element={<AdvisorsPage />} />
                                <Route path="/advisor/:id" element={<AdvisorDetailPage />} />
                                <Route path="/advisor-profile/:id" element={<AdvisorProfilePage />} />
                                <Route path="/articles" element={<ArticlesPage />} />
                                <Route path="/article/:id" element={<ArticleDetailPage />} />

                                {/* User Routes */}
                                <Route path="/booking/:advisorId" element={<BookingPage />} />
                                <Route path="/profile" element={<ProfilePage />} />
                                <Route path="/my-bookings" element={<MyBookingsPage />} />
                                <Route path="/credits" element={<CreditsPage />} />
                                <Route path="/wallet" element={<CreditsPage />} />
                                <Route path="/history" element={<MyBookingsPage />} />
                                <Route path="/settings" element={<ProfilePage />} />
                                <Route path="/broadcast" element={<BroadcastPage />} />
                                <Route path="/broadcasts" element={<BroadcastListPage />} />
                                <Route path="/broadcast/:id" element={<BroadcastDetailPage />} />
                                <Route path="/favorites" element={
                                    <ProtectedRoute>
                                        <MyFavoritesPage />
                                    </ProtectedRoute>
                                } />
                                <Route path="/chat/:bookingId" element={<ChatPage />} />

                                {/* Advisor Routes */}
                                <Route path="/advisor-dashboard" element={<AdvisorDashboardPage />} />
                                <Route path="/advisor/policy" element={
                                    <ProtectedRoute requiredRole="advisor">
                                        <AdvisorPolicyPage />
                                    </ProtectedRoute>
                                } />
                                <Route path="/advisor/withdrawals" element={
                                    <ProtectedRoute requiredRole="advisor">
                                        <WithdrawalHistoryPage />
                                    </ProtectedRoute>
                                } />
                                <Route path="/advisor-profile" element={
                                    <ProtectedRoute requiredRole="advisor">
                                        <AdvisorMyProfilePage />
                                    </ProtectedRoute>
                                } />
                                <Route path="/advisor-schedule" element={<AdvisorSchedulePage />} />
                                <Route path="/become-advisor" element={<AdvisorRegistrationPage />} />

                                {/* Video Call */}
                                <Route path="/call/:bookingId" element={<VideoCallPage />} />

                                {/* Payment */}
                                <Route path="/payment" element={<PaymentPage />} />
                                <Route path="/payment-success" element={<PaymentSuccessPage />} />
                                <Route path="/payment-failed" element={<PaymentFailedPage />} />

                                {/* Legal Pages */}
                                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                                <Route path="/terms" element={<TermsOfServicePage />} />
                                <Route path="/about" element={<AboutPage />} />
                                <Route path="/contact" element={<ContactPage />} />
                            </Route>

                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>

                        {/* Cookie Consent Banner */}
                        <CookieConsent />
                    </NotificationProvider>
                </BrowserRouter>
            </AuthProvider>
        </HelmetProvider >
    );
}

export default App;
