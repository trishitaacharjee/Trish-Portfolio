import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Home,
  List,
  MapPin,
} from 'lucide-react';
import { PROFILE, PROJECTS, ProjectItem } from '../../data/portfolioData';
import { soundEngine } from '../../utils/sound';

interface HeroOverlayProps {
  selectedProject: ProjectItem | null;
  onStartTour: () => void;
  onNextIsland: () => void;
  onPrevIsland: () => void;
  onReturnHome: () => void;
  onSwitchTo2D: () => void;
}

export function HeroOverlay({
  selectedProject,
  onStartTour,
  onNextIsland,
  onPrevIsland,
  onReturnHome,
  onSwitchTo2D,
}: HeroOverlayProps) {
  const [bioCollapsed, setBioCollapsed] = useState(false);

  const selectedIndex = selectedProject
    ? PROJECTS.findIndex((p) => p.id === selectedProject.id)
    : -1;

  return (
    <>
      {/* Sleek, compact & collapsible bottom-left Bio Badge (no degree titles) */}
      <div className="fixed bottom-20 left-3 z-30 pointer-events-none sm:bottom-5 sm:left-5">
        <div className="glass-panel pointer-events-auto max-w-[260px] rounded-2xl px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2 w-2 shrink-0 rounded-full bg-portfolio-pink-strong" />
              <span className="truncate font-serif text-sm font-bold text-portfolio-text">
                {PROFILE.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBioCollapsed((c) => !c);
              }}
              aria-label={bioCollapsed ? 'Expand bio badge' : 'Collapse bio badge'}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-portfolio-line bg-portfolio-surface/75 text-portfolio-text-dim transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
            >
              {bioCollapsed ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {!bioCollapsed && (
            <div className="mt-1 space-y-1">
              <div className="font-mono text-[11px] font-semibold text-portfolio-pink-strong">
                {PROFILE.roleTitle}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-portfolio-text-dim">
                <MapPin className="h-3 w-3 shrink-0 text-portfolio-pink-strong" />
                <span>{PROFILE.location}</span>
              </div>
              <div className="pt-0.5 font-mono text-[10px] text-portfolio-text-dim/90">
                Click an island to sail · Drag to orbit
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Prominent bottom-center Interactive Tour & Explore Bar */}
      <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 pointer-events-none w-max max-w-[calc(100vw-1.5rem)]">
        <div className="glass-panel-strong pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-full px-3 py-2 sm:px-4">
          {selectedProject ? (
            <>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  soundEngine.playArrivalChime();
                  onReturnHome();
                }}
                title="Sail back to Studio Island"
                className="inline-flex items-center gap-1.5 rounded-full border border-portfolio-line bg-portfolio-surface/80 px-3 py-1.5 text-xs font-semibold text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
              >
                <Home className="h-3.5 w-3.5 text-portfolio-pink-strong" />
                <span className="hidden sm:inline">Home</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  soundEngine.playArrivalChime();
                  onPrevIsland();
                }}
                className="inline-flex items-center gap-1 rounded-full border border-portfolio-line bg-portfolio-surface/80 px-3 py-1.5 text-xs font-semibold text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </button>

              <span className="px-2 font-mono text-[11px] font-semibold text-portfolio-text">
                {selectedIndex + 1} / {PROJECTS.length} ·{' '}
                <span className="text-portfolio-pink-strong">
                  {selectedProject.shortLabel}
                </span>
              </span>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  soundEngine.playArrivalChime();
                  onNextIsland();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-portfolio-pink-strong px-4 py-1.5 text-xs font-bold text-white shadow-rose-sm transition hover:-translate-y-0.5 hover:opacity-95"
              >
                <span>Next Island</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  soundEngine.playArrivalChime();
                  onStartTour();
                }}
                className="inline-flex items-center gap-2 rounded-full bg-portfolio-pink-strong px-4 py-2 text-xs font-bold text-white shadow-rose-sm transition hover:-translate-y-0.5 hover:opacity-95 sm:text-sm"
              >
                <Compass className="h-4 w-4" />
                <span>Start Guided Tour</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  soundEngine.playArrivalChime();
                  onNextIsland();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-portfolio-line bg-portfolio-surface/85 px-3.5 py-2 text-xs font-semibold text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
              >
                <span>Next Island →</span>
              </button>
            </>
          )}

          <div className="h-4 w-px bg-portfolio-line hidden sm:block" />

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onSwitchTo2D();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-portfolio-line bg-portfolio-surface-2/85 px-3 py-1.5 text-xs font-semibold text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
          >
            <List className="h-3.5 w-3.5 text-portfolio-pink-strong" />
            <span>2D List View</span>
          </button>
        </div>
      </div>
    </>
  );
}
