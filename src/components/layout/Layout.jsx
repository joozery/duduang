import React from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export const Layout = () => {
    const location = useLocation();

    // Pages without navbar/footer (like video call)
    const noLayoutPages = ['/call', '/admin'];
    const hideLayout = noLayoutPages.some(path => location.pathname.startsWith(path));

    if (hideLayout) {
        return <Outlet />;
    }

    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
};
