import React, { useState } from 'react';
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
    Bell
} from 'lucide-react';

export const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="container mx-auto px-4"> {/* Reduced from px-6 */}
                <div className="flex items-center justify-between h-14"> {/* Reduced from h-16 */}
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 font-bold text-lg"> {/* Reduced from text-xl */}
                        <img src={logo} alt="ดูดวงออนไลน์" className="w-8 h-8 object-contain" />
                        <span className="hidden md:block gradient-text">ดูดวงออนไลน์</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-4"> {/* Reduced from gap-6 */}
                        <Link to="/advisors" className="text-gray-700 hover:text-primary-600 font-semibold transition text-sm"> {/* Added text-sm */}
                            หมอดูทั้งหมด
                        </Link>
                        <Link to="/#categories" className="text-gray-700 hover:text-primary-600 font-semibold transition text-sm">
                            หมวดหมู่
                        </Link>
                        <Link to="/#features" className="text-gray-700 hover:text-primary-600 font-semibold transition text-sm">
                            เกี่ยวกับเรา
                        </Link>
                    </div>

                    {/* Desktop Auth */}
                    <div className="hidden md:flex items-center gap-4">
                        {isAuthenticated ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                    className="flex items-center gap-3 hover:bg-gray-50 rounded-lg p-2 transition"
                                >
                                    <Avatar src={user?.avatar} fallback={user?.name} size="sm" />
                                    <span className="font-semibold">{user?.name}</span>
                                </button>

                                {/* User Dropdown */}
                                {isUserMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2">
                                        <div className="px-4 py-3 border-b border-gray-200">
                                            <p className="font-semibold">{user?.name}</p>
                                            <p className="text-sm text-gray-600">{user?.email}</p>
                                        </div>

                                        {user?.role === 'advisor' && (
                                            <Link
                                                to="/advisor-dashboard"
                                                className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition"
                                                onClick={() => setIsUserMenuOpen(false)}
                                            >
                                                <LayoutDashboard className="w-5 h-5" />
                                                Dashboard หมอดู
                                            </Link>
                                        )}

                                        {user?.role === 'admin' && (
                                            <Link
                                                to="/admin"
                                                className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition"
                                                onClick={() => setIsUserMenuOpen(false)}
                                            >
                                                <LayoutDashboard className="w-5 h-5" />
                                                Admin Panel
                                            </Link>
                                        )}

                                        <Link
                                            to="/profile"
                                            className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition"
                                            onClick={() => setIsUserMenuOpen(false)}
                                        >
                                            <User className="w-5 h-5" />
                                            โปรไฟล์
                                        </Link>

                                        <Link
                                            to="/my-bookings"
                                            className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition"
                                            onClick={() => setIsUserMenuOpen(false)}
                                        >
                                            <Calendar className="w-5 h-5" />
                                            การจองของฉัน
                                        </Link>

                                        <button
                                            onClick={handleLogout}
                                            className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition w-full text-left text-red-600"
                                        >
                                            <LogOut className="w-5 h-5" />
                                            ออกจากระบบ
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <Button variant="ghost" onClick={() => navigate('/login')}>
                                    เข้าสู่ระบบ
                                </Button>
                                <Button onClick={() => navigate('/register')}>
                                    สมัครสมาชิก
                                </Button>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="md:hidden p-2"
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
                    <div className="md:hidden py-4 border-t border-gray-200">
                        <div className="flex flex-col gap-2">
                            <Link
                                to="/advisors"
                                className="px-4 py-2 hover:bg-gray-50 rounded-lg font-semibold"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                หมอดูทั้งหมด
                            </Link>
                            <Link
                                to="/#categories"
                                className="px-4 py-2 hover:bg-gray-50 rounded-lg font-semibold"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                หมวดหมู่
                            </Link>
                            <Link
                                to="/#features"
                                className="px-4 py-2 hover:bg-gray-50 rounded-lg font-semibold"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                เกี่ยวกับเรา
                            </Link>

                            {isAuthenticated ? (
                                <>
                                    <div className="border-t border-gray-200 my-2" />
                                    <Link
                                        to="/profile"
                                        className="px-4 py-2 hover:bg-gray-50 rounded-lg font-semibold"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        โปรไฟล์
                                    </Link>
                                    <Link
                                        to="/my-bookings"
                                        className="px-4 py-2 hover:bg-gray-50 rounded-lg font-semibold"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        การจองของฉัน
                                    </Link>
                                    {user?.role === 'advisor' && (
                                        <Link
                                            to="/advisor-dashboard"
                                            className="px-4 py-2 hover:bg-gray-50 rounded-lg font-semibold"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            Dashboard หมอดู
                                        </Link>
                                    )}
                                    {user?.role === 'admin' && (
                                        <Link
                                            to="/admin"
                                            className="px-4 py-2 hover:bg-gray-50 rounded-lg font-semibold"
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
                                        className="px-4 py-2 hover:bg-gray-50 rounded-lg font-semibold text-red-600 text-left"
                                    >
                                        ออกจากระบบ
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="border-t border-gray-200 my-2" />
                                    <Button
                                        variant="ghost"
                                        fullWidth
                                        onClick={() => {
                                            navigate('/login');
                                            setIsMobileMenuOpen(false);
                                        }}
                                    >
                                        เข้าสู่ระบบ
                                    </Button>
                                    <Button
                                        fullWidth
                                        onClick={() => {
                                            navigate('/register');
                                            setIsMobileMenuOpen(false);
                                        }}
                                    >
                                        สมัครสมาชิก
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};
