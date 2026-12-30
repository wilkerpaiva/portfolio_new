// src/data/projects.ts

export type MasonryAspectRatio =
  | '9/16'
  | '4/5'
  | '3/4'
  | '21/9'
  | '16/9'
  | '16/10'
  | '4/3';
export type HorizontalAspectRatio = '21/9' | '16/9' | '16/10' | '4/3';
export type NativeMediaOrientation = 'horizontal' | 'vertical-9-16';
export type ProjectCategory = 'edicao' | 'motion' | 'ads' | 'campanhas-doc';
export type FilterCategory = 'todos' | ProjectCategory;

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  client?: string;
  year: number;
  category: ProjectCategory;
  categoryLabel: string;
  duration: string;
  masonryAspectRatio: MasonryAspectRatio;
  nativeOrientation: NativeMediaOrientation;
  posterUrl: string;
  /** Optional 3 distinct frames for Editorial Triptych presentation inside horizontal cards */
  triptychFrames?: readonly [string, string, string];
  previewVideoUrl?: string;
  fullVideoUrl: string;
  /** Optional YouTube video ID for embedded horizontal playback inside CinemaLightbox */
  youtubeId?: string;
  /** True once encoded MP4/WebM asset is available in public/media */
  videoReady?: boolean;
  summary: string;
  role: string;
  tools: string[];
  featured?: boolean;
}

export interface CategoryFilterOption {
  id: FilterCategory;
  label: string;
}

export const PROJECT_CATEGORIES: readonly CategoryFilterOption[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'edicao', label: 'Edição de Vídeo' },
  { id: 'motion', label: 'Motion Design' },
  { id: 'ads', label: 'Anúncios & Ads' },
  { id: 'campanhas-doc', label: 'Campanhas & Doc' },
] as const;

