import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'CodeStore - Your Personal Code Repository',
    template: '%s | CodeStore',
  },
  description:
    'A personal code repository platform for storing and sharing code with AI tools. Upload complete project codebases and share via crawlable URLs for AI-powered analysis.',
  keywords: [
    'code repository',
    'code sharing',
    'AI code analysis',
    'code hosting',
    'GitHub alternative',
    'code storage',
  ],
  authors: [{ name: 'CodeStore' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://your-domain.com',
    title: 'CodeStore - Your Personal Code Repository',
    description:
      'A personal code repository platform for storing and sharing code with AI tools.',
    siteName: 'CodeStore',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CodeStore - Your Personal Code Repository',
    description:
      'A personal code repository platform for storing and sharing code with AI tools.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
