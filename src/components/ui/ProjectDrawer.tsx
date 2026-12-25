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
          className="fixed top-24 left-4 right-4 bottom-20 z-40 flex max-w-xl flex-col overflow-hidden rounded-2xl border border-[#FBCFE8]/18 bg-[#1F0D24]/82 text-[#FBE9F0] shadow-2xl backdrop-blur-xl sm:top-28 sm:left-10 sm:right-auto sm:bottom-20 sm:w-[490px]"
        >
          {/* Rose accent line */}
          <div
            className="h-[2px] w-full shrink-0"
            style={{
              background: `linear-gradient(90deg, ${project.accentHex}, #FDA4AF, transparent)`,
            }}
          />

          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#FBCFE8]/12 px-6 py-5">
            <div>
              <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em]">
                <span className="text-[#F472B6]">
                  {String(currentIndex + 1).padStart(2, '0')}
                </span>
                <span className="text-[#FDA4AF]/40">//</span>
                <span className="text-[#FDA4AF]">{project.category}</span>
              </div>
              <h2 className="mt-2 font-sans text-xl font-bold tracking-tight text-[#FFF1F2] sm:text-2xl">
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
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#FBCFE8]/18 bg-[#2A1330]/75 text-[#D3A8BC] transition hover:border-[#F472B6] hover:text-[#FFF1F2]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Details */}
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <p className="text-sm leading-relaxed text-[#FBE9F0]/90">
              {project.summary}
            </p>

            <div>
              <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FDA4AF]">
                <Layers className="h-3.5 w-3.5 text-[#F472B6]" />
                <span>Architecture Highlights</span>
              </div>
              <ul className="space-y-2">
                {project.architectureHighlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 rounded-xl border border-[#FBCFE8]/10 bg-[#27112D]/65 px-3.5 py-2.5 text-xs leading-relaxed text-[#E9D5E1]"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.accentHex }}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FDA4AF]">
                Tech Stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#FBCFE8]/15 bg-[#2C1432]/85 px-2.5 py-1 font-mono text-[11px] text-[#FCE7F3]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* GitHub CTA + Prev / Next Navigation */}
          <div className="border-t border-[#FBCFE8]/12 bg-[#180A1D]/70 px-6 py-4 space-y-3">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.playClick()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F472B6] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#1A0B1E] transition hover:bg-[#FDA4AF]"
            >
              <Github className="h-4 w-4" />
              <span>View Code on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <div className="flex items-center justify-between pt-0.5 font-mono text-[11px] text-[#D3A8BC]">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition hover:bg-[#F472B6]/15 hover:text-[#FFF1F2]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#F472B6]" />
                <span>Previous project</span>
              </button>

              <button
                type="button"
                onClick={() => handleStep(1)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition hover:bg-[#F472B6]/15 hover:text-[#FFF1F2]"
              >
                <span>Next project</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#F472B6]" />
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
