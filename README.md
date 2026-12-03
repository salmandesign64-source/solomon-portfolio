# Solomon — Senior Visual & UI/UX Designer Portfolio

Clean, modular React 19 + TypeScript + Vite + Tailwind CSS v4 codebase regenerated from the single-file HTML bundle (`Portfolio preview (row transition + Approach reveal) (2).html`).

## Scripts

```bash
npm run dev           # Start local Vite dev server (http://localhost:5173)
npm run build         # Production multi-file build in dist/
npm run build:single  # Single-file self-contained HTML build in dist-single/
npm run preview       # Preview production build
```

## Project Structure

```text
src/
├── App.tsx                             # Root router, preloader, smooth scroll & page layout
├── main.tsx                            # React entrypoint
├── index.css                           # Tailwind v4 + custom animations & curtain loader CSS
├── assets/                             # Extracted WebP assets (11 deduplicated images)
├── types/portfolio.ts                  # TypeScript interfaces
├── data/defaults.ts                    # Default section copy, projects & orbit items
├── lib/
│   ├── assets.ts                       # Asset map, Unsplash URL optimizer & fallbacks
│   ├── firebase.ts                     # Firestore/Auth/Storage & real-time useSiteData hook
│   ├── router.ts                       # Client-side router & page transition triggers
│   └── smoothScroll.ts                 # Lenis + GSAP ScrollTrigger sync
└── components/
    ├── Header.tsx                      # Floating glowing pill dock & expandable menu
    ├── Hero.tsx                        # Responsive wordmark, marquee & day/night toggle
    ├── AboutSection.tsx                # 4-column split reveal, kinetic text & counters
    ├── CapabilitiesSection.tsx         # "What I Do" expanding cover & pinned horizontal track
    ├── PortfolioSection.tsx            # "Selected Work" diagonal gallery & 4-row curtain exit
    ├── ApproachSection.tsx             # "My Approach" intro recede & sticky chapter cards
    ├── CTASection.tsx                  # 5-column split reveal & 10 orbiting project cards
    ├── Footer.tsx                      # 4-column curtain reveal, live clock & blurred wordmark
    ├── CurtainPreloader.tsx            # Opening curtain preloader with card stack shuffle
    ├── CustomCursor.tsx                # Context-aware custom cursor with VIEW badge
    ├── PageTransitionOverlay.tsx       # Two-layer curtain page transition
    ├── MotionPrimitives.tsx            # KineticText, EditorialButton, RollingText, ResponsiveImage
    ├── ContactModal.tsx                # Project inquiry modal
    ├── ProjectsPage.tsx                # /projects archive with category filters
    ├── CaseStudyPage.tsx               # /projects/:slug detail view
    ├── GalleryLightbox.tsx             # Fullscreen image lightbox
    └── AdminPage.tsx                   # /admin CMS console
```
