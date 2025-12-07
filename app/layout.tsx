import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "YouTube CEO",
    description: "Advanced YouTube Channel Management",
};

import { OptimizationProvider } from "../contexts/OptimizationContext";
import { AuthProvider } from '../contexts/AuthenticationContext';
import { Toaster } from 'sonner';

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <AuthProvider>
                    <OptimizationProvider>
                        {children}
                    </OptimizationProvider>
                    <Toaster position="top-right" richColors theme="dark" />
                </AuthProvider>
            </body>
        </html>
    );
}
