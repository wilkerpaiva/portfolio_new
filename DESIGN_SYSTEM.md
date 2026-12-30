# Design System & Playbook de Execução — Portfólio Wilker Paiva

> **Projeto:** Site Portfólio Profissional — Editor de Vídeo & Motion Designer  
> **Cliente / Marca:** Wilker Paiva (`wilker_paiva`) — Fortaleza, CE, Brasil  
> **Diretório Root:** `/home/gabson/Projetos/Projeto/portifoio-wilker`  
> **Stack Técnica:** Next.js (App Router + TypeScript) · Tailwind CSS · GSAP 3 (+ ScrollTrigger & Flip) · Three.js (WebGL / GLSL) · Lenis Smooth Scroll  
> **Referências Base:** Preloader, Header cinematográfico e Footer monumental inspirados em **Lusco** (`lusco-previa.mp4`) · Portfólio **Masonry estilo Pinterest** com vídeos proporcionalmente horizontais e bordas arredondadas (`border-radius`) · Identidade e curadoria extraídas de [behance.net/wilker_paiva](https://www.behance.net/wilker_paiva)  
> **Versão:** 1.1.0 — Design System + Guia de Execução Etapa a Etapa

---

## Sumário

0. [Diretriz de Atuação do Agente (Modo Creative Developer Awwwards)](#0-diretriz-de-atuação-do-agente-modo-creative-developer-awwwards)
1. [Visão Geral, Identidade & Direção Criativa](#1-visão-geral-identidade--direção-criativa)
2. [Arquitetura de Página (Escopo de Seções)](#2-arquitetura-de-página-escopo-de-seções)
3. [Fundações Visuais & Design Tokens](#3-fundações-visuais--design-tokens)
   - [3.1 Sistema de Cores (Dual-Polarity)](#31-sistema-de-cores-dual-polarity)
   - [3.2 Tipografia & Escala Fluida](#32-tipografia--escala-fluida)
   - [3.3 Espaçamento, Grid & Breakpoints](#33-espaçamento-grid--breakpoints)
   - [3.4 Border Radius, Bordas & Elevação](#34-border-radius-bordas--elevação)
   - [3.5 CSS Custom Properties (`tokens.css`)](#35-css-custom-properties-tokenscss)
4. [Especificação de Componentes & Seções](#4-especificação-de-componentes--seções)
   - [4.1 Preloader Cinematográfico (Lusco Intro)](#41-preloader-cinematográfico-lusco-intro)
   - [4.2 Header Adaptativo (Navbar Lusco)](#42-header-adaptativo-navbar-lusco)
   - [4.3 Hero Showreel Full-Bleed (Lusco Hero)](#43-hero-showreel-full-bleed-lusco-hero)
   - [4.4 Portfólio Masonry Horizontal (Estilo Pinterest)](#44-portfólio-masonry-horizontal-estilo-pinterest)
   - [4.5 Cinema Lightbox Player (Modal de Projeto)](#45-cinema-lightbox-player-modal-de-projeto)
   - [4.6 Drawer / Modal "Sobre" (Perfil Rápido)](#46-drawer--modal-sobre-perfil-rápido)
   - [4.7 Footer Monumental (Estilo Lusco com Dados do Wilker)](#47-footer-monumental-estilo-lusco-com-dados-do-wilker)
   - [4.8 Botões, Pills, Badges & Cursor Customizado](#48-botões-pills-badges--cursor-customizado)
5. [Sistema de Motion & Coreografia (GSAP + Lenis)](#5-sistema-de-motion--coreografia-gsap--lenis)
6. [Arquitetura WebGL / Three.js](#6-arquitetura-webgl--threejs)
7. [Curadoria & Mapeamento do Portfólio Atual (Behance)](#7-curadoria--mapeamento-do-portfólio-atual-behance)
8. [Arquitetura Técnica Next.js & Modelo de Dados](#8-arquitetura-técnica-nextjs--modelo-de-dados)
9. [Performance de Vídeo, Acessibilidade & Guardrails](#9-performance-de-vídeo-acessibilidade--guardrails)
10. [Passo a Passo de Desenvolvimento (Divisão em 7 Etapas)](#10-passo-a-passo-de-desenvolvimento-divisão-em-7-etapas)

---

## 0. Diretriz de Atuação do Agente (Modo Creative Developer Awwwards)

> **INSTRUÇÃO OBRIGATÓRIA PARA QUALQUER SESSÃO DE DESENVOLVIMENTO DESTE PROJETO:**

### 0.1 Papel e Mentalidade
**Atue como um Creative Developer Sênior + Arquiteto Front-end especialista em sites de alto impacto visual (nível Awwwards / FWA)**, com domínio profundo de:
- **Next.js (App Router, React 19, TypeScript estrito)**
- **GSAP 3 (`ScrollTrigger`, `Flip`, `@gsap/react` / `useGSAP`, `gsap.matchMedia`) + Lenis Smooth Scroll**
- **Three.js (`three`, `@react-three/fiber`, GLSL shaders de pós-processamento cinematográfico)**
- **Design Systems editoriais, tipografia suíça/cinematográfica, micro-interações e performance 60fps**

### 0.2 Regras Inegociáveis de Como Agir
1. **Execução Disciplinada — Uma Etapa por Vez:**
   - **NUNCA** tente codar o projeto inteiro em uma única tacada.
   - Siga rigorosamente a divisão em **7 Etapas** definida na [Seção 10](#10-passo-a-passo-de-desenvolvimento-divisão-em-7-etapas).
   - Ao finalizar uma etapa, execute as validações obrigatórias (`npx tsc --noEmit` e `npm run build`), apresente um resumo objetivo do que foi entregue, liste como testar localmente e **aguarde a aprovação do usuário antes de iniciar a próxima etapa**.
2. **Fidelidade Cirúrgica ao Design System:**
   - **Zero valores mágicos / hardcoded** de cor, fonte, espaçamento, raio ou curva de easing espalhados nos componentes: tudo deve consumir `src/styles/tokens.css` e `src/lib/motion.ts`.
   - Respeite a dualidade cromática do **Lusco** (`#0A0A0A` Cinema Dark no Preloader/Hero/Lightbox → `#EFECE6` Warm Editorial Paper no Masonry/Footer). Não invente seções extras entre o Hero e o Masonry nem polua a interface com gradientes neon.
3. **Obsessão por Craft (Padrão Awwwards):**
   - Tipografia com `letter-spacing` negativo calibrado nos títulos, alinhamento óptico impecável e hierarquia clara.
   - Motion com linguagem de **ilha de edição cinematográfica** (`expo.out`, `power4.inOut`, cortes secos e elegantes) — **proibido** usar efeitos `bounce`, `elastic` ou animações lentas/genéricas.
   - **Animações sempre GPU-composited** (`transform`, `opacity`, `clip-path`). Nunca animar `top/left/width/height` diretamente fora do `GSAP Flip`.
4. **Regra Inviolável do Portfólio Masonry:**
   - **100% dos vídeos no grid Masonry devem permanecer proporcionalmente horizontais** (`21/9`, `16/9`, `16/10` ou `4/3`) com **bordas arredondadas** (`--radius-card: 16px` desktop / `12px` mobile).
   - Vídeos originalmente verticais (`9:16` Reels/Stories) **NUNCA** podem ser esticados nem cortados grosseiramente — aplique sempre o padrão **Vertical-in-Horizontal Stage** no card e exiba em `9:16` nativo ao abrir o Cinema Lightbox.
   - Use distribuição determinística *shortest-column* (nunca `column-count` puro com saltos) garantindo `CLS ≈ 0`.
5. **Arquitetura Limpa & Performance WebGL Real:**
   - TypeScript estrito (zero `any` injustificado).
   - Server Components por padrão; `'use client'` apenas nas folhas interativas (GSAP, Three.js, Player, Drawer).
   - Todo componente GSAP deve usar `useGSAP()` com cleanup automático e `gsap.matchMedia()` respeitando `prefers-reduced-motion`.
   - Todo canvas Three.js deve limitar DPR (`Math.min(dpr, 2)`), pausar quando fora do viewport (`IntersectionObserver`), possuir fallback HTML5 `<video>` e executar `.dispose()` de texturas, geometrias e materiais no unmount.
6. **Qualidade Verificada Antes de Entregar Cada Etapa:**
   - Sempre rodar verificação de tipos e build antes de encerrar a etapa.
   - Sempre validar visualmente responsividade nos 3 breakpoints: Mobile (`390px`), Tablet (`834px`) e Desktop (`1440px`).

---

## 1. Visão Geral, Identidade & Direção Criativa

### 1.1 Perfil Extraído do Portfólio Atual
- **Nome:** Wilker Paiva
- **Título / Cargo:** Editor de Vídeo & Motion Designer
- **Localização:** Fortaleza, CE — Brasil
- **Disponibilidade:** Disponível para projetos freelance e oportunidades em tempo integral
- **Experiência:** +3 anos atuando com anúncios de performance, vídeos para redes sociais, campanhas políticas/institucionais, YouTube, documentários e motion graphics (incl. *Bantu Estúdio* 2023–2025 e *Iteris / Globant* 2022)
- **Ferramentas Principais:** Adobe Premiere Pro · Adobe After Effects · DaVinci Resolve · Adobe Photoshop · Adobe Illustrator
- **Contatos Oficiais (extraídos do Behance):**
  - **E-mail:** `wilkerpaiva1@yahoo.com`
  - **WhatsApp / Telefone:** `+55 (85) 99743-9454`
  - **Behance:** `https://www.behance.net/wilker_paiva`
  - **LinkedIn:** `https://www.linkedin.com/in/wilkerpaiva`

### 1.2 Conceito Visual: *Editorial Cinema & Kinetic Grid*
O sistema visual combina duas forças complementares pensadas para um editor de vídeo e motion designer:

1. **Abertura Cinematográfica de Alto Contraste (Referência Lusco):**
   - Preloader em tela preta absoluta (`#0A0A0A`) com tira vertical de frames que expande para um Hero `100svh` full-bleed com vídeo showreel em alto contraste P&B/editorial, tipografia monumental centralizada, HUD técnico minimalista nos cantos inferiores e barra de navegação superior minimalista com pills.
2. **Galeria Editorial Clara + Masonry Horizontal Estilo Pinterest:**
   - Logo após o Hero, a página faz uma transição dramática para uma superfície de papel editorial quente (`#EFECE6`).
   - Essa neutralidade quase monocromática funciona como uma "parede de galeria": os thumbnails e previews em vídeo do Wilker — que vão de anúncios vibrantes de SaaS/redes sociais a campanhas coloridas, motion vectors e edições retrô — tornam-se os protagonistas absolutos da cor.
   - Todos os vídeos dentro do Masonry possuem **proporção estritamente horizontal** e **cantos arredondados (`border-radius`)**, gerando ritmo orgânico estilo Pinterest sem distorção ou cortes verticais agressivos.
3. **Encerramento Monumental (Footer Lusco Adaptado):**
   - Chamada direta para orçamento, bloco limpo com os contatos reais do Wilker e um wordmark gigante edge-to-edge com máscara de vídeo/shader Three.js no rodapé.

---

## 2. Arquitetura de Página (Escopo de Seções)

A página principal mantém foco absoluto no trabalho, evitando seções institucionais redundantes:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ [00] PRELOADER (Intro única por sessão — Filmstrip → Expansão Full)    │
├─────────────────────────────────────────────────────────────────────────┤
│ [01] HEADER ADAPTATIVO (Fixo: Links Esq · Logo Centro · 2 Pills Dir)   │
│      HERO SHOWREEL FULL-BLEED (100svh — Three.js Video Shader + HUD)   │
│      - Wordmark Monumental Central: "WILKER" / "WP"                    │
│      - Rodapé Hero Esq: "EDITOR DE VÍDEO & MOTION DESIGN"              │
│      - Rodapé Hero Dir: "FORTALEZA · +3 ANOS DE EXPERIÊNCIA"           │
├─────────────────────────────────────────────────────────────────────────┤
│ [02] SEÇÃO PORTFÓLIO — MASONRY HORIZONTAL ESTILO PINTEREST             │
│      - Cabeçalho Editorial ("Projetos selecionados") + Filtros Pill    │
│      - Grid Masonry Multi-Coluna (vídeos 100% horizontais + radius)    │
│      - Hover com preview mudo + clique abre Cinema Lightbox Player     │
├─────────────────────────────────────────────────────────────────────────┤
│ [03] FOOTER MONUMENTAL (Referência Lusco — Contatos Wilker Paiva)      │
│      - Esq: "Tem um vídeo para tirar do papel?"                        │
│      - Dir: E-mail, WhatsApp, LinkedIn, Behance + CTA "Pedir orçamento"│
│      - Base: Wordmark Gigante Edge-to-Edge com Vídeo/Shader Mascarado  │
│      - Sub-footer: Copyright + "Voltar ao topo ↑"                      │
└─────────────────────────────────────────────────────────────────────────┘
  * Overlay sob demanda: [Modal Showreel], [Cinema Lightbox], [Drawer Sobre]
```

---

## 3. Fundações Visuais & Design Tokens

### 3.1 Sistema de Cores (Dual-Polarity)

O Design System opera em **polaridade dupla intencional**:
- **Superfície Dark Cinema:** Preloader, Hero Showreel, Cinema Lightbox Player, palco de vídeos.
- **Superfície Light Editorial (Warm Bone):** Portfólio Masonry e Footer (fiel à transição cromática do Lusco).

| Token | Hex / Valor | Uso Semântico | Contraste |
| :--- | :--- | :--- | :--- |
| `--bg-cinema` | `#0A0A0A` | Fundo do Preloader, Hero Showreel e Lightbox | Base Dark |
| `--bg-cinema-elevated` | `#141414` | Cards internos do Lightbox, palco de vídeo 9:16-em-horizontal | — |
| `--bg-cinema-subtle` | `#1F1F1F` | Skeletons dark, divisores sutis em modo cinema | — |
| `--bg-editorial` | `#EFECE6` | Fundo principal da seção Masonry e Footer (off-white quente Lusco) | Base Light |
| `--bg-editorial-elevated` | `#F6F4EF` | Hover sutil de superfícies claras, filtros inativos elevados | — |
| `--bg-editorial-muted` | `#E4E0D8` | Skeleton loading no Masonry, fundos de badges sutis | — |
| `--ink-primary` | `#111111` | Títulos, wordmark em modo light, botões primários sólidos | 16.2:1 sobre `#EFECE6` (AAA) |
| `--ink-secondary` | `#4E4C47` | Subtítulos, descrições, links secundários | 7.3:1 sobre `#EFECE6` (AAA) |
| `--ink-muted` | `#7A7770` | Metadados mono (`COMERCIAL · 2024`), labels de apoio | 4.55:1 sobre `#EFECE6` (AA) |
| `--ink-on-dark` | `#F7F6F2` | Tipografia principal e wordmark sobre vídeo escuro | 18.1:1 sobre `#0A0A0A` (AAA) |
| `--ink-on-dark-muted` | `rgba(247, 246, 242, 0.66)` | Eyebrows mono e legendas secundárias no Hero/Lightbox | > 7:1 sobre `#0A0A0A` |
| `--border-editorial` | `rgba(17, 17, 17, 0.10)` | Hairlines dos cards Masonry, header scrolled, divisores | — |
| `--border-editorial-strong` | `rgba(17, 17, 17, 0.24)` | Borda de botões ghost/pill sobre fundo claro | — |
| `--border-dark` | `rgba(255, 255, 255, 0.16)` | Divisores no Lightbox e cards dark | — |
| `--border-dark-pill` | `rgba(255, 255, 255, 0.36)` | Borda do pill ghost `• Ver o reel` no Hero | — |
| `--accent-signal` | `#E85D2A` | **Uso estritamente pontual:** dot `REC`/status disponível, playhead da timeline do player, foco de timeline | Destaque editorial |
| `--accent-status-online` | `#22C55E` | Opcional para badge de disponibilidade no Drawer Sobre | — |

> **Regra de Ouro Cromática:** Mantenha 95% da interface nas cores neutras (`#0A0A0A`, `#EFECE6`, `#111111`, `#F7F6F2`). Não adicione gradientes neon ou fundos coloridos atrás do Masonry — a cor vibrante deve vir **exclusivamente dos vídeos e thumbnails do Wilker**.

---

### 3.2 Tipografia & Escala Fluida

Carregamento via `next/font/google` com `display: 'swap'` e CSS variables injetadas no `<html>`:

| Papel | Fonte | Pesos | Uso |
| :--- | :--- | :--- | :--- |
| **Display / Wordmark** | `Archivo` (ou SVG custom para o wordmark principal) | `700`, `800`, `900` | Wordmark monumental `WILKER`, títulos de impacto e números grandes |
| **UI & Editorial Sans** | `Inter` | `400`, `500`, `600` | Navegação, títulos de seção (`Projetos selecionados`), títulos dos cards, botões pill, parágrafos |
| **Technical Mono** | `JetBrains Mono` | `400`, `500` | Colchetes `[ WILKER PAIVA ]`, `[ 100 POR CENTO ]`, timecodes `00:48`, eyebrows `EDITOR DE VÍDEO & MOTION DESIGN`, metadados `ADS · 2024` |

#### Escala Tipográfica Fluida

| Token | Tamanho (`clamp`) | Line-Height | Letter-Spacing | Peso | Uso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-wordmark-hero` | `clamp(4.25rem, 13.5vw, 13rem)` | `0.88` | `-0.045em` | `900` | Wordmark central do Hero (`WILKER`) |
| `--text-wordmark-footer` | `clamp(4.5rem, 18vw, 19rem)` | `0.82` | `-0.05em` | `900` | Wordmark mascarado edge-to-edge no Footer |
| `--text-display-lg` | `clamp(2.5rem, 5vw, 4.5rem)` | `1.02` | `-0.035em` | `600` | Headline do Footer (`Tem um vídeo para tirar do papel?`) |
| `--text-section-title` | `clamp(2rem, 3.6vw, 3.25rem)` | `1.06` | `-0.03em` | `600` | Título da seção Portfólio (`Projetos selecionados`) |
| `--text-heading-sm` | `clamp(1.25rem, 1.8vw, 1.5rem)` | `1.2` | `-0.02em` | `500` | Título no Lightbox e Drawer Sobre |
| `--text-card-title` | `0.9375rem` (`15px`) | `1.3` | `-0.015em` | `500` | Título do projeto abaixo do vídeo no Masonry |
| `--text-body` | `1rem` (`16px`) | `1.55` | `-0.01em` | `400` | Bio, descrições de projeto no Lightbox |
| `--text-nav` | `0.8125rem` (`13px`) | `1.2` | `-0.005em` | `500` | Links do Header e botões Pill |
| `--text-mono-meta` | `0.6875rem` (`11px`) | `1.3` | `0.10em` | `400` | Metadados em caixa alta (`MOTION · 2024`, `EDITOR DE VÍDEO`) |
| `--text-mono-micro` | `0.625rem` (`10px`) | `1.2` | `0.14em` | `500` | Colchetes do Preloader (`[ WILKER PAIVA ]`), timecode `01:12` |

---

### 3.3 Espaçamento, Grid & Breakpoints

- **Unidade Base:** `4px` (`0.25rem`)
- **Container Máximo:** `1600px` (centralizado; Hero e Wordmark do Footer podem ir até `100%` com padding lateral consistente)
- **Padding Lateral Fluido (`--page-px`):** `clamp(1.25rem, 3vw, 2.75rem)` (`20px` no mobile → `44px` em telas largas)
- **Gutter do Masonry (`--masonry-gap`):** `clamp(1rem, 1.5vw, 1.5rem)` (`16px` → `24px`)
- **Ritmo Vertical de Seções:**
  - Hero → Portfólio Masonry: `padding-top: clamp(4.5rem, 8vw, 7.5rem)`
  - Portfólio Masonry → Footer: `padding-bottom: clamp(5rem, 9vw, 8rem)` + divisor `1px solid var(--border-editorial)`

| Breakpoint | Largura | Colunas Masonry | Comportamento Header |
| :--- | :--- | :--- | :--- |
| `xs` / Mobile | `< 640px` | `1` coluna | Links colapsam para botão `Menu` pill; CTAs simplificados |
| `sm` / Mobile L | `640px – 767px` | `1` coluna (ou `2` se landscape) | Menu drawer + `Ver reel` |
| `md` / Tablet | `768px – 1199px` | `2` colunas Masonry | Header horizontal completo (3 zonas) |
| `lg` / Desktop | `1200px – 1535px` | `3` colunas Masonry | Header completo + Cursor magnético customizado |
| `xl` / Ultrawide | `≥ 1536px` | `3` colunas (max `1600px`) ou `4` opcional | Container centralizado para preservar leitura cinematográfica |

---

### 3.4 Border Radius, Bordas & Elevação

O projeto exige **bordas arredondadas (`radius`) no Masonry**. Aplicamos a regra de **raios concêntricos** para manter precisão industrial:

| Token | Valor | Uso |
| :--- | :--- | :--- |
| `--radius-none` | `0px` | Hero full-bleed (edge-to-edge cinematográfico) |
| `--radius-sm` | `8px` | Badges de timecode, micro-tags sobre vídeo, thumbnails internas |
| `--radius-card-mobile` | `12px` | Cards do Masonry em viewports `< 768px` |
| `--radius-card` | `16px` | **Container principal de vídeo no Masonry** (desktop) |
| `--radius-modal` | `20px` | Player frame interno do Cinema Lightbox e Drawer Sobre |
| `--radius-pill` | `9999px` | Botões CTA (`Ver o reel`, `Pedir orçamento →`) e filtros de categoria |

- **Regra Concêntrica:** Se um elemento interno tiver `padding: 6px` dentro de um card `--radius-card: 16px`, seu raio interno deve ser `10px` (`R_inner = R_outer - padding`).
- **Sombras / Elevação:**
  - `--shadow-card-idle`: `none` (separação via hairline `1px solid var(--border-editorial)` — estética editorial limpa)
  - `--shadow-card-hover`: `0 18px 40px -16px rgba(10, 10, 10, 0.18)`
  - `--shadow-lightbox`: `0 32px 80px -20px rgba(0, 0, 0, 0.65)`

---

### 3.5 CSS Custom Properties (`tokens.css`)

```css
/* src/styles/tokens.css */
:root {
  /* Surfaces */
  --bg-cinema: #0A0A0A;
  --bg-cinema-elevated: #141414;
  --bg-cinema-subtle: #1F1F1F;

  --bg-editorial: #EFECE6;
  --bg-editorial-elevated: #F6F4EF;
  --bg-editorial-muted: #E4E0D8;

  /* Ink */
  --ink-primary: #111111;
  --ink-secondary: #4E4C47;
  --ink-muted: #7A7770;
  --ink-on-dark: #F7F6F2;
  --ink-on-dark-muted: rgba(247, 246, 242, 0.66);

  /* Borders & Glass */
  --border-editorial: rgba(17, 17, 17, 0.10);
  --border-editorial-strong: rgba(17, 17, 17, 0.24);
  --border-dark: rgba(255, 255, 255, 0.16);
  --border-dark-pill: rgba(255, 255, 255, 0.36);
  --glass-dark: rgba(10, 10, 10, 0.42);
  --glass-light: rgba(239, 236, 230, 0.86);

  /* Signal Accent (restrained) */
  --accent-signal: #E85D2A;

  /* Typography */
  --font-display: var(--font-archivo), system-ui, sans-serif;
  --font-sans: var(--font-inter), system-ui, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, monospace;

  /* Layout */
  --container-max: 1600px;
  --page-px: clamp(1.25rem, 3vw, 2.75rem);
  --header-height: 72px;
  --masonry-gap: clamp(1rem, 1.5vw, 1.5rem);

  /* Radii */
  --radius-sm: 8px;
  --radius-card: 16px;
  --radius-modal: 20px;
  --radius-pill: 9999px;

  /* Motion */
  --ease-cinema: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-editorial: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-snap: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-fast: 200ms;
  --dur-base: 420ms;
  --dur-slow: 850ms;

  /* Z-Index Layers */
  --z-webgl-bg: 0;
  --z-content: 10;
  --z-header: 40;
  --z-cursor: 50;
  --z-drawer: 60;
  --z-lightbox: 70;
  --z-preloader: 90;
}

@media (max-width: 767px) {
  :root {
    --header-height: 60px;
    --radius-card: 12px;
  }
}
```

---

## 4. Especificação de Componentes & Seções

### 4.1 Preloader Cinematográfico (Lusco Intro)

Reproduz a abertura icônica observada entre `00:00` e `00:02` de `lusco-previa.mp4`:

- **Fundo:** `--bg-cinema` (`#0A0A0A`), `position: fixed; inset: 0; z-index: var(--z-preloader)`.
- **Centro (Vertical Filmstrip):** Coluna central (`width: clamp(220px, 28vw, 380px)`) com pilha vertical de 3 frames horizontais (`aspect-ratio: 16 / 9`, `gap: 12px`) alternando stills de alto contraste do showreel do Wilker.
- **Laterais (Micro HUD Mono):**
  - Esquerda (alinhado ao centro vertical): `[ WILKER PAIVA ]` (`--text-mono-micro`, `--ink-on-dark-muted`)
  - Direita (alinhado ao centro vertical): `[ 00 POR CENTO ]` → anima até `[ 100 POR CENTO ]`
- **Transição de Saída:** Ao atingir `100%`, os colchetes laterais fazem fade-out, os frames superior e inferior deslizam para fora e o frame central **expande suavemente para `100vw × 100svh`**, revelando o vídeo showreel do Hero sem corte brusco.
- **Regra de UX:** Armazenar flag em `sessionStorage` para exibir a sequência completa apenas na primeira entrada da sessão (ou encurtar para `0.4s` em reloads), e pular instantaneamente se `prefers-reduced-motion: reduce`.

---

### 4.2 Header Adaptativo (Navbar Lusco)

Fiel à anatomia e comportamento observado de `00:03` a `00:21` no vídeo do Lusco:

- **Estrutura:** `position: fixed; top: 0; left: 0; right: 0; height: var(--header-height); padding: 0 var(--page-px);`
- **Grid de 3 Zonas (`grid-template-columns: 1fr auto 1fr`):**
  1. **Esquerda (Links de Navegação):**
     - `Projetos` (scroll suave até `#projetos`)
     - `Sobre` (abre o Drawer/Modal Sobre com bio, experiência e softwares do Wilker)
     - `Contato` (scroll suave até `#contato`)
     - Espaçamento `gap: 24px`, tipografia `--text-nav`.
  2. **Centro (Wordmark Compacto):**
     - **Oculto (`opacity: 0`, `y: -8px`)** enquanto o Hero estiver visível (para não duplicar o wordmark gigante do centro).
     - **Visível (`opacity: 1`, `y: 0`)** assim que o usuário rola além do Hero (`#projetos`), exibindo `WILKER PAIVA` (ou `W P` tracked em `Archivo 800`, `13px`, `letter-spacing: 0.22em`).
  3. **Direita (Grupo de CTAs em Pill — `gap: 10px`):**
     - **Botão Secundário (Ghost Pill):** `• Ver o reel` — dot de `5px` à esquerda (`--accent-signal` ao hover ou branco/preto em repouso), abre o Cinema Lightbox diretamente no Showreel principal.
     - **Botão Primário (Solid Pill):** `Pedir orçamento →` — rola até o Footer ou abre link direto de WhatsApp.

#### Estados Visuais do Header (ScrollTrigger Theme Switch)

| Propriedade | Estado `hero-dark` (Sobre o vídeo) | Estado `editorial-light` (Sobre Masonry/Footer) |
| :--- | :--- | :--- |
| Background | `transparent` (com scrim superior sutil) | `var(--glass-light)` + `backdrop-filter: blur(12px)` |
| Border-bottom | `transparent` | `1px solid var(--border-editorial)` |
| Links Nav | `#F7F6F2` (hover: `opacity: 0.7`) | `#111111` (hover: `opacity: 0.6`) |
| Wordmark Centro | Oculto (`opacity: 0`) | `#111111` (`opacity: 1`) |
| Pill `• Ver o reel` | Bg `rgba(10,10,10,0.28)` · Border `rgba(255,255,255,0.36)` · Texto `#F7F6F2` | Bg `transparent` · Border `rgba(17,17,17,0.24)` · Texto `#111111` |
| Pill `Pedir orçamento →` | Bg `#F7F6F2` · Texto `#111111` | Bg `#111111` · Texto `#F7F6F2` |

---

### 4.3 Hero Showreel Full-Bleed (Lusco Hero)

Fiel aos frames `00:03`–`00:18` de `lusco-previa.mp4`:

- **Dimensões:** `height: 100svh; min-height: 620px; width: 100%; position: relative; overflow: hidden; background: var(--bg-cinema);`
- **Camada 0 (Background Media — Three.js + Video):**
  - Loop de showreel de 15–25s em alta definição (estética P&B alto contraste ou color grading cinematográfico dessaturado no Hero, para dar unidade visual à entrada e contrastar com a explosão de cor do Masonry abaixo).
  - Renderizado via plano WebGL Three.js (com granulação de filme 35mm, vinheta óptica e resposta sutil ao cursor/scroll — ver Seção 6).
- **Camada 1 (Scrims de Legibilidade):**
  - Topo: `linear-gradient(to bottom, rgba(10,10,10,0.58) 0%, transparent 28%)`
  - Base: `linear-gradient(to top, rgba(10,10,10,0.68) 0%, transparent 32%)`
- **Camada 2 (Wordmark Central Monumental):**
  - Centralizado absoluta/flex no eixo X e Y: **`WILKER`** (ou wordmark SVG customizado onde um caractere incorpore um detalhe geométrico de playhead/aperture remetendo ao `O` bipartido do `LUSCO` e ao monograma `WP` do Behance do Wilker).
  - Cor: `#FFFFFF` (puro, alto impacto sobre o vídeo).
  - Comportamento no Scroll: Parallax vertical suave (`y: -18%`) enquanto a seção clara do Masonry sobe cobrindo o Hero.
- **Camada 3 (HUD Inferior — Alinhado a `--page-px`, `bottom: clamp(20px, 3vh, 36px)`):**
  - **Canto Inferior Esquerdo:**
    - Eyebrow (`--text-mono-meta`, uppercase, `--ink-on-dark-muted`): `EDITOR DE VÍDEO & MOTION DESIGN`
    - Descrição (`14px–15px`, `#F7F6F2`, `font-weight: 400`): `Anúncios, conteúdo digital, motion e storytelling`
  - **Canto Inferior Direito (alinhado à direita):**
    - Eyebrow (`--text-mono-meta`, uppercase, `--ink-on-dark-muted`): `FORTALEZA · DESDE 2022`
    - Métrica (`14px–15px`, `#F7F6F2`): `+3 anos · 28+ projetos entregues`

---

### 4.4 Portfólio Masonry Horizontal (Estilo Pinterest)

Peça central do portfólio, desenhada para atender simultaneamente aos **três requisitos obrigatórios**:
1. **Estética Masonry estilo Pinterest** (colunas escalonadas com ritmo editorial orgânico).
2. **Bordas arredondadas (`border-radius`)** em todos os cards.
3. **Vídeos estritamente proporcionais e horizontais (`width > height`)** dentro do grid.

#### A. Cabeçalho da Seção + Filtros (`#projetos`)
- **Linha Superior:**
  - Esquerda: Título `--text-section-title` (`Projetos selecionados`) + contador mono sobrescrito dinâmico conforme o filtro.
  - Direita: **Barra de Filtros em Pills** (scroll horizontal suave no mobile):
    - `Todos` · `Edição de Vídeo` · `Motion Design` · `Anúncios & Ads` · `Campanhas & Doc`
  - Ao trocar o filtro, o grid reorganiza os cards com **GSAP Flip** (`duration: 0.55`, `ease: power3.inOut`).

#### B. Regra de Ouro: Como Criar Ritmo Pinterest com Vídeos 100% Horizontais
O escalonamento orgânico estilo Pinterest nasce da **combinação curada de 4 proporções horizontais cinematográficas** distribuídas entre as colunas:

| Código de Proporção | Aspect Ratio | Relação Decimal | Quando Usar |
| :--- | :--- | :--- | :--- |
| `cinema-wide` | `21 / 9` | `2.33 : 1` | Cortes panorâmicos, showreels, transições glitch, vinhetas widescreen |
| `hd-standard` | `16 / 9` | `1.78 : 1` | Vídeos YouTube, Ads horizontais (ex: *Guiavet PRO*, *Canal Pedro Daher*, *Reel*) |
| `editorial-16-10` | `16 / 10` | `1.60 : 1` | Documentários, explicativos vetoriais, cases de motion |
| `classic-4-3` | `4 / 3` | `1.33 : 1` | Projetos retrô/CRT, vinhetas gráficas e palco horizontal para adaptação de Reels |

Em uma grade de **3 colunas no desktop** (`480px` por coluna), um card `4:3` tem altura de `360px`, um `16:10` tem `300px`, um `16:9` tem `270px` e um `21:9` tem `205px`. Alternando essas proporções horizontais entre as colunas, as bordas inferiores dos cards **nunca formam linhas rígidas**, reproduzindo o fluxo orgânico do Pinterest com **100% dos vídeos horizontais e sem distorção**.

#### C. Padrão Especial: "Vertical-in-Horizontal Stage" (para Projetos 9:16 do Behance)
Para projetos gravados em **9:16 (Reels / Instagram Ads / Stories)** como *Flexge Instagram ADS*, *Reels Quarter*, *Reels Cidadania* e *Stories Black Friday*:
- **Proibido:** esticar o vídeo 9:16 ou dar crop extremo cortando texto/rosto.
- **Solução Oficial:** Dentro do card Masonry (`4 / 3` ou `16 / 10`), exibir o vídeo 9:16 em um **Palco Horizontal de Estúdio (`--bg-cinema-elevated`)**:
  1. **Palco Centralizado com Backdrop Ambiente:** frame 9:16 centralizado com `height: 86%` e borda arredondada interna (`radius: 10px`) flutuando sobre camada desfocada/escura do próprio vídeo (`filter: blur(28px) brightness(0.35)`).
  2. **Tríptico Editorial (3 frames lado a lado):** para thumbs estáticas de Stories/Reels em sequência horizontal.
- Ao clicar no card, o **Cinema Lightbox** abre o vídeo em sua **proporção nativa 9:16 intacta**.

#### D. Algoritmo do Grid Masonry
- Não usar CSS `column-count` puro (quebra ordem de leitura e causa saltos com GSAP Flip).
- Usar container flex de `N` colunas (`3` desktop, `2` tablet, `1` mobile) com algoritmo determinístico **shortest-column** em `src/lib/masonry.ts` baseado no `masonryAspectRatio` conhecido de cada item (**CLS = 0.00**).

#### E. Anatomia do Componente `MasonryVideoCard`

```text
╭─────────────────────────────────────────╮  ← border-radius: 16px (overflow: hidden)
│ [HD · 00:45]                   [MOTION] │  ← Micro-badges mono (vidro escuro sutil)
│                                         │
│      Thumbnail WebP / AVIF (idle)       │  ← aspect-ratio: 16/9 | 16/10 | 4/3 | 21/9
│      Preview MP4/WebM mudo (hover)      │    object-fit: cover; scale(1.035) no hover
│                                         │
│                                  ( ▶ )  │  ← Botão play sutil (mobile) / cursor custom (desktop)
╰─────────────────────────────────────────╯
  Guiavet PRO | YouTube Ads                  ← --text-card-title (#111111, font-weight 500)
  ANÚNCIOS · 2024                            ← --text-mono-meta (#7A7770, uppercase)
```

---

### 4.5 Cinema Lightbox Player (Modal de Projeto)

- **Backdrop:** `rgba(10, 10, 10, 0.94)` + `backdrop-filter: blur(18px)`, `z-index: var(--z-lightbox)`.
- **Controles Estilo Ilha de Edição:** Play/Pause (`Espaço`), scrubber fino (`2px` → `6px` no hover) com playhead em `--accent-signal` (`#E85D2A`), timecode `JetBrains Mono` (`00:14 / 01:02`), Mute (`M`), Fullscreen (`F`), `Fechar [ESC]`.
- **Ficha Técnica:** Resumo do projeto, função do Wilker, tags de softwares (`Premiere Pro`, `After Effects`, `DaVinci Resolve`) e navegação `← Anterior` | `Próximo →`.

---

### 4.6 Drawer / Modal "Sobre" (Perfil Rápido)

Acionado pelo link `Sobre` no Header (`width: min(560px, 100vw)`, fundo `--bg-editorial`, borda esquerda `--border-editorial`):
- Avatar + badge `Disponível para freelance & tempo integral`
- Bio concisa (PT-BR) + histórico (*Bantu Estúdio 2023–2025*, *Iteris / Globant 2022*)
- Especialidades + badges de softwares + CTA direto WhatsApp / E-mail.

---

### 4.7 Footer Monumental (Estilo Lusco com Dados do Wilker)

Fiel aos frames `00:26`–`00:27` de `lusco-previa.mp4`:
- **Fundo:** `--bg-editorial` (`#EFECE6`), divisor superior `1px solid var(--border-editorial)`.
- **Bloco Superior (2 Colunas):**
  - **Esquerda:** Headline `--text-display-lg` (`Tem um vídeo para tirar do papel?`) + sublinha discreta.
  - **Direita:**
    - `wilkerpaiva1@yahoo.com` (clicável + ação copiar com toast sutil `"Copiado!"`)
    - `+55 (85) 99743-9454` (link `https://wa.me/5585997439454`)
    - `FORTALEZA, CE · BRASIL`
    - Pill Primário: `Pedir orçamento →`
    - Links sociais inline: `Behance ↗` · `LinkedIn ↗` · `WhatsApp ↗`
- **Bloco Monumental Inferior:** Wordmark **`WILKER`** edge-to-edge com máscara SVG vetorial revelando vídeo/shader cinematográfico em P&B dentro das letras.
- **Sub-Footer:** `© 2026 WILKER PAIVA · EDITOR DE VÍDEO & MOTION DESIGN` + `Voltar ao topo ↑`.

---

### 4.8 Botões, Pills, Badges & Cursor Customizado

| Variante | Altura | Padding X | Radius | Tipografia | Micro-interação |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PillPrimary` | `38px` | `18px` | `9999px` | `13px`, weight `500` | Seta `→` translada `+3px` no hover; `scale(0.97)` no active |
| `PillGhost` | `38px` | `16px` | `9999px` | `13px`, weight `500` | Bg sutil no hover; dot `•` pulsa em `--accent-signal` |
| `PillFilter` (Inativo/Ativo) | `34px` | `16px` | `9999px` | `12px`, weight `500` | Ativo: `#111111` bg + `#F7F6F2` texto |
| `TimecodeBadge` | `22px` | `8px` | `6px` | `JetBrains Mono 10px` | Bg `rgba(10,10,10,0.68)` + `blur(6px)` |

- **Cursor Customizado (`pointer: fine` apenas):** Cursor nativo em repouso; sobre `MasonryVideoCard` ou Hero surge pill magnético `ASSISTIR` / `VER REEL` via `gsap.quickTo`.

---

## 5. Sistema de Motion & Coreografia (GSAP + Lenis)

```ts
// src/lib/motion.ts
export const MOTION = {
  ease: {
    cinema: 'power4.inOut',
    editorial: 'expo.out',
    snap: 'power3.out',
    scrub: 'none',
  },
  duration: {
    micro: 0.22,
    ui: 0.42,
    reveal: 0.75,
    heroExpand: 1.05,
  },
  stagger: {
    cards: 0.06,
    nav: 0.04,
  },
} as const;
```

| ID | Trigger | Coreografia |
| :--- | :--- | :--- |
| **TL-01** `preloaderToHero` | `onMount` (1ª visita) | Contador `0→100` (`1.2s`) + rolagem filmstrip → frame central expande até `100vw × 100svh` (`1.0s`, `power4.inOut`) → wordmark `WILKER` + HUD entram com stagger. |
| **TL-02** `heroScrollParallax` | `ScrollTrigger` | Wordmark parallax `y: -18%` (`scrub: true`); ao cruzar `85%` do Hero, Header alterna `hero-dark` → `editorial-light` e revela logo central. |
| **TL-03** `masonryRevealAndFilter` | `ScrollTrigger.batch` + `Flip` | Entrada em lotes (`y: 36→0, opacity: 0→1`); troca de filtro via `Flip.getState()` → `Flip.from(state, { duration: 0.55, ease: 'power3.inOut' })`. |
| **TL-04** `lightboxTransition` | Clique em Card / `Ver o reel` | Backdrop fade + player `scale: 0.94→1, y: 20→0`. Pausa Lenis enquanto aberto. |
| **TL-05** `footerMonumentalReveal` | `ScrollTrigger` (`scrub: 0.6`) | Revelação ascendente por `clip-path` do wordmark mascarado no Footer. |

---

## 6. Arquitetura WebGL / Three.js

1. **`HeroShowreelCanvas`:** Plano fullscreen em câmera ortográfica com `THREE.VideoTexture` (`object-fit: cover` no shader) + fragment shader GLSL (`heroShowreel.frag.glsl`): film grain 35mm animado (`0.045`), vinheta óptica, micro-aberração cromática guiada por `uMouse` (lerp `0.08`) e distorção sutil ligada a `uScrollVelocity` do Lenis.
2. **`FooterWordmarkCanvas`:** Plano WebGL leve renderizando loop cinematográfico/fumaça GLSL mascarado por uma máscara SVG vetorial do wordmark `WILKER`, mantendo bordas 100% nítidas em qualquer DPI.
3. **Guardrails WebGL:** DPR máximo `2`, `IntersectionObserver` pausando renderização e `<video>` fora da tela, `.dispose()` completo no unmount e fallback HTML5 `<video>` em GPU fraca / `saveData` / `reduced-motion`.

---

## 7. Curadoria & Mapeamento do Portfólio Atual (Behance)

| # | Projeto (Behance) | Categoria | Original | Masonry (Horizontal) | Estratégia no Card |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | **Showreel — Edição & Motion Design** | `edicao` | 16:9 | `21/9` | Destaque principal com estética CRT/estúdio |
| 02 | **Guiavet PRO \| YouTube Ads** | `ads` | 16:9 | `16/9` | Vídeo horizontal nativo SaaS |
| 03 | **Edição de vídeo — Canal Pedro Daher** | `edicao` | 16:9 | `4/3` | Frame retrô TV + cortes cinematográficos |
| 04 | **Motion + Editing (Sustentabilidade CO2)** | `motion` | 16:9 | `16/10` | Vetor dark grid alto contraste |
| 05 | **Flexge Instagram ADS** | `ads` | 9:16 | `4/3` | **Vertical-in-Horizontal Stage** |
| 06 | **Motion de Vinheta — Café com Gabi** | `motion` | 16:9 | `16/9` | Tipografia cinética laranja + colagem |
| 07 | **Edição e Motion \| FBPC — Custo Brasil** | `motion` | 16:9 | `16/10` | Ilustração isométrica editorial |
| 08 | **Doc Solidariedade — SJRP** | `campanhas-doc` | 16:9 | `21/9` | Documentário widescreen |
| 09 | **Doc ZeroCem — Coberturas Reveladas** | `campanhas-doc` | 16:9 | `16/9` | Title card minimalista escuro |
| 10 | **Reels Quarter** | `ads` | 9:16 | `4/3` | **Vertical-in-Horizontal Stage** |
| 11 | **After Video Event — COMPOL** | `campanhas-doc` | 16:9 | `16/10` | Cortes dinâmicos de evento |
| 12 | **Ending Motion Graphics (Campanhas)** | `motion` | 16:9 | `4/3` | Colagens vibrantes com recorte |
| 13 | **Transição #ir! (Glitch RGB)** | `motion` | 16:9 | `21/9` | Loop curto glitch em fundo preto |
| 14 | **Lyric Video — Mulher Originária** | `motion` | 16:9 | `16/9` | Tipografia circular amarelo/verde |
| 15 | **Stories em Motion \| Venda de Produto** | `ads` | 9:16 | `16/10` | **Tríptico horizontal** / Stage |

---

## 8. Arquitetura Técnica Next.js & Modelo de Dados

### 8.1 Estrutura de Pastas
```text
portifoio-wilker/
├── DESIGN_SYSTEM.md
├── public/media/
│   ├── hero/                              # showreel-hero.mp4, poster.webp, preloader frames
│   └── projects/<slug>/                   # poster.webp, preview.mp4, full.mp4
└── src/
    ├── app/
    │   ├── layout.tsx                     # next/font + SmoothScrollProvider + Metadata SEO
    │   ├── page.tsx                       # Composição limpa das 4 seções + overlays
    │   └── globals.css                    # @import tokens.css + Tailwind v4
    ├── styles/tokens.css
    ├── data/
    │   ├── profile.ts                     # Contatos reais, bio, experiência, softwares
    │   └── projects.ts                    # Catálogo tipado (15 projetos mapeados)
    ├── lib/
    │   ├── gsap.ts                        # Registro centralizado (ScrollTrigger, Flip)
    │   ├── motion.ts                      # Tokens MOTION
    │   └── masonry.ts                     # Algoritmo shortest-column determinístico
    └── components/
        ├── layout/   (Preloader, Header, AboutDrawer, Footer, CustomCursor, SmoothScrollProvider)
        ├── hero/     (HeroShowreel)
        ├── webgl/    (HeroShowreelCanvas, FooterWordmarkCanvas, shaders/*.glsl)
        ├── portfolio/(PortfolioSection, FilterPills, MasonryGrid, MasonryVideoCard, CinemaLightbox)
        └── ui/       (PillButton, TimecodeBadge, WilkerWordmark)
```

### 8.2 Contrato TypeScript (`src/data/projects.ts`)
```ts
export type HorizontalAspectRatio = '21/9' | '16/9' | '16/10' | '4/3';
export type NativeMediaOrientation = 'horizontal' | 'vertical-9-16';
export type ProjectCategory = 'edicao' | 'motion' | 'ads' | 'campanhas-doc';

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  client?: string;
  year: number;
  category: ProjectCategory;
  categoryLabel: string;
  duration: string;
  masonryAspectRatio: HorizontalAspectRatio; // SEMPRE horizontal no grid
  nativeOrientation: NativeMediaOrientation; // 'vertical-9-16' ativa Stage no card
  posterUrl: string;
  previewVideoUrl?: string;
  fullVideoUrl: string;
  summary: string;
  role: string;
  tools: string[];
  featured?: boolean;
}
```

---

## 9. Performance de Vídeo, Acessibilidade & Guardrails

- **Hero Loop:** `1920×1080`, `24–30fps`, sem áudio (`-an`), H.264 + WebM, alvo **`3–6 MB`**, sempre com `poster.webp` (`< 120 KB`) e `priority`.
- **Hover Previews no Masonry:** `720p`, `4–6s`, mudo, **`400 KB – 1.2 MB`**, `preload="none"`, carregado apenas sob demanda no viewport/hover.
- **WCAG 2.1 AA:** Contraste ≥ `4.5:1`, suporte total a `prefers-reduced-motion: reduce`, foco preso (*focus trap*) em modais/drawers, atalhos de teclado no Lightbox (`Espaço`, `Esc`, `M`, `F`, `←`, `→`).
- **Core Web Vitals Alvo:** LCP `< 2.5s`, CLS `< 0.02`, INP `< 150ms`, `60fps` contínuos.

---

## 10. Passo a Passo de Desenvolvimento (Divisão em 7 Etapas)

> **Como usar este roadmap:** Inicie cada etapa pedindo explicitamente: *"Atue conforme a Seção 0 do `DESIGN_SYSTEM.md` e execute a **Etapa XX**"*. Só avance para a próxima após validar visualmente e aprovar a etapa concluída.

---

### Etapa 01 — Bootstrap Next.js, Design Tokens, Dados & Smooth Scroll
**Objetivo:** Criar a base arquitetural sólida, tipada e estilizada com todos os tokens do Design System antes de construir qualquer seção visual.

- **O que construir:**
  1. Inicializar projeto Next.js (App Router, TypeScript, Tailwind CSS, ESLint) dentro de `portifoio-wilker/`.
  2. Instalar dependências: `gsap`, `@gsap/react`, `lenis`, `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `lucide-react`.
  3. Configurar `next/font/google` (`Archivo`, `Inter`, `JetBrains Mono`) em `src/app/layout.tsx` + metadata SEO PT-BR do Wilker Paiva.
  4. Criar `src/styles/tokens.css`, `src/app/globals.css`, `src/lib/gsap.ts` e `src/lib/motion.ts`.
  5. Implementar `src/components/layout/SmoothScrollProvider.tsx` conectando **Lenis + GSAP ScrollTrigger** (`gsap.ticker.add` + `lagSmoothing(0)` + respeito a `prefers-reduced-motion`).
  6. Criar `src/data/profile.ts` (dados reais do Wilker) e `src/data/projects.ts` (os 15 projetos mapeados com tipos estritos e placeholders de preview elegantes/gerados para testar o grid imediatamente).
  7. Criar componentes atômicos `src/components/ui/PillButton.tsx`, `TimecodeBadge.tsx` e `WilkerWordmark.tsx` (SVG geométrico autoral de alta nitidez).
- **O que NÃO fazer nesta etapa:** Não implementar ainda Preloader, shaders Three.js, Masonry nem Footer.
- **Critério de Aceite (DoD):**
  - `npx tsc --noEmit` e `npm run build` passam com 0 erros.
  - Página de diagnóstico mínima ou shell inicial carrega com as 3 fontes corretas, fundo `#EFECE6`, tokens ativos e scroll suave Lenis funcionando.

---

### Etapa 02 — Preloader Cinematográfico & Header Adaptativo (Referência Lusco)
**Objetivo:** Construir a abertura estilo cinema (`lusco-previa.mp4` `00:00–00:02`) e a barra de navegação fixa de 3 zonas com troca automática de polaridade Dark ↔ Light.

- **O que construir:**
  1. `src/components/layout/Preloader.tsx`:
     - Fundo `#0A0A0A`, coluna central de 3 frames horizontais (`16:9`), colchetes mono laterais `[ WILKER PAIVA ]` e `[ 00 POR CENTO ]` → `[ 100 POR CENTO ]`.
     - Timeline GSAP `TL-01`: contagem, rolagem de frames e expansão do frame central até `100vw × 100svh`.
     - Flag em `sessionStorage` para não punir reloads repetidos + bypass instantâneo em `prefers-reduced-motion`.
  2. `src/components/layout/Header.tsx`:
     - Grid 3 zonas: esquerda (`Projetos`, `Sobre`, `Contato`), centro (wordmark compacto oculto no topo e visível ao rolar), direita (`• Ver o reel` + `Pedir orçamento →`).
     - Troca suave entre `data-theme="hero-dark"` e `data-theme="editorial-light"` controlada por ScrollTrigger.
     - Menu mobile limpo com animação GSAP de abertura/fechamento.
- **O que NÃO fazer nesta etapa:** Não criar ainda o shader Three.js do Hero (use um container placeholder dark `100svh` para testar a transição Dark↔Light do Header).
- **Critério de Aceite (DoD):**
  - Preloader executa em `60fps` sem bloquear interação após terminar.
  - Header troca perfeitamente de Dark para Light ao cruzar o fim do Hero e revela o wordmark central.
  - Responsivo impecável em `390px`, `834px` e `1440px`; build sem erros.

---

### Etapa 03 — Hero Showreel Full-Bleed + Shader WebGL Three.js
**Objetivo:** Entregar um Hero `100svh` de impacto Awwwards fiel ao Lusco (`00:03–00:18`), integrando vídeo showreel + pós-processamento óptico em Three.js.

- **O que construir:**
  1. `src/components/webgl/shaders/heroShowreel.vert.glsl` e `heroShowreel.frag.glsl` (ou módulos TS com GLSL):
     - Cálculo `object-fit: cover` perfeito no shader via `uResolution` e `uMediaResolution`.
     - Film grain 35mm animado, vinheta óptica, color grade editorial alto contraste, micro-aberração cromática ligada a `uMouse` (interpolado via `lerp`) e micro-distorção ligada a `uScrollVelocity`.
  2. `src/components/webgl/HeroShowreelCanvas.tsx`:
     - Cena `@react-three/fiber` / Three.js ortográfica com `VideoTexture` (e fallback procedural/HTML5 `<video>` se o arquivo MP4 ainda não existir ou em GPU fraca).
     - DPR limitado a `2`, pausa automática via `IntersectionObserver` quando fora da tela e `.dispose()` no unmount.
  3. `src/components/hero/HeroShowreel.tsx`:
     - Camadas: WebGL Canvas → Scrims topo/base → Wordmark monumental `WILKER` centralizado → HUD inferior esquerdo (`EDITOR DE VÍDEO & MOTION DESIGN`) e direito (`FORTALEZA · DESDE 2022`).
     - Timeline GSAP `TL-02`: parallax suave do wordmark no scroll + transição limpa para o bloco `#EFECE6`.
- **O que NÃO fazer nesta etapa:** Não construir o Masonry nem o Lightbox ainda (apenas conectar o botão `Ver o reel` a um handler preparado).
- **Critério de Aceite (DoD):**
  - Hero ocupa `100svh` sem scroll horizontal e sem cortes de texto no mobile.
  - Shader reage suavemente ao mouse e ao scroll em `60fps` e pausa ao rolar para baixo.
  - Fallback funciona perfeitamente com `prefers-reduced-motion` ativado.

---

### Etapa 04 — Portfólio Masonry Horizontal Estilo Pinterest + Filtros GSAP Flip
**Objetivo:** Implementar o coração do portfólio: galeria Masonry multi-coluna com **vídeos 100% horizontais**, **border-radius** refinado, preview no hover e filtros animados com `GSAP Flip`.

- **O que construir:**
  1. `src/lib/masonry.ts`: função determinística *shortest-column* que distribui os projetos em `3` (desktop), `2` (tablet) ou `1` (mobile) colunas conforme `masonryAspectRatio`, evitando `CLS`.
  2. `src/components/portfolio/FilterPills.tsx`: barra de filtros (`Todos`, `Edição de Vídeo`, `Motion Design`, `Anúncios & Ads`, `Campanhas & Doc`) com contadores e acessibilidade (`aria-pressed`).
  3. `src/components/portfolio/MasonryVideoCard.tsx`:
     - Container arredondado (`--radius-card: 16px` desktop / `12px` mobile) com hairline `var(--border-editorial)` e `overflow: hidden`.
     - Aspect ratios estritamente horizontais (`21/9`, `16/9`, `16/10`, `4/3`).
     - Suporte ao modo **Vertical-in-Horizontal Stage** quando `nativeOrientation === 'vertical-9-16'` (palco escuro + backdrop desfocado + frame 9:16 central com raio concêntrico).
     - Micro-badges (`duration` + `categoryLabel`), hover com delay de `120ms` iniciando preview mudo lazy-loaded + zoom interno `scale(1.035)` + sombra suave.
     - Rodapé tipográfico editorial (título + `CATEGORIA · ANO`).
  4. `src/components/portfolio/MasonryGrid.tsx` e `PortfolioSection.tsx`:
     - Entrada escalonada via `ScrollTrigger.batch` (`TL-03`).
     - Reorganização suave dos cards ao trocar filtro com **GSAP Flip**.
- **O que NÃO fazer nesta etapa:** Não construir o player modal completo ainda (clique no card dispara callback `onSelectProject(project)` pronto para a Etapa 05).
- **Critério de Aceite (DoD):**
  - Ritmo visual estilo Pinterest claramente perceptível com 100% dos vídeos proporcionais e horizontais.
  - Zero distorção em vídeos `9:16` (exibidos via Stage).
  - Troca de filtros fluida sem piscar nem causar saltos bruscos de layout.

---

### Etapa 05 — Cinema Lightbox Player, Drawer "Sobre" & Cursor Magnético
**Objetivo:** Tornar o portfólio completamente interativo com uma experiência de visualização de vídeo digna de editor profissional.

- **O que construir:**
  1. `src/components/portfolio/CinemaLightbox.tsx`:
     - Modal dark cinema (`rgba(10,10,10,0.94)` + blur), timeline GSAP `TL-04`, pausa automática do Lenis e *focus trap*.
     - Player HTML5 customizado estilo ilha de edição: Play/Pause (`Espaço`), timeline scrubber com playhead `#E85D2A`, timecode `JetBrains Mono`, Mute (`M`), Fullscreen (`F`), suporte nativo tanto para vídeos `16:9` quanto `9:16`.
     - Ficha técnica (resumo, papel, ferramentas) + botões `← Anterior` / `Próximo →` (com suporte a setas do teclado e `Esc`).
     - Ligação do botão `• Ver o reel` do Header diretamente ao Showreel no Lightbox.
  2. `src/components/layout/AboutDrawer.tsx`:
     - Slide-over lateral acionado pelo link `Sobre` na navbar com foto/monograma, disponibilidade, bio PT-BR, experiência (*Bantu Estúdio*, *Iteris/Globant*), stack Adobe/DaVinci e CTA WhatsApp/E-mail.
  3. `src/components/layout/CustomCursor.tsx`:
     - Pill magnético (`ASSISTIR` / `VER REEL`) com `gsap.quickTo` ativo apenas em dispositivos desktop (`pointer: fine`) e desativado em touch / `reduced-motion`.
- **Critério de Aceite (DoD):**
  - Qualquer card do Masonry e o botão `Ver o reel` abrem o Lightbox corretamente com controles responsivos e navegação por teclado.
  - Drawer "Sobre" abre/fecha suavemente com `Esc` e clique no backdrop.

---

### Etapa 06 — Footer Monumental Lusco com Contatos do Wilker & Wordmark WebGL
**Objetivo:** Fechar a página com a assinatura monumental do Lusco (`00:26–00:27`) personalizada para Wilker Paiva.

- **O que construir:**
  1. `src/components/webgl/FooterWordmarkCanvas.tsx`:
     - Wordmark gigante edge-to-edge **`WILKER`** usando máscara SVG vetorial nítida sobre canvas Three.js (ou vídeo loop otimizado com shader de luz/fumaça P&B), pausando automaticamente fora do viewport.
  2. `src/components/layout/Footer.tsx`:
     - Bloco superior 2 colunas: esquerda (`Tem um vídeo para tirar do papel?`), direita com os contatos reais (`wilkerpaiva1@yahoo.com` com clique-para-copiar + feedback visual, WhatsApp `+55 (85) 99743-9454`, `FORTALEZA, CE · BRASIL`, pill `Pedir orçamento →`, links `Behance ↗`, `LinkedIn ↗`, `WhatsApp ↗`).
     - Revelação ascendente do wordmark gigante via `ScrollTrigger` (`TL-05`).
     - Sub-footer legal (`© 2026 WILKER PAIVA`) + `Voltar ao topo ↑` usando Lenis.
- **Critério de Aceite (DoD):**
  - Todos os links de contato (mailto, WhatsApp, Behance, LinkedIn) testados e corretos.
  - Wordmark mascarado ocupa `100%` da largura sem overflow horizontal em nenhum breakpoint e roda a `60fps`.

---

### Etapa 07 — Mídia Real, Otimização de Vídeo, Acessibilidade & QA Final (Awwwards Polish)
**Objetivo:** Substituir assets provisórios pelas mídias reais do Wilker, calibrar micro-interações e blindar performance/SEO/acessibilidade para produção.

- **O que construir & auditar:**
  1. **Pipeline de Mídia Real:** Encodar Showreel Hero (`< 6MB`), posters `.webp` (`< 120KB`) e hover previews (`< 1.2MB`) dos projetos reais do Wilker e atualizar `src/data/projects.ts`.
  2. **Auditoria WebGL & Memória:** Verificar que `HeroShowreelCanvas` e `FooterWordmarkCanvas` pausam fora do viewport, não vazam memória e caem graciosamente para fallback sem WebGL.
  3. **Auditoria de Acessibilidade & Motion:** Testar navegação 100% por teclado, contrastes WCAG AA e modo `prefers-reduced-motion: reduce`.
  4. **SEO & OpenGraph:** Favicon/monograma `WP`, `og:image`, título e descrição otimizados para compartilhamento no WhatsApp, LinkedIn e Behance.
  5. **Validação Final:** `npx tsc --noEmit`, `npm run lint`, `npm run build` limpos + teste de produção (`npm run start`) em mobile, tablet e desktop.
- **Critério de Aceite (DoD):**
  - LCP `< 2.5s`, CLS `< 0.02`, zero erros no console, zero avisos de hidratação React, experiência visual fluida digna de portfólio sênior internacional.

---

### Prompts Rápidos para Conduzir o Projeto Etapa a Etapa

Copie e cole conforme avançarmos:
- **Etapa 01:** `Leia o DESIGN_SYSTEM.md, atue conforme a Seção 0 e execute a Etapa 01.`
- **Etapa 02:** `Etapa 01 aprovada. Siga o DESIGN_SYSTEM.md e execute a Etapa 02.`
- **Etapa 03:** `Etapa 02 aprovada. Siga o DESIGN_SYSTEM.md e execute a Etapa 03.`
- **Etapa 04:** `Etapa 03 aprovada. Siga o DESIGN_SYSTEM.md e execute a Etapa 04.`
- **Etapa 05:** `Etapa 04 aprovada. Siga o DESIGN_SYSTEM.md e execute a Etapa 05.`
- **Etapa 06:** `Etapa 05 aprovada. Siga o DESIGN_SYSTEM.md e execute a Etapa 06.`
- **Etapa 07:** `Etapa 06 aprovada. Siga o DESIGN_SYSTEM.md e execute a Etapa 07 (QA & Polimento Final).`
