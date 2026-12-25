import { ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { PROFILE, PROJECTS, ProjectItem } from '../../data/portfolioData';
import { soundEngine } from '../../utils/sound';

interface HeroOverlayProps {
  selectedProject: ProjectItem | null;
  hoveredId: string | null;
  soundOn: boolean;
  onHoverProject: (id: string | null) => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenAbout: () => void;
  onToggle2D: () => void;
  onToggleSound: () => void;
  onResetView: () => void;
}

function playHoverSafe() {
  if (
    typeof navigator === 'undefined' ||
    !('userActivation' in navigator) ||
    navigator.userActivation.hasBeenActive
  ) {
    soundEngine.playHover();
  }
}

export function HeroOverlay({
  selectedProject,
  hoveredId,
  soundOn,
  onHoverProject,
  onSelectProject,
  onOpenAbout,
  onToggle2D,
  onToggleSound,
  onResetView,
}: HeroOverlayProps) {
  const resumeHref = `${import.meta.env.BASE_URL}resume.pdf`;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-5 py-6 sm:px-10 sm:py-8">
      {/* Top-Left Editorial Header & Vertical Project Index */}
      <div className="flex max-w-xl flex-col gap-7">
        {/* Bold Editorial Title */}
        <header className="pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onResetView();
            }}
            className="group text-left focus:outline-none"
          >
            <h1 className="font-sans text-xl font-bold uppercase tracking-[0.18em] text-[#FFF1F2] transition-colors group-hover:text-[#F472B6] sm:text-2xl">
              TRISHITA ACHARJEE
            </h1>
            <p className="mt-1 font-mono text-xs tracking-wide text-[#FDA4AF]/90 sm:text-[13px]">
              Software &amp; AI Engineer · Bengaluru
            </p>
          </button>
        </header>

        {/* Clean Vertical Project Index (hidden smoothly while Project Detail View is open) */}
        {!selectedProject && (
          <nav
            aria-label="Project Index"
            className="pointer-events-auto flex max-h-[calc(100vh-14.5rem)] flex-col gap-1 overflow-y-auto pr-2"
          >
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#FDA4AF]/65">
              Selected Index ({PROJECTS.length})
            </div>

            {PROJECTS.map((project, idx) => {
              const isHovered = hoveredId === project.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onMouseEnter={() => {
                    playHoverSafe();
                    onHoverProject(project.id);
                  }}
                  onMouseLeave={() => onHoverProject(null)}
                  onFocus={() => onHoverProject(project.id)}
                  onBlur={() => onHoverProject(null)}
                  onClick={() => {
                    soundEngine.playClick();
                    soundEngine.playArrivalChime();
                    onSelectProject(project);
                  }}
                  className={`group flex w-full items-baseline justify-between gap-4 rounded-lg px-2.5 py-2 text-left transition-all duration-200 ${
                    isHovered
                      ? 'bg-[#F472B6]/14 translate-x-1.5'
                      : 'hover:bg-[#F472B6]/10'
                  }`}
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span
                      className={`font-mono text-[11px] shrink-0 transition-colors ${
                        isHovered ? 'text-[#F472B6]' : 'text-[#FDA4AF]/55'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <span className="truncate font-sans text-xs font-semibold uppercase tracking-[0.09em] sm:text-sm">
                      <span
                        className={`transition-colors ${
                          isHovered ? 'text-[#F472B6]' : 'text-[#FBE9F0]'
                        }`}
                      >
                        {project.title.toUpperCase()}
                      </span>
                      <span className="mx-2 font-mono text-[11px] font-normal text-[#FDA4AF]/45">
                        //
                      </span>
                      <span
                        className={`font-mono text-[11px] font-medium tracking-wider transition-colors ${
                          isHovered ? 'text-[#FDA4AF]' : 'text-[#D3A8BC]/80'
                        }`}
                      >
                        {project.category.toUpperCase()}
                      </span>
                    </span>
                  </div>

                  <ArrowUpRight
                    className={`h-3.5 w-3.5 shrink-0 transition-all ${
                      isHovered
                        ? 'text-[#F472B6] opacity-100 translate-x-0'
                        : 'text-[#FDA4AF] opacity-0 -translate-x-1'
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Minimal Editorial Footer & Sound Toggle */}
      <footer className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#FBCFE8]/12 pt-4 text-xs">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#D3A8BC]">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenAbout();
            }}
            className="transition-colors hover:text-[#F472B6]"
          >
            About
          </button>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playClick()}
            className="transition-colors hover:text-[#F472B6]"
          >
            GitHub
          </a>

          <a
            href={`mailto:${PROFILE.email}`}
            onClick={() => soundEngine.playClick()}
            className="transition-colors hover:text-[#F472B6]"
          >
            Email
          </a>

          <a
            href={resumeHref}
            download="Trishita_Acharjee_Resume.pdf"
            onClick={() => soundEngine.playClick()}
            className="transition-colors hover:text-[#F472B6]"
          >
            Resume
          </a>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggle2D();
            }}
            className="text-[#FDA4AF] transition-colors hover:text-[#F472B6]"
          >
            2D Archive
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onToggleSound();
          }}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition ${
            soundOn
              ? 'border-[#F472B6] bg-[#F472B6]/20 text-[#FFF1F2]'
              : 'border-[#FBCFE8]/20 bg-[#230F28]/70 text-[#D3A8BC] hover:border-[#F472B6]/60 hover:text-[#FFF1F2]'
          }`}
        >
          {soundOn ? (
            <Volume2 className="h-3.5 w-3.5 text-[#F472B6]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-[#FDA4AF]/75" />
          )}
          <span>🔊 Sound: {soundOn ? 'On' : 'Off'}</span>
        </button>
      </footer>
    </div>
  );
}
