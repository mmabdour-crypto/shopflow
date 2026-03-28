import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import QueryProvider from '@/components/layout/QueryProvider';

export const metadata: Metadata = {
  title: 'ShopFlow - Boutique Premium',
  description: 'Plateforme e-commerce moderne - ShopFlow',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <QueryProvider>
          <Navbar />
          <main style={{ minHeight: '100vh' }}>{children}</main>
          <footer
            style={{
              background: 'rgba(255, 253, 249, 0.72)',
              borderTop: '1px solid var(--border)',
              padding: '3rem 1.5rem',
              marginTop: '5rem',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 10px 24px rgba(201, 111, 74, 0.18)',
                  }}
                >
                  <span style={{ color: 'white', fontWeight: 900, fontSize: '14px' }}>S</span>
                </div>
                <div>
                  <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, color: 'var(--text-1)', display: 'block' }}>ShopFlow</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>Marketplace moderne et lumineuse</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>© 2025 ShopFlow - Tous droits reserves</p>
            </div>
          </footer>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--surface)',
                color: 'var(--text-1)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                fontFamily: 'DM Sans,sans-serif',
                fontSize: '0.875rem',
                boxShadow: 'var(--shadow-card)',
              },
              success: { iconTheme: { primary: 'var(--green)', secondary: 'var(--surface)' } },
              error: { iconTheme: { primary: 'var(--red)', secondary: 'var(--surface)' } },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}
