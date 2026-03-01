import React from 'react';
import { NavLink, useLocation, matchPath } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import {
    LayoutDashboard,
    History,
    User,
    Home,
    Search,
    MessageSquare,
    Calendar,
    Heart
} from 'lucide-react';

export const MobileBottomNav = () => {
    const { user, isAuthenticated } = useAuth();
    const { unreadCount, markAllAsRead, chatUnreadCount } = useNotifications();
    const location = useLocation();

    // 1. Show only if authenticated
    if (!isAuthenticated) return null;

    // 2. Hide on specific pages
    // User request: Hide on Advisor Detail page /advisor/:id
    const isAdvisorDetailPage = matchPath('/advisor/:id', location.pathname);
    if (isAdvisorDetailPage) return null;

    const navLinkClass = ({ isActive }) =>
        `flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-purple-600' : 'text-gray-500 hover:text-gray-900'
        }`;

    if (user?.role === 'advisor') {
        return (
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 h-16 pb-safe">
                <div className="flex items-center justify-around h-full px-2 max-w-md mx-auto">
                    <NavLink to="/my-bookings?tab=chats" className={navLinkClass}>
                        <History className="w-6 h-6" />
                        <span className="text-[10px] font-medium">ประวัติ</span>
                    </NavLink>

                    <NavLink
                        to="/advisor-dashboard"
                        className={navLinkClass}
                        onClick={() => {
                            if (unreadCount > 0) markAllAsRead();
                        }}
                    >
                        <div className="relative">
                            <LayoutDashboard className="w-6 h-6" />
                            {(unreadCount + chatUnreadCount) > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-white">
                                    {(unreadCount + chatUnreadCount) > 99 ? '99+' : (unreadCount + chatUnreadCount)}
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] font-medium">แดชบอร์ด</span>
                    </NavLink>

                    <NavLink to="/advisor-profile" className={navLinkClass}>
                        <User className="w-6 h-6" />
                        <span className="text-[10px] font-medium">โปรไฟล์</span>
                    </NavLink>
                </div>
            </div>
        );
    }

    // Default User Menu
    return (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 h-16 pb-safe">
            <div className="flex items-center justify-around h-full px-2 max-w-md mx-auto">
                <NavLink to="/" className={navLinkClass}>
                    <Home className="w-6 h-6" />
                    <span className="text-[10px] font-medium">หน้าแรก</span>
                </NavLink>

                <NavLink to="/favorites" className={navLinkClass}>
                    <Heart className="w-6 h-6" />
                    <span className="text-[10px] font-medium">รายการโปรด</span>
                </NavLink>

                <NavLink to="/advisors" className={navLinkClass}>
                    <Search className="w-6 h-6" />
                    <span className="text-[10px] font-medium">ค้นหา</span>
                </NavLink>

                <NavLink to="/my-bookings" className={navLinkClass}>
                    <div className="relative">
                        <Calendar className="w-6 h-6" />
                        {chatUnreadCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-white">
                                {chatUnreadCount > 99 ? '99+' : chatUnreadCount}
                            </span>
                        )}
                    </div>
                    <span className="text-[10px] font-medium">รายการดูดวง</span>
                </NavLink>

                <NavLink to="/profile" className={navLinkClass}>
                    <User className="w-6 h-6" />
                    <span className="text-[10px] font-medium">โปรไฟล์</span>
                </NavLink>
            </div>
        </div>
    );
};
