# Trishita Acharjee — Interactive 3D Portfolio

An interactive 3D constellation portfolio built with **React**, **TypeScript**, **Three.js** (`@react-three/fiber` & `@react-three/drei`), **Framer Motion**, and **Tailwind CSS**, preserving the signature rose-blush & berry-plum visual identity.

**Live Portfolio:** https://trishitaacharjee.github.io/Trish-Portfolio/

## Architecture

- `src/data/portfolioData.ts` — Typed dataset containing extracted bio, education, internships, skills, Giving Back philosophy, and 3D constellation project nodes.
- `src/components/canvas/Scene.tsx` — Full-screen React Three Fiber scene with studio + rose/lilac rim lighting, floating particles, constellation topology edges, `OrbitControls`, and smooth camera focus transitions.
- `src/components/canvas/ProjectNode.tsx` — Translucent crystalline architectural 3D nodes with metallic orbital rings, hover glow, and floating HTML labels.
- `src/components/ui/Navbar.tsx` — Minimal glassmorphic HUD with GitHub link, Contact modal trigger, `2D Grid View` / `3D Constellation` toggle, theme switcher, and downloadable resume (`public/resume.pdf`).
- `src/components/ui/ProjectDrawer.tsx` — Glassmorphic slide-in drawer displaying project architecture highlights, tech stack badges, and GitHub links.
- `src/components/ui/FallbackGrid.tsx` — Responsive 2D view & automatic WebGL-unavailable fallback containing all projects, research, skills, experience timeline, and contact details.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & GitHub Pages Deployment

```bash
npm run build
```

Configured with `base: '/Trish-Portfolio/'` in `vite.config.ts` and automated deployment via `.github/workflows/deploy.yml` on push to `main`.

## Contact

- **Email:** trishitaacharjee2@gmail.com
- **Location:** Bengaluru, India
- **GitHub:** https://github.com/trishitaacharjee
