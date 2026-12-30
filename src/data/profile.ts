// src/data/profile.ts

export interface ExperienceItem {
  company: string;
  period: string;
  role: string;
  description: string;
}

export interface ProfileData {
  name: string;
  firstName: string;
  monogram: string;
  handle: string;
  role: string;
  roleUpper: string;
  tagline: string;
  locationShort: string;
  locationFull: string;
  sinceYear: number;
  experienceSummary: string;
  availability: string;
  bio: string[];
  specialties: string[];
  tools: string[];
  experience: ExperienceItem[];
  contact: {
    email: string;
    phoneDisplay: string;
    phoneRaw: string;
    whatsappUrl: string;
  };
  links: {
    behance: string;
    linkedin: string;
    whatsapp: string;
  };
}

const WHATSAPP_PREFILL = encodeURIComponent(
  'Olá Wilker! Vi seu portfólio e gostaria de conversar sobre um projeto de vídeo.',
);

export const WILKER_PROFILE: ProfileData = {
  name: 'Wilker Paiva',
  firstName: 'WILKER',
  monogram: 'WP',
  handle: 'wilker_paiva',
  role: 'Editor de Vídeo & Motion Designer',
  roleUpper: 'EDITOR DE VÍDEO & MOTION DESIGN',
  tagline: 'Anúncios, conteúdo digital, motion e storytelling',
  locationShort: 'FORTALEZA · DESDE 2022',
  locationFull: 'FORTALEZA, CE · BRASIL',
  sinceYear: 2022,
  experienceSummary: '+3 anos · 28+ projetos entregues',
  availability: 'Disponível para projetos freelance e oportunidades em tempo integral',
  bio: [
    'Editor de vídeo e motion designer baseado em Fortaleza, CE, com mais de 3 anos transformando briefings em narrativas visuais de alto impacto.',
    'Atuo do corte rítmico ao motion graphics completo para anúncios de performance, canais de YouTube, campanhas institucionais, documentários e conteúdo digital — sempre unindo precisão técnica, design editorial e retenção de audiência.',
  ],
  specialties: [
    'Edição de Vídeo & Storytelling',
    'Motion Design 2D & Tipografia Cinética',
    'Anúncios de Performance (YouTube & Meta Ads)',
    'Conteúdo Digital, Reels & YouTube',
    'Campanhas Políticas, Eventos & Documentários',
    'Color Grading & Finalização',
  ],
  tools: [
    'Adobe Premiere Pro',
    'Adobe After Effects',
    'DaVinci Resolve',
    'Adobe Photoshop',
    'Adobe Illustrator',
  ],
  experience: [
    {
      company: 'Bantu Estúdio',
      period: '2023 — 2025',
      role: 'Editor de Vídeo & Motion Designer',
      description:
        'Edição, motion graphics e finalização para campanhas, anúncios digitais, documentários e peças de marca.',
    },
    {
      company: 'Iteris / Globant',
      period: '2022',
      role: 'Produção Audiovisual & Motion',
      description:
        'Desenvolvimento de vídeos corporativos, explicativos animados e peças visuais para comunicação interna e externa.',
    },
  ],
  contact: {
    email: 'wilkerpaiva1@yahoo.com',
    phoneDisplay: '+55 (85) 99743-9454',
    phoneRaw: '+5585997439454',
    whatsappUrl: `https://wa.me/5585997439454?text=${WHATSAPP_PREFILL}`,
  },
  links: {
    behance: 'https://www.behance.net/wilker_paiva',
    linkedin: 'https://www.linkedin.com/in/wilkerpaiva',
    whatsapp: `https://wa.me/5585997439454?text=${WHATSAPP_PREFILL}`,
  },
};
