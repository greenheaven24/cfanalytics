import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f0f13',
};

export const metadata: Metadata = {
  title: {
    default: 'CF Analytics — Codeforces Rating Coach',
    template: '%s | CF Analytics',
  },
  description:
    'AI-powered Codeforces analytics. Analyze your profile, detect weaknesses, and get a personalized rating improvement roadmap powered by Gemini & Groq.',
  keywords: ['codeforces', 'competitive programming', 'rating', 'analytics', 'AI coach', 'cp'],
  authors: [{ name: 'CF Analytics' }],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: 'CF Analytics',
    title: 'CF Analytics — Codeforces Rating Coach',
    description: 'AI-powered Codeforces analytics and personalized rating improvement roadmap.',
  },
  twitter: {
    card: 'summary',
    title: 'CF Analytics — Codeforces Rating Coach',
    description: 'AI-powered Codeforces analytics and personalized rating improvement roadmap.',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
