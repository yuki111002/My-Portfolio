import { Geist_Pixel, Inter, JetBrains_Mono } from 'next/font/google';
import { PreferencesProvider } from '@/context/PreferencesContext';
import NavigationShell from '@/components/NavigationShell';
import { InitialLoadingOverlay } from '@/components/LoadingSkeletonModal';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const geistPixel = Geist_Pixel({
  subsets: ['latin'],
  variable: '--font-pixel',
  display: 'swap',
});

export const metadata = {
  title: 'Portfolio',
  description:
    'Minimalist personal developer portfolio highlighting full-stack web engineering, generative AI projects, milestones, technical stack, and certifications.',
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('portfolio-theme');var r=t==='dark'?'dark':'light';document.documentElement.classList.toggle('dark',r==='dark');document.documentElement.dataset.theme=r;var m=document.querySelector('meta[name="color-scheme"]');if(m)m.content=r;}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${geistPixel.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[var(--canvas)] text-[var(--text-primary)] font-sans selection:bg-[var(--btn-primary-bg)] selection:text-[var(--btn-primary-text)]">
        <PreferencesProvider>
          <InitialLoadingOverlay />
          <NavigationShell>{children}</NavigationShell>
        </PreferencesProvider>
      </body>
    </html>
  );
}
