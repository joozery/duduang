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
import { AdvisorsPage } from './pages/user/AdvisorsPage';
import { AdvisorDetailPage } from './pages/user/AdvisorDetailPage';
import { AdvisorProfilePage } from './pages/user/AdvisorProfilePage';
import { ArticleDetailPage } from './pages/user/ArticleDetailPage';
import { ArticlesPage } from './pages/user/ArticlesPage';
import { BookingPage } from './pages/user/BookingPage';
import { ProfilePage } from './pages/user/ProfilePage';
import { MyBookingsPage } from './pages/user/MyBookingsPage';
import { CreditsPage } from './pages/user/CreditsPage';

// Advisor Pages
import { AdvisorDashboardPage } from './pages/advisor/AdvisorDashboardPage';
import { AdvisorSchedulePage } from './pages/advisor/AdvisorSchedulePage';
import { AdvisorRegistrationPage } from './pages/AdvisorRegistrationPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminManagementPage } from './pages/admin/AdminManagementPage';
import { AdminArticlesPage } from './pages/admin/AdminArticlesPage';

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
import { ProtectedRoute } from './components/ProtectedRoute';

import './styles/global.css';

function App() {
    return (
        <HelmetProvider>
            <AuthProvider>
                <NotificationProvider>
                    <BrowserRouter>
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
                                <AdminLayout>
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">จัดการหมอดู</h1>
                                        <p className="text-gray-600">จัดการข้อมูลหมอดูทั้งหมดในระบบ</p>
                                    </div>
                                </AdminLayout>
                            } />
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
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">รายงาน</h1>
                                        <p className="text-gray-600">ดูรายงานและสถิติต่างๆ</p>
                                    </div>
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
                                <Route path="/chat/:bookingId" element={<ChatPage />} />

                                {/* Advisor Routes */}
                                <Route path="/advisor-dashboard" element={<AdvisorDashboardPage />} />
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
                            </Route>

                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>

                        {/* Cookie Consent Banner */}
                        <CookieConsent />
                    </BrowserRouter>
                </NotificationProvider>
            </AuthProvider>
        </HelmetProvider>
    );
}

export default App;
