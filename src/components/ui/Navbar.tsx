import {
  Compass,
  Download,
  Github,
  List,
  Mail,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PROFILE } from '../../data/portfolioData';
import { soundEngine } from '../../utils/sound';

interface NavbarProps {
  viewMode: '3d' | '2d';
  isDark: boolean;
  soundOn: boolean;
  onToggleView: () => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenContact: () => void;
  onBrandClick: () => void;
}

export function Navbar({
  viewMode,
  isDark,
  soundOn,
  onToggleView,
  onToggleTheme,
  onToggleSound,
  onOpenContact,
  onBrandClick,
}: NavbarProps) {
  const resumeHref = `${import.meta.env.BASE_URL}resume.pdf`;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4 pointer-events-none">
      <nav
        aria-label="Primary Navigation"
        className="glass-panel pointer-events-auto mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5 sm:px-5"
      >
        {/* Brand & Role */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBrandClick();
          }}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-portfolio-pink-strong opacity-65" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-portfolio-pink-strong" />
          </span>
          <div className="leading-tight">
            <div className="font-serif text-base font-bold tracking-tight text-portfolio-text group-hover:text-portfolio-pink-strong transition-colors sm:text-lg">
              {PROFILE.name}
            </div>
            <div className="font-mono text-[11px] font-medium text-portfolio-pink-strong">
              {PROFILE.roleTitle}
            </div>
          </div>
        </button>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleSound();
            }}
            aria-label={soundOn ? 'Mute ambient sound' : 'Enable ambient sound'}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              soundOn
                ? 'border-portfolio-pink-strong bg-portfolio-pink-strong text-white shadow-rose-sm'
                : 'border-portfolio-line bg-portfolio-surface/75 text-portfolio-text hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong'
            }`}
          >
            {soundOn ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>Sound: {soundOn ? 'On' : 'Off'}</span>
          </button>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playClick()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-portfolio-line bg-portfolio-surface/75 px-3 py-2 text-xs font-semibold text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
          >
            <Github className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">GitHub</span>
          </a>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenContact();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-portfolio-line bg-portfolio-surface/75 px-3 py-2 text-xs font-semibold text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
          >
            <Mail className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Contact</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleView();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-portfolio-line bg-portfolio-surface-2/85 px-3 py-2 text-xs font-semibold text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
          >
            {viewMode === '3d' ? (
              <>
                <List className="h-3.5 w-3.5 text-portfolio-pink-strong" />
                <span>2D List View</span>
              </>
            ) : (
              <>
                <Compass className="h-3.5 w-3.5 text-portfolio-pink-strong" />
                <span>3D Island World</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleTheme();
            }}
            aria-label={isDark ? 'Switch to Sunlit Blush theme' : 'Switch to Sunset Berry theme'}
            title={isDark ? 'Switch to Sunlit Blush theme' : 'Switch to Sunset Berry theme'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-portfolio-line bg-portfolio-surface/75 text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <a
            href={resumeHref}
            download="Trishita_Acharjee_Resume.pdf"
            onClick={() => soundEngine.playClick()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-portfolio-pink-strong px-3.5 py-2 text-xs font-bold text-white shadow-rose-sm transition hover:-translate-y-0.5 hover:opacity-95"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Resume</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
