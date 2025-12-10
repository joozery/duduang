import React from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export const Layout = ({ children }) => {
    const location = useLocation();

    // Pages without navbar/footer (like video call)
    const noLayoutPages = ['/call'];
    const hideLayout = noLayoutPages.some(path => location.pathname.startsWith(path));

    if (hideLayout) {
        return <>{children}</>;
    }

    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
                {children}
            </main>
            <Footer />
        </div>
    );
};
