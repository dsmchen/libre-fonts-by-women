import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Libre Fonts by Women',
    template: '%s · Libre Fonts by Women',
  },
  description:
    'A catalogue of libre fonts by women designers, based on Badass Libre Fonts by Womxn (2018).',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-svh bg-stone-50 text-stone-900 antialiased">
        {children}
        <footer className="border-t border-stone-200 px-6 py-8 text-sm text-stone-600">
          <p className="mx-auto max-w-3xl">
            Libre Fonts by Women is based on{' '}
            <a
              className="underline underline-offset-4 hover:text-stone-900"
              href="https://www.design-research.be/by-womxn/"
            >
              <em>Badass Libre Fonts by Womxn</em>
            </a>{' '}
            (2018), a collection by Loraine Furter.
          </p>
        </footer>
      </body>
    </html>
  )
}
