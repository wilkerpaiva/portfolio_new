'use client';

import { useCallback, useMemo, useState } from 'react';
import { PROJECTS, SHOWREEL_PROJECT, type ProjectItem } from '@/data/projects';
import { HeroShowreel } from '@/components/hero/HeroShowreel';
import { AboutDrawer } from '@/components/layout/AboutDrawer';
import { CustomCursor } from '@/components/layout/CustomCursor';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Preloader } from '@/components/layout/Preloader';
import { CinemaLightbox } from '@/components/portfolio/CinemaLightbox';
import { PortfolioSection } from '@/components/portfolio/PortfolioSection';

const HERO_SHOWREEL_VIDEO = '/media/hero/showreel-hero.mp4';
const HERO_SHOWREEL_POSTER = '/media/hero/poster.webp';

export function SiteShell() {
  const [introComplete, setIntroComplete] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);

  const handleOpenReel = useCallback(() => {
    setAboutOpen(false);
    setSelectedProject(SHOWREEL_PROJECT);
  }, []);

  const handleOpenAbout = useCallback(() => {
    setSelectedProject(null);
    setAboutOpen(true);
  }, []);

  const handleSelectProject = useCallback((project: ProjectItem) => {
    setAboutOpen(false);
    setSelectedProject(project);
  }, []);

  const lightboxCatalog = useMemo<readonly ProjectItem[]>(() => {
    if (selectedProject?.id === SHOWREEL_PROJECT.id) {
      return [SHOWREEL_PROJECT, ...PROJECTS];
    }
    return PROJECTS;
  }, [selectedProject?.id]);

  const isOverlayOpen = Boolean(selectedProject) || aboutOpen;

  return (
    <>
      <Preloader onComplete={() => setIntroComplete(true)} />

      <CustomCursor disabled={isOverlayOpen} />

      <Header
        heroSelector="#hero"
        onOpenReel={handleOpenReel}
        onOpenAbout={handleOpenAbout}
      />

      <main>
        {/* Etapa 03 + 07: Hero Showreel Full-Bleed 100svh + Real Showreel VideoTexture WebGL */}
        <HeroShowreel
          introComplete={introComplete}
          videoSrc={HERO_SHOWREEL_VIDEO}
          posterUrl={HERO_SHOWREEL_POSTER}
          onOpenReel={handleOpenReel}
        />

        {/* Etapa 04 + 07: Portfólio Masonry Horizontal Estilo Pinterest + 11 Projetos Reais */}
        <PortfolioSection onSelectProject={handleSelectProject} />
      </main>

      {/* Etapa 06 + 07: Footer Monumental Lusco com Contatos do Wilker & Wordmark WebGL */}
      <Footer wordmarkVideoSrc={HERO_SHOWREEL_VIDEO} />

      {/* Etapa 05 + 07: Cinema Lightbox Player (Showreel 16:9 + 11 Projetos 9:16 Nativos) */}
      <CinemaLightbox
        project={selectedProject}
        projects={lightboxCatalog}
        onSelectProject={setSelectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {/* Etapa 05: Drawer "Sobre" (Perfil Rápido Wilker Paiva) */}
      <AboutDrawer isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
    </>
  );
}
