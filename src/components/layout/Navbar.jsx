import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import logo from '../../assets/logo.png';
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
    History
} from 'lucide-react';

export const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsUserMenuOpen(false);
            }
        };

        if (isUserMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isUserMenuOpen]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="relative bg-white shadow-sm sticky top-0 z-50 border-b-2 border-purple-200">
            {/* Purple Diagonal Background - Top Right */}
            <div className="absolute top-0 right-0 w-[400px] h-full bg-gradient-to-br from-purple-600 to-purple-700 transform skew-x-[-20deg] origin-top-right translate-x-32 hidden lg:block"></div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 font-bold text-xl">
                        <img src={logo} alt="ดูดวงออนไลน์" className="w-10 h-10 object-contain" />
                        <span className="hidden md:block gradient-text">ดูดวงออนไลน์</span>
                    </Link>

                    {/* Desktop Navigation - Centered */}
                    <div className="hidden lg:flex items-center gap-8 absolute left-1/2 transform -translate-x-1/2">
                        <Link to="/advisors" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">
                            หมอดูทั้งหมด
                        </Link>
                        <Link to="/#features" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">
                            เกี่ยวกับเรา
                        </Link>
                        <Link to="/#contact" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">
                            ติดต่อเรา
                        </Link>
                    </div>

                    {/* Desktop Auth - Right Side */}
                    <div className="hidden lg:flex items-center gap-4 relative z-20">
                        {isAuthenticated ? (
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
                                                <div className="flex items-center gap-2 mt-3 bg-white/20 rounded-lg px-3 py-2">
                                                    <Wallet className="w-4 h-4" />
                                                    <span className="text-sm font-semibold">เครดิต: {user?.credits || 0} บาท</span>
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
                                                to="/profile"
                                                className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                onClick={() => setIsUserMenuOpen(false)}
                                            >
                                                <User className="w-5 h-5 text-gray-600" />
                                                <span className="text-gray-700 font-medium">โปรไฟล์ของฉัน</span>
                                            </Link>

                                            {user?.role === 'user' && (
                                                <>
                                                    <Link
                                                        to="/wallet"
                                                        className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                        onClick={() => setIsUserMenuOpen(false)}
                                                    >
                                                        <Wallet className="w-5 h-5 text-gray-600" />
                                                        <span className="text-gray-700 font-medium">กระเป๋าเงิน</span>
                                                    </Link>

                                                    <Link
                                                        to="/history"
                                                        className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 transition-colors"
                                                        onClick={() => setIsUserMenuOpen(false)}
                                                    >
                                                        <History className="w-5 h-5 text-gray-600" />
                                                        <span className="text-gray-700 font-medium">ประวัติการใช้งาน</span>
                                                    </Link>
                                                </>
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

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        {isMobileMenuOpen ? (
                            <X className="w-6 h-6" />
                        ) : (
                            <Menu className="w-6 h-6" />
                        )}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="lg:hidden py-4 border-t border-gray-200 bg-white">
                        <div className="flex flex-col gap-2">
                            <Link
                                to="/advisors"
                                className="px-4 py-3 hover:bg-purple-50 rounded-lg font-medium text-gray-700 hover:text-purple-600 transition"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                หมอดูทั้งหมด
                            </Link>
                            <Link
                                to="/#features"
                                className="px-4 py-3 hover:bg-purple-50 rounded-lg font-medium text-gray-700 hover:text-purple-600 transition"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                เกี่ยวกับเรา
                            </Link>
                            <Link
                                to="/#contact"
                                className="px-4 py-3 hover:bg-purple-50 rounded-lg font-medium text-gray-700 hover:text-purple-600 transition"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                ติดต่อเรา
                            </Link>

                            {isAuthenticated ? (
                                <>
                                    <div className="border-t border-gray-200 my-2" />
                                    <Link
                                        to="/profile"
                                        className="px-4 py-3 hover:bg-purple-50 rounded-lg font-medium text-gray-700 hover:text-purple-600 transition"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        โปรไฟล์
                                    </Link>
                                    <Link
                                        to="/my-bookings"
                                        className="px-4 py-3 hover:bg-purple-50 rounded-lg font-medium text-gray-700 hover:text-purple-600 transition"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        การจองของฉัน
                                    </Link>
                                    {user?.role === 'advisor' && (
                                        <Link
                                            to="/advisor-dashboard"
                                            className="px-4 py-3 hover:bg-purple-50 rounded-lg font-medium text-gray-700 hover:text-purple-600 transition"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            Dashboard หมอดู
                                        </Link>
                                    )}
                                    {user?.role === 'admin' && (
                                        <Link
                                            to="/admin"
                                            className="px-4 py-3 hover:bg-purple-50 rounded-lg font-medium text-gray-700 hover:text-purple-600 transition"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            Admin Panel
                                        </Link>
                                    )}
                                    <button
                                        onClick={() => {
                                            handleLogout();
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="px-4 py-3 hover:bg-red-50 rounded-lg font-medium text-red-600 text-left transition"
                                    >
                                        ออกจากระบบ
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="border-t border-gray-200 my-2" />
                                    <button
                                        onClick={() => {
                                            navigate('/login');
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="mx-4 bg-white border-2 border-purple-600 text-purple-600 px-6 py-3 rounded-full font-semibold hover:bg-purple-50 transition-all"
                                    >
                                        เข้าสู่ระบบ
                                    </button>
                                    <button
                                        onClick={() => {
                                            navigate('/register');
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="mx-4 bg-purple-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-purple-700 transition-all shadow-md border-2 border-white"
                                    >
                                        สมัครสมาชิก
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};
