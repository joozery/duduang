import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import logo from '../../assets/logo24.png';
import {
    Menu,
    X,
    User,
    Calendar,
    LogOut,
    LayoutDashboard,
    Bell,
    Settings,
    Wallet,
    Heart,
    History,
    MessageSquare,
    CheckCircle,
    Radio,
    Home,
    Users,
    Info,
    PhoneCall
} from 'lucide-react';

export const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [mobileMenuMode, setMobileMenuMode] = useState('general'); // 'general' or 'advisor'
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const dropdownRef = useRef(null);
    const notificationRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsUserMenuOpen(false);
            }
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setIsNotificationOpen(false);
            }
        };

        if (isUserMenuOpen || isNotificationOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isUserMenuOpen, isNotificationOpen]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <>
            <nav className="fixed top-0 left-0 right-0 bg-white shadow-sm z-50 border-b border-gray-200">
                {/* Purple Diagonal Background - Top Right */}
                <div className="absolute top-0 right-0 w-[400px] h-full bg-gradient-to-br from-purple-600 to-purple-700 transform skew-x-[-20deg] origin-top-right translate-x-32 hidden lg:block"></div>

                <div className="container mx-auto px-6 relative z-10">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link to="/" className="flex items-center gap-3 relative z-50 -ml-4">
                            <img src={logo} alt="ดูดวง24.com" className="h-10 w-auto object-contain drop-shadow-sm filter" />

                        </Link>

                        {/* Desktop Navigation - Centered */}
                        <div className="hidden lg:flex items-center gap-8 absolute left-1/2 transform -translate-x-1/2">
                            <Link to="/advisors" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">
                                หมอดูทั้งหมด
                            </Link>
                            <Link to="/broadcasts" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">
                                บรอดแคสต์
                            </Link>
                            <Link to="/about" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">
                                เกี่ยวกับเรา
                            </Link>
                            <Link to="/contact" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">
                                ติดต่อเรา
                            </Link>
                        </div>

                        {/* Desktop Auth - Right Side */}
                        <div className="hidden lg:flex items-center gap-4 relative z-20">
                            {isAuthenticated && user?.role !== 'advisor' && (
                                <Link to="/credits">
                                    <Button variant="outline" className="flex items-center gap-2 border-primary-200 hover:bg-primary-50">
                                        <div className="w-5 h-5 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                                            ฿
                                        </div>
                                        <span className="font-semibold text-primary-700">{user?.credits || 0}</span>
                                        <span className="text-gray-500 text-sm">เติมเครดิต</span>
                                    </Button>
                                </Link>
                            )}
                            {isAuthenticated ? (
                                <>
                                    {/* Notification Bell */}
                                    <div className="relative" ref={notificationRef}>
                                        <button
                                            onClick={() => {
                                                console.log('Notification clicked, current state:', isNotificationOpen);
                                                setIsNotificationOpen(!isNotificationOpen);
                                            }}
                                            className="relative p-2 hover:bg-gray-100 rounded-full transition-all"
                                        >
                                            <Bell className="w-6 h-6 text-gray-700" />
                                            {unreadCount > 0 && (
                                                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                                    {unreadCount > 9 ? '9+' : unreadCount}
                                                </span>
                                            )}
                                        </button>

                                        {/* Notification Dropdown */}
                                        {isNotificationOpen && (
                                            <div
                                                className="absolute right-0 top-full mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
                                                style={{ zIndex: 9999, maxHeight: '500px' }}
                                            >
                                                {/* Header */}
                                                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-4 text-white flex items-center justify-between">
                                                    <h3 className="font-bold text-lg">การแจ้งเตือน</h3>
                                                    {unreadCount > 0 && (
                                                        <button
                                                            onClick={() => {
                                                                markAllAsRead();
                                                            }}
                                                            className="text-sm text-purple-100 hover:text-white underline"
                                                        >
                                                            อ่านทั้งหมด
                                                        </button>
                                                    )}
                                                </div>

                                                {/* Notifications List */}
                                                <div className="max-h-96 overflow-y-auto">
                                                    {notifications.length === 0 ? (
                                                        <div className="p-8 text-center text-gray-500">
                                                            <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                                            <p>ยังไม่มีการแจ้งเตือน</p>
                                                        </div>
                                                    ) : (
                                                        <div className="divide-y divide-gray-100">
                                                            {notifications.map((notification) => (
                                                                <div
                                                                    key={notification.id}
                                                                    className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${!notification.isRead ? 'bg-purple-50' : ''
                                                                        }`}
                                                                    onClick={() => {
                                                                        if (!notification.isRead) {
                                                                            markAsRead(notification.id);
                                                                        }
                                                                        if (notification.link) {
                                                                            navigate(notification.link);
                                                                            setIsNotificationOpen(false);
                                                                        }
                                                                    }}
                                                                >
                                                                    <div className="flex items-start gap-3">
                                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${notification.type === 'message' ? 'bg-blue-100' :
                                                                            notification.type === 'booking' ? 'bg-green-100' :
                                                                                notification.type === 'payment' ? 'bg-yellow-100' :
                                                                                    'bg-purple-100'
                                                                            }`}>
                                                                            {notification.type === 'message' ? (
                                                                                <MessageSquare className="w-5 h-5 text-blue-600" />
                                                                            ) : notification.type === 'booking' ? (
                                                                                <Calendar className="w-5 h-5 text-green-600" />
                                                                            ) : (
                                                                                <Bell className="w-5 h-5 text-purple-600" />
                                                                            )}
                                                                        </div>
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className={`text-sm font-semibold ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                                                                                {notification.title}
                                                                            </p>
                                                                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                                                                {notification.message}
                                                                            </p>
                                                                            <p className="text-xs text-gray-400 mt-1">
                                                                                {new Date(notification.createdAt).toLocaleString('th-TH', {
                                                                                    month: 'short',
                                                                                    day: 'numeric',
                                                                                    hour: '2-digit',
                                                                                    minute: '2-digit'
                                                                                })}
                                                                            </p>
                                                                        </div>
                                                                        {!notification.isRead && (
                                                                            <div className="w-2 h-2 bg-purple-600 rounded-full flex-shrink-0 mt-2"></div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="relative" ref={dropdownRef}>
                                        <button
                                            onClick={() => {
                                                console.log('Dropdown clicked, current state:', isUserMenuOpen);
                                                setIsUserMenuOpen(!isUserMenuOpen);
                                            }}
                                            className="flex items-center gap-2 bg-white hover:bg-gray-50 rounded-full px-4 py-2 transition-all shadow-sm border border-gray-200"
                                        >
                                            <Avatar src={user?.avatar} fallback={user?.name} size="sm" />
                                            <span className="font-semibold text-gray-900">{user?.name}</span>
                                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </button>

                                        {/* Enhanced User Dropdown */}
                                        {isUserMenuOpen && (
                                            <div
                                                className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
                                                style={{ zIndex: 9999 }}
                                            >
                                                {/* User Info Header */}
                                                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-4 text-white">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <Avatar src={user?.avatar} fallback={user?.name} size="md" />
                                                        <div className="flex-1">
                                                            <p className="font-bold text-base">{user?.name}</p>
                                                            <p className="text-xs text-purple-100">{user?.email}</p>
                                                        </div>
                                                    </div>
                                                    {user?.role === 'user' && (
                                                        <div className="mt-4 bg-white/20 backdrop-blur-sm rounded-xl p-3 flex items-center gap-3 border border-white/10">
                                                            <Wallet className="w-5 h-5 text-white" />
                                                            <span className="text-white font-semibold text-lg">เครดิต: {user?.credits || 0} เครดิต</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Menu Items */}
                                                <div className="py-2">
                                                    {/* Dashboard Links */}
                                                    {user?.role === 'advisor' && (
                                                        <>
                                                            <Link
                                                                to="/advisor-dashboard"
                                                                className="flex items-center gap-3 px-5 py-3 hover:bg-purple-50 transition-colors group"
                                                                onClick={() => setIsUserMenuOpen(false)}
                                                            >
                                                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                                                                    <LayoutDashboard className="w-5 h-5 text-purple-600" />
                                                                </div>
                                                                <div className="flex-1">
                                                                    <p className="font-semibold text-gray-900">Dashboard หมอดู</p>
                                                                    <p className="text-xs text-gray-500">จัดการบริการของคุณ</p>
                                                                </div>
                                                            </Link>
                                                            <Link
                                                                to={`/advisor/${user?.advisorId || user?.id}`}
                                                                className="flex items-center gap-3 px-5 py-3 hover:bg-purple-50 transition-colors group"
                                                                onClick={() => setIsUserMenuOpen(false)}
                                                            >
                                                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                                                                    <User className="w-5 h-5 text-blue-600" />
                                                                </div>
                                                                <div className="flex-1">
                                                                    <p className="font-semibold text-gray-900">หน้าร้านของฉัน</p>
                                                                    <p className="text-xs text-gray-500">ดูหน้าโปรไฟล์ฝั่งลูกค้า</p>
                                                                </div>
                                                            </Link>
                                                            <div className="border-t border-gray-100 my-2" />
                                                        </>
                                                    )}

                                                    {user?.role === 'admin' && (
                                                        <>
                                                            <Link
                                                                to="/admin"
                                                                className="flex items-center gap-3 px-5 py-3 hover:bg-purple-50 transition-colors group"
                                                                onClick={() => setIsUserMenuOpen(false)}
                                                            >
                                                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                                                                    <LayoutDashboard className="w-5 h-5 text-purple-600" />
                                                                </div>
                                                                <div className="flex-1">
                                                                    <p className="font-semibold text-gray-900">Admin Panel</p>
                                                                    <p className="text-xs text-gray-500">จัดการระบบ</p>
                                                                </div>
                                                            </Link>
                                                            <div className="border-t border-gray-100 my-2" />
                                                        </>
                                                    )}

                                                    {/* User Menu Items */}
                                                    <Link
                                                        to={user?.role === 'advisor' ? '/advisor-profile' : '/profile'}
                                                        className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                        onClick={() => setIsUserMenuOpen(false)}
                                                    >
                                                        <User className="w-5 h-5 text-gray-600" />
                                                        <span className="text-gray-700 font-medium">โปรไฟล์ของฉัน</span>
                                                    </Link>

                                                    {user?.role === 'user' && (
                                                        <Link
                                                            to="/broadcasts"
                                                            className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                            onClick={() => setIsUserMenuOpen(false)}
                                                        >
                                                            <Radio className="w-5 h-5 text-gray-600" />
                                                            <span className="text-gray-700 font-medium">บรอดแคสต์</span>
                                                        </Link>
                                                    )}

                                                    <Link
                                                        to="/history"
                                                        className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                        onClick={() => setIsUserMenuOpen(false)}
                                                    >
                                                        <History className="w-5 h-5 text-gray-600" />
                                                        <span className="text-gray-700 font-medium">ประวัติการใช้งาน</span>
                                                    </Link>

                                                    <Link
                                                        to="/my-bookings"
                                                        className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                        onClick={() => setIsUserMenuOpen(false)}
                                                    >
                                                        {user?.role === 'advisor' ? <History className="w-5 h-5 text-gray-600" /> : <MessageSquare className="w-5 h-5 text-gray-600" />}
                                                        <span className="text-gray-700 font-medium">{user?.role === 'advisor' ? 'ประวัติ' : 'รายการดูดวงของฉัน'}</span>
                                                    </Link>

                                                    {user?.role === 'user' && (
                                                        <Link
                                                            to="/wallet"
                                                            className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                            onClick={() => setIsUserMenuOpen(false)}
                                                        >
                                                            <Wallet className="w-5 h-5 text-gray-600" />
                                                            <span className="text-gray-700 font-medium">กระเป๋าเงิน</span>
                                                        </Link>
                                                    )}

                                                    {user?.role === 'user' && (
                                                        <Link
                                                            to="/favorites"
                                                            className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                            onClick={() => setIsUserMenuOpen(false)}
                                                        >
                                                            <Heart className="w-5 h-5 text-gray-600" />
                                                            <span className="text-gray-700 font-medium">รายการหมอดูที่ถูกใจ</span>
                                                        </Link>
                                                    )}

                                                    <Link
                                                        to="/settings"
                                                        className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                        onClick={() => setIsUserMenuOpen(false)}
                                                    >
                                                        <Settings className="w-5 h-5 text-gray-600" />
                                                        <span className="text-gray-700 font-medium">ตั้งค่า</span>
                                                    </Link>

                                                    <div className="border-t border-gray-100 my-2" />

                                                    {/* Logout Button */}
                                                    <button
                                                        onClick={handleLogout}
                                                        className="flex items-center gap-3 px-5 py-2.5 hover:bg-red-50 transition-colors w-full text-left group"
                                                    >
                                                        <LogOut className="w-5 h-5 text-red-600" />
                                                        <span className="text-red-600 font-semibold">ออกจากระบบ</span>
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => navigate('/login')}
                                        className="bg-white text-purple-700 px-6 py-2 rounded-full font-semibold hover:bg-gray-50 transition-all shadow-sm border-2 border-purple-600"
                                    >
                                        เข้าสู่ระบบ
                                    </button>
                                    <button
                                        onClick={() => navigate('/register')}
                                        className="bg-purple-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-purple-700 transition-all shadow-md border-2 border-white"
                                    >
                                        สมัครสมาชิก
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Mobile Menu Buttons - Notification + Hamburger */}
                        <div className="lg:hidden flex items-center gap-2">
                            {isAuthenticated && (
                                <button
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        setIsNotificationOpen(!isNotificationOpen);
                                    }}
                                    className="relative p-2 hover:bg-gray-100 rounded-full transition-all"
                                >
                                    <Bell className="w-6 h-6 text-gray-700" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </span>
                                    )}
                                </button>
                            )}
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition"
                            >
                                {isMobileMenuOpen ? (
                                    <X className="w-6 h-6" />
                                ) : (
                                    <Menu className="w-6 h-6" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Mobile Menu */}
                    {isMobileMenuOpen && (
                        <div className="lg:hidden absolute top-full left-0 right-0 py-4 border-t border-gray-200 bg-white shadow-lg overflow-y-auto max-h-[80vh]">
                            <div className="flex flex-col gap-2">
                                {isAuthenticated && user?.role === 'advisor' && (
                                    <div className="px-4 mb-2">
                                        <div className="flex p-1 bg-gray-100 rounded-xl">
                                            <button
                                                onClick={() => setMobileMenuMode('general')}
                                                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mobileMenuMode === 'general' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500'}`}
                                            >
                                                ทั่วไป
                                            </button>
                                            <button
                                                onClick={() => setMobileMenuMode('advisor')}
                                                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mobileMenuMode === 'advisor' ? 'bg-purple-600 text-white shadow-sm' : 'text-gray-500'}`}
                                            >
                                                สำนักดูดวง
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {(!isAuthenticated || (user?.role === 'advisor' && mobileMenuMode === 'general') || (user?.role !== 'advisor')) && (
                                    <>
                                        <div className="px-4 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                            เมนูหลัก
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 px-4">
                                            <Link
                                                to="/"
                                                className="p-3 bg-gray-50 hover:bg-purple-50 rounded-xl font-medium text-gray-700 transition flex flex-col items-center gap-1"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                            >
                                                <Home className="w-5 h-5 text-gray-400" />
                                                <span className="text-xs">หน้าแรก</span>
                                            </Link>
                                            <Link
                                                to="/advisors"
                                                className="p-3 bg-gray-50 hover:bg-purple-50 rounded-xl font-medium text-gray-700 transition flex flex-col items-center gap-1"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                            >
                                                <Users className="w-5 h-5 text-gray-400" />
                                                <span className="text-xs">หมอดูทั้งหมด</span>
                                            </Link>
                                            <Link
                                                to="/about"
                                                className="p-3 bg-gray-50 hover:bg-purple-50 rounded-xl font-medium text-gray-700 transition flex flex-col items-center gap-1"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                            >
                                                <Info className="w-5 h-5 text-gray-400" />
                                                <span className="text-xs">เกี่ยวกับเรา</span>
                                            </Link>
                                            <Link
                                                to="/contact"
                                                className="p-3 bg-gray-50 hover:bg-purple-50 rounded-xl font-medium text-gray-700 transition flex flex-col items-center gap-1"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                            >
                                                <PhoneCall className="w-5 h-5 text-gray-400" />
                                                <span className="text-xs">ติดต่อเรา</span>
                                            </Link>
                                        </div>

                                        {isAuthenticated && (
                                            <>
                                                <div className="px-4 pt-4 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                                    บัญชีของฉัน
                                                </div>
                                                <Link
                                                    to={user?.role === 'advisor' ? '/advisor-profile' : '/profile'}
                                                    className="px-4 py-2 hover:bg-purple-50 rounded-lg font-medium text-gray-700 transition flex items-center gap-3"
                                                    onClick={() => setIsMobileMenuOpen(false)}
                                                >
                                                    <User className="w-5 h-5 text-gray-400" />
                                                    <span>แก้ไขโปรไฟล์</span>
                                                </Link>
                                                {user?.role === 'user' && (
                                                    <Link
                                                        to="/favorites"
                                                        className="px-4 py-2 hover:bg-purple-50 rounded-lg font-medium text-gray-700 transition flex items-center gap-3"
                                                        onClick={() => setIsMobileMenuOpen(false)}
                                                    >
                                                        <Heart className="w-5 h-5 text-pink-500" />
                                                        <span>รายการโปรด</span>
                                                    </Link>
                                                )}
                                                <Link
                                                    to="/history"
                                                    className="px-4 py-2 hover:bg-purple-50 rounded-lg font-medium text-gray-700 transition flex items-center gap-3"
                                                    onClick={() => setIsMobileMenuOpen(false)}
                                                >
                                                    <History className="w-5 h-5 text-gray-400" />
                                                    <span>ประวัติการใช้งาน</span>
                                                </Link>
                                                {user?.role === 'user' && (
                                                    <Link
                                                        to="/credits"
                                                        className="px-4 py-2 hover:bg-purple-50 rounded-lg font-medium text-gray-700 transition flex items-center gap-3"
                                                        onClick={() => setIsMobileMenuOpen(false)}
                                                    >
                                                        <Wallet className="w-5 h-5 text-yellow-500" />
                                                        <span>กระเป๋าเงิน: {user?.credits || 0}</span>
                                                    </Link>
                                                )}
                                            </>
                                        )}
                                    </>
                                )}

                                {isAuthenticated && user?.role === 'advisor' && mobileMenuMode === 'advisor' && (
                                    <>
                                        <div className="px-4 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">
                                            แผงควบคุมหมอดู
                                        </div>
                                        <div className="px-4 space-y-2">
                                            <Link
                                                to="/advisor-dashboard"
                                                className="p-4 bg-purple-600 text-white rounded-2xl font-bold shadow-lg shadow-purple-200 flex items-center justify-between group"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <LayoutDashboard className="w-6 h-6" />
                                                    <span>Dashboard หมอดู</span>
                                                </div>
                                                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                                                    →
                                                </div>
                                            </Link>

                                            <div className="grid grid-cols-2 gap-3">
                                                <Link
                                                    to={`/advisor/${user?.advisorId || user?.id}`}
                                                    className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-col items-center gap-2 text-center"
                                                    onClick={() => setIsMobileMenuOpen(false)}
                                                >
                                                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
                                                        <User className="w-5 h-5 text-blue-500" />
                                                    </div>
                                                    <span className="text-sm font-semibold text-gray-700">สำนักของฉัน</span>
                                                </Link>
                                                <Link
                                                    to="/my-bookings"
                                                    className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-col items-center gap-2 text-center"
                                                    onClick={() => setIsMobileMenuOpen(false)}
                                                >
                                                    <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center">
                                                        <History className="w-5 h-5 text-green-500" />
                                                    </div>
                                                    <span className="text-sm font-semibold text-gray-700">ประวัติ</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="border-t border-gray-100 mx-4 my-2" />

                                {isAuthenticated ? (
                                    <button
                                        onClick={handleLogout}
                                        className="mx-4 py-3 text-red-600 font-bold flex items-center justify-center gap-2 hover:bg-red-50 rounded-xl transition"
                                    >
                                        <LogOut className="w-5 h-5" />
                                        <span>ออกจากระบบ</span>
                                    </button>
                                ) : (
                                    <div className="flex flex-col gap-2 px-4">
                                        <button
                                            onClick={() => {
                                                navigate('/login');
                                                setIsMobileMenuOpen(false);
                                            }}
                                            className="w-full bg-white border-2 border-purple-600 text-purple-600 py-3 rounded-xl font-bold"
                                        >
                                            เข้าสู่ระบบ
                                        </button>
                                        <button
                                            onClick={() => {
                                                navigate('/register');
                                                setIsMobileMenuOpen(false);
                                            }}
                                            className="w-full bg-purple-600 text-white py-3 rounded-xl font-bold shadow-md"
                                        >
                                            สมัครสมาชิก
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </nav >

            {/* Mobile Notification Popup */}
            {
                isAuthenticated && isNotificationOpen && (
                    <>
                        {/* Backdrop Overlay */}
                        <div
                            className="fixed inset-0 bg-black/50 z-[9998] lg:hidden backdrop-blur-sm transition-opacity"
                            onClick={() => setIsNotificationOpen(false)}
                        />

                        {/* Popup Content */}
                        <div className="lg:hidden fixed top-20 left-4 right-4 bg-white rounded-2xl shadow-2xl z-[9999] overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-gray-100">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-4 text-white flex items-center justify-between shadow-sm">
                                <div className="flex items-center gap-2">
                                    <Bell className="w-5 h-5" />
                                    <h3 className="font-bold text-base">การแจ้งเตือน</h3>
                                </div>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={() => {
                                            markAllAsRead();
                                        }}
                                        className="text-white text-xs bg-white/20 px-2 py-1 rounded-full hover:bg-white/30 transition-colors"
                                    >
                                        อ่านทั้งหมด
                                    </button>
                                )}
                            </div>

                            {/* Notifications List */}
                            <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                                {notifications.length === 0 ? (
                                    <div className="py-12 px-6 text-center text-gray-500 flex flex-col items-center">
                                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                            <Bell className="w-8 h-8 text-gray-300" />
                                        </div>
                                        <p className="text-base font-medium text-gray-900">ไม่มีการแจ้งเตือนใหม่</p>
                                        <p className="text-sm text-gray-500 mt-1">เราจะแจ้งให้คุณทราบเมื่อมีความเคลื่อนไหว</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {notifications.map((notification) => (
                                            <div
                                                key={notification.id}
                                                className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer relative ${!notification.isRead ? 'bg-purple-50/60' : ''
                                                    }`}
                                                onClick={() => {
                                                    if (!notification.isRead) {
                                                        markAsRead(notification.id);
                                                    }
                                                    if (notification.link) {
                                                        navigate(notification.link);
                                                        setIsNotificationOpen(false);
                                                    }
                                                }}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${notification.type === 'message' ? 'bg-blue-100' :
                                                        notification.type === 'booking' ? 'bg-green-100' :
                                                            notification.type === 'payment' ? 'bg-yellow-100' :
                                                                'bg-purple-100'
                                                        }`}>
                                                        {notification.type === 'message' ? (
                                                            <MessageSquare className="w-5 h-5 text-blue-600" />
                                                        ) : notification.type === 'booking' ? (
                                                            <Calendar className="w-5 h-5 text-green-600" />
                                                        ) : (
                                                            <Bell className="w-5 h-5 text-purple-600" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <p className={`text-sm font-bold ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                                                                {notification.title}
                                                            </p>
                                                            <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">
                                                                {new Date(notification.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                                                            {notification.message}
                                                        </p>
                                                        <p className="text-[10px] text-gray-400 mt-2 flex items-center gap-1">
                                                            <History className="w-3 h-3" />
                                                            {new Date(notification.createdAt).toLocaleDateString('th-TH', {
                                                                day: 'numeric',
                                                                month: 'short',
                                                                year: '2-digit'
                                                            })}
                                                        </p>
                                                    </div>
                                                    {!notification.isRead && (
                                                        <div className="absolute top-4 right-2 w-2 h-2 bg-red-500 rounded-full shadow-sm ring-2 ring-white"></div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-3 bg-gray-50 border-t border-gray-100 text-center">
                                <button
                                    onClick={() => setIsNotificationOpen(false)}
                                    className="text-sm text-gray-600 font-medium w-full py-2 rounded-lg hover:bg-gray-100 transition-colors"
                                >
                                    ปิดหน้าต่าง
                                </button>
                            </div>
                        </div>
                    </>
                )
            }
        </>
    );
};
