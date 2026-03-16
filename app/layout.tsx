import type {Metadata} from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css'; // Global styles
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' });

export const metadata: Metadata = {
  title: '777 Financial State Machine',
  description: 'Rent-to-own vehicle platform onboarding',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined') {
                try {
                  const originalFetch = window.fetch;
                  Object.defineProperty(window, 'fetch', {
                    configurable: true,
                    enumerable: true,
                    get: function() { return this._customFetch || originalFetch; },
                    set: function(val) { this._customFetch = val; }
                  });
                } catch (e) {
                  console.error('Failed to patch window.fetch', e);
                }
              }
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning className="font-sans antialiased bg-zinc-50 text-zinc-950">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
