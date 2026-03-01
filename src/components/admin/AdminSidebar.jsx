import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    UserCog,
    BookOpen,
    Star,
    BarChart3,
    Settings,
    LogOut,
    Shield,
    ChevronRight,
    Sparkles,
    TrendingUp,
    Wallet,
    FileText,
    Scroll,
    History,
    RefreshCcw,
    Image as ImageIcon,
    Banknote,
    Crown
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const AdminSidebar = ({ sidebarOpen, setSidebarOpen }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const [hoveredItem, setHoveredItem] = useState(null);

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard', badge: null, color: 'from-blue-500 to-cyan-500' },
        { icon: ImageIcon, label: 'จัดการแบนเนอร์', path: '/admin/banners', badge: null, color: 'from-pink-500 to-rose-500' },
        { icon: History, label: 'ประวัติคำสั่งซื้อ', path: '/admin/transactions', badge: null, color: 'from-amber-500 to-yellow-500' },
        { icon: Users, label: 'ผู้ใช้', path: '/admin/users', badge: null, color: 'from-purple-500 to-pink-500' },
        { icon: Wallet, label: 'เติมเครดิต', path: '/admin/credits', badge: null, color: 'from-green-500 to-emerald-500' },
        { icon: Banknote, label: 'รายการถอนเงิน', path: '/admin/withdrawals', badge: null, color: 'from-emerald-500 to-teal-500' },
        { icon: Settings, label: 'ตั้งค่าเครดิต', path: '/admin/credit-settings', badge: null, color: 'from-blue-500 to-indigo-500' },
        { icon: FileText, label: 'จัดการเนื้อหา', path: '/admin/site-settings', badge: null, color: 'from-violet-500 to-purple-500' },
        { icon: FileText, label: 'นโยบายหมอดู', path: '/admin/advisor-policy', badge: null, color: 'from-fuchsia-500 to-pink-500' },
        { icon: Scroll, label: 'ความเชี่ยวชาญ', path: '/admin/specialties', badge: null, color: 'from-indigo-500 to-blue-500' },
        { icon: UserCog, label: 'หมอดู', path: '/admin/advisors', badge: null, color: 'from-orange-500 to-red-500' },
        { icon: BookOpen, label: 'บทความ', path: '/admin/articles', badge: null, color: 'from-indigo-500 to-purple-500' },
        { icon: Star, label: 'รีวิว', path: '/admin/reviews', badge: null, color: 'from-yellow-500 to-orange-500' },
        { icon: Crown, label: 'ตั้งค่าระดับ', path: '/admin/rank-settings', badge: null, color: 'from-amber-500 to-yellow-500' },
        { icon: BarChart3, label: 'รายงาน', path: '/admin/reports', badge: null, color: 'from-teal-500 to-cyan-500' },
        { icon: Shield, label: 'จัดการ Admin', path: '/admin/admins', badge: null, color: 'from-rose-500 to-pink-500' },
        // { icon: Settings, label: 'ตั้งค่า', path: '/admin/settings', badge: null, color: 'from-gray-500 to-slate-500' }
    ];

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <>
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            {/* Sidebar */}
            <aside className={`fixed top-0 left-0 h-full w-64 bg-white text-gray-800 z-50 transform transition-all duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 shadow-xl border-r border-gray-200`}>
                {/* Subtle Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                    <div className="absolute top-0 -left-4 w-48 h-48 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
                    <div className="absolute top-0 -right-4 w-48 h-48 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
                    <div className="absolute -bottom-8 left-20 w-48 h-48 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
                </div>

                {/* Content */}
                <div className="relative h-full flex flex-col">
                    {/* Logo Section */}
                    <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
                        <div className="flex items-center gap-2 group cursor-pointer">
                            <div className="relative">
                                <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-105">
                                    <Sparkles className="w-5 h-5 text-white" />
                                </div>
                                <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full border border-white animate-pulse"></div>
                            </div>
                            <div>
                                <h1 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Dudung</h1>
                                <p className="text-[10px] text-purple-500 font-medium">Admin Panel</p>
                            </div>
                        </div>
                    </div>

                    {/* Admin Info Card */}
                    <div className="p-3">
                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-3 border border-purple-100 shadow-sm hover:shadow-md transition-all duration-300">
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                        {user?.name?.charAt(0) || 'A'}
                                    </div>
                                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-gray-800 truncate text-sm">{user?.name || 'Admin'}</p>
                                    <div className="flex items-center gap-1">
                                        <TrendingUp className="w-2.5 h-2.5 text-green-500" />
                                        <p className="text-[10px] text-purple-600 font-medium">Super Admin</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Menu */}
                    <nav className="flex-1 overflow-y-auto px-3 py-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                        <div className="space-y-0.5">
                            {menuItems.map((item, index) => {
                                const Icon = item.icon;
                                const active = isActive(item.path);
                                const hovered = hoveredItem === index;

                                return (
                                    <button
                                        key={item.path}
                                        onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                                        onMouseEnter={() => setHoveredItem(index)}
                                        onMouseLeave={() => setHoveredItem(null)}
                                        className={`w-full group relative flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 ${active ? 'bg-gradient-to-r from-purple-100 to-pink-100 shadow-sm border border-purple-200' : 'hover:bg-gray-50 border border-transparent'}`}
                                    >
                                        {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-purple-500 to-pink-500 rounded-r-full"></div>}

                                        <div className={`relative p-1.5 rounded-md transition-all duration-300 ${active || hovered ? `bg-gradient-to-br ${item.color} shadow-sm` : 'bg-gray-100'}`}>
                                            <Icon className={`w-4 h-4 transition-all duration-300 ${active || hovered ? 'text-white scale-110' : 'text-gray-600'}`} />
                                        </div>

                                        <span className={`flex-1 text-left text-sm font-medium transition-all duration-300 ${active ? 'text-purple-700' : 'text-gray-700 group-hover:text-gray-900'}`}>
                                            {item.label}
                                        </span>

                                        {item.badge && (
                                            <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded-md transition-all duration-300 ${active ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-600 group-hover:bg-purple-500 group-hover:text-white'}`}>
                                                {item.badge}
                                            </span>
                                        )}

                                        <ChevronRight className={`w-3 h-3 transition-all duration-300 ${active || hovered ? 'opacity-100 translate-x-0 text-purple-600' : 'opacity-0 -translate-x-2 text-gray-400'}`} />
                                    </button>
                                );
                            })}
                        </div>
                    </nav>

                    {/* Logout Button */}
                    <div className="p-3 border-t border-gray-200 bg-gray-50">
                        <button onClick={handleLogout} className="w-full group flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 hover:bg-red-500 border border-red-200 hover:border-red-500 transition-all duration-300 hover:shadow-md">
                            <div className="p-1.5 rounded-md bg-red-100 group-hover:bg-white/20 transition-all duration-300">
                                <LogOut className="w-4 h-4 text-red-500 group-hover:text-white transition-colors duration-300" />
                            </div>
                            <span className="flex-1 text-left text-sm font-medium text-red-600 group-hover:text-white transition-colors duration-300">ออกจากระบบ</span>
                            <ChevronRight className="w-3 h-3 text-red-500 group-hover:text-white opacity-0 group-hover:opacity-100 transition-all duration-300" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Animations */}
            <style jsx>{`
                @keyframes blob {
                    0%, 100% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                }
                .animate-blob { animation: blob 7s infinite; }
                .animation-delay-2000 { animation-delay: 2s; }
                .animation-delay-4000 { animation-delay: 4s; }
            `}</style>
        </>
    );
};
