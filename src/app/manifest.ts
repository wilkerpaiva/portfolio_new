import type { MetadataRoute } from 'next';
import { WILKER_PROFILE } from '@/data/profile';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${WILKER_PROFILE.name} — ${WILKER_PROFILE.role}`,
    short_name: WILKER_PROFILE.name,
    description:
      'Portfólio editorial de Wilker Paiva: edição de vídeo, motion design, anúncios de performance, campanhas e storytelling.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0A0A0A',
    theme_color: '#0A0A0A',
    lang: 'pt-BR',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
