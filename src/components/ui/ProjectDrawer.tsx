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
          key={project.id}
          initial={{ x: -24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -24, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          aria-label={project.title}
          className="fixed top-24 left-4 right-4 bottom-20 z-40 flex max-w-xl flex-col overflow-hidden rounded-2xl border border-[#2D0A1E]/14 bg-[#FDF2F8]/88 text-[#2D0A1E] shadow-2xl backdrop-blur-xl sm:top-28 sm:left-10 sm:right-auto sm:bottom-20 sm:w-[490px]"
        >
          {/* Rose-berry accent line */}
          <div
            className="h-[2.5px] w-full shrink-0"
            style={{
              background: `linear-gradient(90deg, #9D174D, ${project.accentHex}, transparent)`,
            }}
          />

          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#2D0A1E]/12 px-6 py-5">
            <div>
              <div className="flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9D174D]">
                <span>{String(currentIndex + 1).padStart(2, '0')}</span>
                <span className="opacity-55">//</span>
                <span>{project.category}</span>
              </div>
              <h2 className="mt-2 font-sans text-xl font-bold tracking-tight text-[#2D0A1E] sm:text-2xl">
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
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2D0A1E]/18 bg-white/65 text-[#4A1533] transition hover:border-[#9D174D] hover:text-[#9D174D]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Details */}
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <p className="text-sm leading-relaxed text-[#2D0A1E]/90">
              {project.summary}
            </p>

            <div>
              <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9D174D]">
                <Layers className="h-3.5 w-3.5 text-[#9D174D]" />
                <span>Architecture Highlights</span>
              </div>
              <ul className="space-y-2">
                {project.architectureHighlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 rounded-xl border border-[#2D0A1E]/10 bg-white/55 px-3.5 py-2.5 text-xs leading-relaxed text-[#2D0A1E]/90"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9D174D]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9D174D]">
                Tech Stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#9D174D]/20 bg-[#FCE7F3]/90 px-2.5 py-1 font-mono text-[11px] font-medium text-[#2D0A1E]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* GitHub CTA + Prev / Next Navigation */}
          <div className="border-t border-[#2D0A1E]/12 bg-[#FCE7F3]/65 px-6 py-4 space-y-3">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.playClick()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#9D174D] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#2D0A1E]"
            >
              <Github className="h-4 w-4" />
              <span>View Code on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <div className="flex items-center justify-between pt-0.5 font-mono text-[11px] font-semibold text-[#4A1533]">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition hover:bg-[#9D174D]/12 hover:text-[#9D174D]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#9D174D]" />
                <span>Previous project</span>
              </button>

              <button
                type="button"
                onClick={() => handleStep(1)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition hover:bg-[#9D174D]/12 hover:text-[#9D174D]"
              >
                <span>Next project</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#9D174D]" />
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
