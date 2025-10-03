

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
//import 'bootstrap/dist/css/bootstrap.min.css';
import "tailwindcss";
import Header from "@/components/app.header";
import Footer from "@/components/app.footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ background: '#f8f9fa', margin: 0, minHeight: '100vh' }}>
        <Header />
        <main
          style={{
            maxWidth: 900,
            margin: '0 auto',
            padding: '24px 16px',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {children}
        </main>
        <Footer />
        <style>{`
              @media (max-width: 600px) {
                main {
                  max-width: 100vw !important;
                  padding: 12px 4px !important;
                }
              }
            `}</style>
      </body>
    </html>
  );
}