export const SHOWREEL_PROJECT: ProjectItem = {
  id: '00',
  slug: 'showreel-wilker-paiva',
  title: 'Showreel — Edição & Motion Design',
  client: 'Wilker Paiva',
  year: 2026,
  category: 'edicao',
  categoryLabel: 'SHOWREEL',
  duration: '00:14',
  masonryAspectRatio: '16/9',
  nativeOrientation: 'horizontal',
  posterUrl: '/media/hero/poster.webp',
  fullVideoUrl: '/media/hero/showreel-hero.mp4',
  videoReady: true,
  summary:
    'Montagem widescreen em ritmo de ilha de edição reunindo recortes reais de anúncios de performance, motion graphics, colagens autorais e campanhas.',
  role: 'Direção, Edição de Vídeo, Motion Design & Finalização',
  tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve'],
  featured: true,
};

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: '12',
    slug: 'brazilcore-por-que-o-brasil-esta-na-moda',
    title: 'BRAZILCORE: Por que o Brasil está na moda?!',
    client: 'Canal Pedro Daher',
    year: 2026,
    category: 'edicao',
    categoryLabel: 'EDIÇÃO',
    duration: '17:32',
    masonryAspectRatio: '16/9',
    nativeOrientation: 'horizontal',
    posterUrl: '/media/projects/brazilcore-por-que-o-brasil-esta-na-moda/poster.jpg',
    previewVideoUrl: '/media/projects/brazilcore-por-que-o-brasil-esta-na-moda/preview.mp4',
    fullVideoUrl: 'https://www.youtube.com/watch?v=jEx5t3wDsvc',
    youtubeId: 'jEx5t3wDsvc',
    videoReady: true,
    summary:
      'Vídeo ensaio widescreen para o canal de Pedro Daher explorando o fenômeno cultural e estético do Brazilcore, com ritmo editorial ágil, inserções de arquivo, grafismos e narrativa voltada à retenção no YouTube.',
    role: 'Edição de Vídeo, Storytelling & Motion Editorial',
    tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve'],
    featured: true,
  },
  {
    id: '01',
    slug: 'flexge-connect-2027',
    title: 'Flexge Connect 2027 | Chamada Oficial',
    client: 'Flexge',
    year: 2026,
    category: 'ads',
    categoryLabel: 'ANÚNCIOS',
    duration: '00:41',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/flexge-connect-2027/poster.webp',
    previewVideoUrl: '/media/projects/flexge-connect-2027/preview.mp4',
    fullVideoUrl: '/media/projects/flexge-connect-2027/full.mp4',
    videoReady: true,
    summary:
      'Chamada promocional para o evento Flexge Connect 2027 em Foz do Iguaçu, combinando legendagem cinética com badges coloridos, cortes de palco e b-rolls dinâmicos.',
    role: 'Edição de Performance & Motion Tipográfico',
    tools: ['Premiere Pro', 'After Effects'],
    featured: true,
  },
  {
    id: '02',
    slug: 'apresentacao-diego-storytelling',
    title: 'Apresentação Diego — Storytelling & Colagem',
    client: 'Diego · Guarujá',
    year: 2024,
    category: 'edicao',
    categoryLabel: 'EDIÇÃO',
    duration: '01:06',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/apresentacao-diego-storytelling/poster.webp',
    triptychFrames: [
      '/media/projects/apresentacao-diego-storytelling/frame-1.webp',
      '/media/projects/apresentacao-diego-storytelling/frame-2.webp',
      '/media/projects/apresentacao-diego-storytelling/frame-3.webp',
    ],
    previewVideoUrl: '/media/projects/apresentacao-diego-storytelling/preview.mp4',
    fullVideoUrl: '/media/projects/apresentacao-diego-storytelling/full.mp4',
    videoReady: true,
    summary:
      'Narrativa pessoal urbana com recortes de colagem estilo papel rasgado, transições autorais e split-screen tríptico em color grading teal & orange.',
    role: 'Edição de Vídeo, Colagem Motion & Color Grading',
    tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve'],
    featured: true,
  },
  {
    id: '03',
    slug: 'cidadania-mulheres-cultura-afro',
    title: 'Cidadania Mulheres — Cultura Afro-Brasileira',
    client: 'Cidadania Mulheres',
    year: 2023,
    category: 'motion',
    categoryLabel: 'MOTION',
    duration: '01:06',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/cidadania-mulheres-cultura-afro/poster.webp',
    previewVideoUrl: '/media/projects/cidadania-mulheres-cultura-afro/preview.mp4',
    fullVideoUrl: '/media/projects/cidadania-mulheres-cultura-afro/full.mp4',
    videoReady: true,
    summary:
      'Vídeo explicativo em motion graphics sobre a Lei 10.639/2003 (História e Cultura Afro-Brasileira), unindo personagem ilustrada, paleta amarelo/magenta e infografia animada.',
    role: 'Motion Graphics, Infografia & Direção de Ritmo',
    tools: ['After Effects', 'Illustrator', 'Premiere Pro'],
    featured: true,
  },
  {
    id: '04',
    slug: 'reels-quarter-grupo-focal',
    title: 'Reels Quarter | Curso Grupo Focal',
    client: 'Escola Quarter',
    year: 2024,
    category: 'ads',
    categoryLabel: 'ANÚNCIOS',
    duration: '00:23',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/reels-quarter-grupo-focal/poster.webp',
    previewVideoUrl: '/media/projects/reels-quarter-grupo-focal/preview.mp4',
    fullVideoUrl: '/media/projects/reels-quarter-grupo-focal/full.mp4',
    videoReady: true,
    summary:
      'Anúncio vertical de conversão para a Escola Quarter em estética dark e verde vibrante, com ilustrações vetoriais cinéticas e demonstração de UI em tablet.',
    role: 'Motion Design & Edição para Ads',
    tools: ['After Effects', 'Illustrator', 'Premiere Pro'],
  },
  {
    id: '05',
    slug: 'caminhos-geraldo-alckmin',
    title: 'Caminhos (Geraldo Alckmin) — Edição & Colagem',
    client: 'Programa Caminhos',
    year: 2024,
    category: 'edicao',
    categoryLabel: 'EDIÇÃO',
    duration: '00:52',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/caminhos-geraldo-alckmin/poster.webp',
    triptychFrames: [
      '/media/projects/caminhos-geraldo-alckmin/frame-1.webp',
      '/media/projects/caminhos-geraldo-alckmin/frame-2.webp',
      '/media/projects/caminhos-geraldo-alckmin/frame-3.webp',
    ],
    previewVideoUrl: '/media/projects/caminhos-geraldo-alckmin/preview.mp4',
    fullVideoUrl: '/media/projects/caminhos-geraldo-alckmin/full.mp4',
    videoReady: true,
    summary:
      'Corte editorial do programa Caminhos com Abilio Diniz e Geraldo Alckmin sobre sustentabilidade, integrando colagens fotográficas P&B, b-rolls aéreos e legendagem dinâmica.',
    role: 'Edição de Vídeo, Colagem Editorial & Grafismos',
    tools: ['Premiere Pro', 'After Effects', 'Photoshop'],
  },
  {
    id: '06',
    slug: 'lyric-video-val-eloy-terena',
    title: 'Lyric Video — Val Eloy Terena (Mulher Originária)',
    client: 'Val Eloy Terena',
    year: 2024,
    category: 'motion',
    categoryLabel: 'MOTION',
    duration: '00:52',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/lyric-video-val-eloy-terena/poster.webp',
    previewVideoUrl: '/media/projects/lyric-video-val-eloy-terena/preview.mp4',
    fullVideoUrl: '/media/projects/lyric-video-val-eloy-terena/full.mp4',
    videoReady: true,
    summary:
      'Lyric video de campanha explorando tipografia cinética circular em paleta amarelo, verde e vermelho ("É Hora do Cocar"), texturas orgânicas e recortes de mobilização de rua.',
    role: 'Direção Criativa, Tipografia Cinética & Montagem',
    tools: ['After Effects', 'Illustrator', 'Photoshop'],
  },
  {
    id: '07',
    slug: 'ending-motion-gabriela-carolina',
    title: 'Ending Motion Graphics — Gabriela Carolina (Jingle)',
    client: 'Bantu Estúdio',
    year: 2024,
    category: 'motion',
    categoryLabel: 'MOTION',
    duration: '00:10',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/ending-motion-gabriela-carolina/poster.webp',
    previewVideoUrl: '/media/projects/ending-motion-gabriela-carolina/preview.mp4',
    fullVideoUrl: '/media/projects/ending-motion-gabriela-carolina/full.mp4',
    videoReady: true,
    summary:
      'Assinatura final animada (ending) com jingle sincronizado, colagem fotográfica recortada, textura solar laranja e elementos gráficos manuscritos.',
    role: 'Motion Graphics & Composição 2D',
    tools: ['After Effects', 'Photoshop'],
  },
  {
    id: '08',
    slug: 'campanha-aline-torres',
    title: 'Campanha Aline Torres — Depoimento Bruno Ramos',
    client: 'Aline Torres',
    year: 2024,
    category: 'campanhas-doc',
    categoryLabel: 'CAMPANHAS',
    duration: '00:55',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/campanha-aline-torres/poster.webp',
    triptychFrames: [
      '/media/projects/campanha-aline-torres/frame-1.webp',
      '/media/projects/campanha-aline-torres/frame-2.webp',
      '/media/projects/campanha-aline-torres/frame-3.webp',
    ],
    previewVideoUrl: '/media/projects/campanha-aline-torres/preview.mp4',
    fullVideoUrl: '/media/projects/campanha-aline-torres/full.mp4',
    videoReady: true,
    summary:
      'Edição de discurso ao vivo de Bruno Ramos em palco com iluminação magenta, abertura em tipografia de alto impacto, lower-third editorial e ritmo focado em emoção.',
    role: 'Edição de Campanha & Motion Tipográfico',
    tools: ['Premiere Pro', 'After Effects'],
  },
  {
    id: '09',
    slug: 'ending-motion-davi-quintiliano',
    title: 'Ending Motion Graphics — Davi Quintiliano',
    client: 'Bantu Estúdio',
    year: 2024,
    category: 'motion',
    categoryLabel: 'MOTION',
    duration: '00:10',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/ending-motion-davi-quintiliano/poster.webp',
    previewVideoUrl: '/media/projects/ending-motion-davi-quintiliano/preview.mp4',
    fullVideoUrl: '/media/projects/ending-motion-davi-quintiliano/full.mp4',
    videoReady: true,
    summary:
      'Vinheta de encerramento geométrica com retrato recortado em moldura circular, grafismos listrados e transição limpa de identidade visual em laranja e azul-marinho.',
    role: 'Motion Graphics & Finalização',
    tools: ['After Effects', 'Illustrator'],
  },
  {
    id: '10',
    slug: 'samara-mobilizacao-escala-6x1',
    title: 'Samara — Mobilização pelo Fim da Escala 6x1',
    client: 'Samara · Unidade Popular',
    year: 2026,
    category: 'campanhas-doc',
    categoryLabel: 'DOC',
    duration: '02:47',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/samara-mobilizacao-escala-6x1/poster.webp',
    triptychFrames: [
      '/media/projects/samara-mobilizacao-escala-6x1/frame-1.webp',
      '/media/projects/samara-mobilizacao-escala-6x1/frame-2.webp',
      '/media/projects/samara-mobilizacao-escala-6x1/frame-3.webp',
    ],
    previewVideoUrl: '/media/projects/samara-mobilizacao-escala-6x1/preview.mp4',
    fullVideoUrl: '/media/projects/samara-mobilizacao-escala-6x1/full.mp4',
    videoReady: true,
    summary:
      'Cobertura documental de rua durante marcha pelo fim da escala 6x1, com montagem ágil de fala direta à câmera, cortes de manifestação e legendagem de alto contraste.',
    role: 'Edição Documental & Ritmo Narrativo',
    tools: ['Premiere Pro', 'DaVinci Resolve'],
  },
  {
    id: '11',
    slug: 'cafe-com-gabi-episodio-gaia',
    title: 'Café com Gabi — Episódio Gaia',
    client: 'Gabriela Carolina',
    year: 2024,
    category: 'edicao',
    categoryLabel: 'EDIÇÃO',
    duration: '01:54',
    masonryAspectRatio: '9/16',
    nativeOrientation: 'vertical-9-16',
    posterUrl: '/media/projects/cafe-com-gabi-episodio-gaia/poster.webp',
    previewVideoUrl: '/media/projects/cafe-com-gabi-episodio-gaia/preview.mp4',
    fullVideoUrl: '/media/projects/cafe-com-gabi-episodio-gaia/full.mp4',
    videoReady: true,
    summary:
      'Episódio da série Café com Gabi com edição conversacional fluida, equilíbrio de áudio de entrevista e cortes precisos para sustentar o engajamento em redes sociais.',
    role: 'Edição de Entrevista & Tratamento de Áudio',
    tools: ['Premiere Pro', 'DaVinci Resolve'],
  },
] as const;
