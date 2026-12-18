import { Component, ErrorInfo, ReactNode, useEffect, useState } from 'react';
import { Scene } from './components/canvas/Scene';
import { ContactProfileModal } from './components/ui/ContactProfileModal';
import { FallbackGrid } from './components/ui/FallbackGrid';
import { HeroOverlay } from './components/ui/HeroOverlay';
import { Navbar } from './components/ui/Navbar';
import { ProjectDrawer } from './components/ui/ProjectDrawer';
import { PROJECTS, ProjectItem } from './data/portfolioData';
import { soundEngine } from './utils/sound';

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Gracefully degrades to the 2D FallbackGrid when WebGL context creation fails
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function App() {
  const [webglAvailable] = useState<boolean>(() => detectWebGL());
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() =>
    detectWebGL() ? '3d' : '2d'
  );
  // Default to sunlit pink-blossom world; user can toggle to sunset berry anytime
  const [isDark, setIsDark] = useState<boolean>(false);
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (contactOpen) {
          setContactOpen(false);
        } else if (selectedProject) {
          setSelectedProject(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [contactOpen, selectedProject]);

  const handleReturnHome = () => {
    setSelectedProject(null);
    setResetSignal((prev) => prev + 1);
  };

  const handleToggleView = () => {
    if (!webglAvailable) return;
    setViewMode((prev) => (prev === '3d' ? '2d' : '3d'));
  };

  const handleToggleSound = () => {
    const nextState = soundEngine.toggleAmbient();
    setSoundOn(nextState);
  };

  const handleStartTour = () => {
    setSelectedProject(PROJECTS[0]);
  };

  const handleStepIsland = (direction: -1 | 1) => {
    if (!selectedProject) {
      setSelectedProject(direction === 1 ? PROJECTS[0] : PROJECTS[PROJECTS.length - 1]);
      return;
    }
    const idx = PROJECTS.findIndex((p) => p.id === selectedProject.id);
    const nextIdx = (idx + direction + PROJECTS.length) % PROJECTS.length;
    setSelectedProject(PROJECTS[nextIdx]);
  };

  return (
    <div className="relative min-h-screen w-full bg-portfolio-bg text-portfolio-text selection:bg-portfolio-pink-strong selection:text-white">
      <Navbar
        viewMode={viewMode}
        isDark={isDark}
        soundOn={soundOn}
        onToggleView={handleToggleView}
        onToggleTheme={() => setIsDark((d) => !d)}
        onToggleSound={handleToggleSound}
        onOpenContact={() => setContactOpen(true)}
        onBrandClick={handleReturnHome}
      />

      {viewMode === '3d' && webglAvailable ? (
        <WebGLErrorBoundary
          fallback={
            <FallbackGrid
              webglUnavailable
              onSelectProject={(project) => setSelectedProject(project)}
            />
          }
        >
          <main className="relative h-screen w-full overflow-hidden">
            <Scene
              selectedProject={selectedProject}
              hoveredId={hoveredId}
              activeCategory="All"
              isDark={isDark}
              resetSignal={resetSignal}
              onHover={setHoveredId}
              onSelect={setSelectedProject}
            />

            <HeroOverlay
              selectedProject={selectedProject}
              onStartTour={handleStartTour}
              onNextIsland={() => handleStepIsland(1)}
              onPrevIsland={() => handleStepIsland(-1)}
              onReturnHome={handleReturnHome}
              onSwitchTo2D={() => setViewMode('2d')}
            />
          </main>
        </WebGLErrorBoundary>
      ) : (
        <main>
          <FallbackGrid
            webglUnavailable={!webglAvailable}
            onSelectProject={(project) => setSelectedProject(project)}
            onSwitchTo3D={() => setViewMode('3d')}
          />
        </main>
      )}

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelectProject={(project) => setSelectedProject(project)}
      />

      <ContactProfileModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}
