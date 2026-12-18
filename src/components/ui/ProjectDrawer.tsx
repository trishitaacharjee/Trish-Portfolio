import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Github,
  Layers,
  X,
} from 'lucide-react';
import { PROJECTS, ProjectItem } from '../../data/portfolioData';
import { soundEngine } from '../../utils/sound';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectDrawer({
  project,
  onClose,
  onSelectProject,
}: ProjectDrawerProps) {
  const currentIndex = project
    ? PROJECTS.findIndex((item) => item.id === project.id)
    : -1;

  const handleStep = (direction: -1 | 1) => {
    if (currentIndex === -1) return;
    soundEngine.playClick();
    soundEngine.playArrivalChime();
    const nextIndex = (currentIndex + direction + PROJECTS.length) % PROJECTS.length;
    onSelectProject(PROJECTS[nextIndex]);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.aside
          key="project-drawer"
          initial={{ x: '105%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '105%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 310, damping: 32 }}
          aria-label={project.title}
          className="fixed top-20 right-3 bottom-3 z-50 flex w-[calc(100vw-1.5rem)] max-w-md flex-col overflow-hidden rounded-3xl glass-panel-strong sm:top-24 sm:right-6 sm:bottom-6"
        >
          {/* Accent top shimmer bar */}
          <div
            className="h-1.5 w-full shrink-0"
            style={{
              background: `linear-gradient(90deg, ${project.accentHex}, #C9AFDA, #F0C48A)`,
            }}
          />

          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-portfolio-line px-6 py-5">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-lg px-1.5 font-mono text-[11px] font-bold text-white"
                  style={{ backgroundColor: project.accentHex }}
                >
                  {project.code}
                </span>
                <span className="rounded-full border border-portfolio-line bg-portfolio-surface-2 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-portfolio-pink-strong">
                  {project.category}
                </span>
              </div>
              <h2 className="mt-2.5 font-serif text-2xl font-bold leading-snug text-portfolio-text">
                {project.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Close project details"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-portfolio-line bg-portfolio-surface/80 text-portfolio-text-dim transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            <div>
              <p className="text-sm leading-relaxed text-portfolio-text/90">
                {project.summary}
              </p>
            </div>

            <div>
              <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-portfolio-pink-strong">
                <Layers className="h-3.5 w-3.5" />
                <span>Architecture Highlights</span>
              </div>
              <ul className="space-y-2.5">
                {project.architectureHighlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 rounded-2xl border border-portfolio-line bg-portfolio-surface/65 p-3 text-xs leading-relaxed text-portfolio-text-dim"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.accentHex }}
                    />
                    <span className="text-portfolio-text/90">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-portfolio-pink-strong">
                Tech Stack
              </div>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-portfolio-line bg-portfolio-surface-2 px-2.5 py-1 font-mono text-xs font-medium text-portfolio-text"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Footer CTA + Node switcher */}
          <div className="border-t border-portfolio-line bg-portfolio-surface/55 px-6 py-4 space-y-3">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.playClick()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-portfolio-pink-strong px-4 py-3 text-sm font-bold text-white shadow-rose-sm transition hover:-translate-y-0.5 hover:opacity-95"
            >
              <Github className="h-4 w-4" />
              <span>View Code on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-85" />
            </a>

            <div className="flex items-center justify-between text-xs text-portfolio-text-dim">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono transition hover:bg-portfolio-surface-2 hover:text-portfolio-pink-strong"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Prev node</span>
              </button>
              <span className="font-mono text-[11px]">
                {currentIndex + 1} / {PROJECTS.length}
              </span>
              <button
                type="button"
                onClick={() => handleStep(1)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono transition hover:bg-portfolio-surface-2 hover:text-portfolio-pink-strong"
              >
                <span>Next node</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
