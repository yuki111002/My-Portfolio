import { Inter, JetBrains_Mono } from 'next/font/google';
import { PROFILE } from '@/data/portfolioData';
import { PreferencesProvider } from '@/context/PreferencesContext';
import NavigationShell from '@/components/NavigationShell';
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

export const metadata = {
  title: `${PROFILE.name} — ${PROFILE.role}`,
  description:
    'Minimalist personal developer portfolio highlighting full-stack web engineering, generative AI projects, milestones, technical stack, and certifications.',
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('portfolio-theme');var r=t==='light'?'light':'dark';document.documentElement.classList.toggle('dark',r==='dark');document.documentElement.dataset.theme=r;}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[var(--canvas)] text-[var(--text-primary)] font-sans selection:bg-[var(--btn-primary-bg)] selection:text-[var(--btn-primary-text)]">
        <PreferencesProvider>
          <NavigationShell>{children}</NavigationShell>
        </PreferencesProvider>
      </body>
    </html>
  );
}
