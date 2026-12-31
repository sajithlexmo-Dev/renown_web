import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AuthProvider } from '@/components/AuthProvider';
import { SiteSettingsProvider } from '@/components/SiteSettingsProvider';
import { readSiteSettings } from '@/lib/siteSettingsDb';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await readSiteSettings();
  const faviconHref = settings.faviconUrl || undefined;
  const iconHref = settings.siteIconUrl || settings.faviconUrl || undefined;

  return {
    title: `${settings.siteName} | South Australian Architectural & Building Design`,
    description:
      'Renown Building Designs is a locally owned South Australian building design practice with 50+ years of combined experience in custom residential homes, renovations, extensions, commercial fit-outs, and small developments.',
    icons: faviconHref || iconHref
      ? {
          icon: faviconHref ? [{ url: faviconHref }] : undefined,
          shortcut: faviconHref ? [faviconHref] : undefined,
          apple: iconHref ? [{ url: iconHref }] : undefined,
        }
      : undefined,
    openGraph: {
      title: `${settings.siteName} | South Australian Architectural & Building Design`,
      description:
        'Locally owned practice with 50+ years of combined experience in custom homes, renovations, extensions, and commercial projects across South Australia.',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.siteName,
      description:
        'Thoughtful design, built around your life. Architectural and building design across South Australia.',
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteSettings = await readSiteSettings();

  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-white text-black antialiased selection:bg-[#7D141B]/15 selection:text-black"
      >
        <AuthProvider>
          <SiteSettingsProvider initialSettings={siteSettings}>
            <Header />
            <main className="flex-1 bg-white text-black">{children}</main>
            <Footer />
          </SiteSettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
