import React from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

import { MobileBottomNav } from './MobileBottomNav';

export const Layout = () => {
    const location = useLocation();

    // Pages without navbar/footer (like video call)
    const noLayoutPages = ['/call', '/admin', '/chat'];
    const hideLayout = noLayoutPages.some(path => location.pathname.startsWith(path));

    if (hideLayout) {
        return <Outlet />;
    }

    return (
        <div className="flex flex-col min-h-screen pb-16 lg:pb-0">
            <Navbar />
            <main className="flex-1 pt-16">
                <Outlet />
            </main>
            <Footer />
            <MobileBottomNav />
        </div>
    );
};
