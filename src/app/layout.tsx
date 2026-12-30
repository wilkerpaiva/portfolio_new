import type { Metadata, Viewport } from 'next';
import { Archivo, Inter, JetBrains_Mono } from 'next/font/google';
import { SmoothScrollProvider } from '@/components/layout/SmoothScrollProvider';
import { WILKER_PROFILE } from '@/data/profile';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--font-archivo',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://wilkerpaiva.com.br',
  ),
  title: {
    default: `${WILKER_PROFILE.name} — ${WILKER_PROFILE.role}`,
    template: `%s · ${WILKER_PROFILE.name}`,
  },
  description:
    'Portfólio profissional de Wilker Paiva, Editor de Vídeo & Motion Designer em Fortaleza, CE. Anúncios de performance, conteúdo digital, campanhas, documentários e motion graphics.',
  keywords: [
    'Wilker Paiva',
    'Editor de Vídeo',
    'Motion Designer',
    'Motion Graphics',
    'Edição de Vídeo Fortaleza',
    'YouTube Ads',
    'Premiere Pro',
    'After Effects',
    'DaVinci Resolve',
  ],
  authors: [{ name: WILKER_PROFILE.name, url: WILKER_PROFILE.links.behance }],
  creator: WILKER_PROFILE.name,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: WILKER_PROFILE.name,
    title: `${WILKER_PROFILE.name} — ${WILKER_PROFILE.role}`,
    description:
      'Anúncios, conteúdo digital, motion graphics e storytelling. +3 anos de experiência e 28+ projetos entregues.',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${WILKER_PROFILE.name} — ${WILKER_PROFILE.role}`,
    description:
      'Portfólio editorial de edição de vídeo, anúncios de performance, campanhas e motion design.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${archivo.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
