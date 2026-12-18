import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Mail,
  MapPin,
  Sparkles,
} from 'lucide-react';
import {
  CORE_STACK,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  ProjectCategory,
  ProjectItem,
  SKILL_GROUPS,
} from '../../data/portfolioData';
import { soundEngine } from '../../utils/sound';

interface FallbackGridProps {
  onSelectProject: (project: ProjectItem) => void;
  webglUnavailable?: boolean;
  onSwitchTo3D?: () => void;
}

const CATEGORIES: Array<ProjectCategory | 'All'> = [
  'All',
  'AI Systems',
  'Research',
  'Cloud',
];

export function FallbackGrid({
  onSelectProject,
  webglUnavailable = false,
  onSwitchTo3D,
}: FallbackGridProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory | 'All'>('All');
  const [copied, setCopied] = useState(false);

  const filteredProjects =
    activeCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  const handleCopyEmail = () => {
    navigator.clipboard
      .writeText(PROFILE.email)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  };

  const baseUrl = import.meta.env.BASE_URL;

  return (
    <div className="min-h-screen bg-portfolio-bg pt-28 pb-20 text-portfolio-text">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-20">
        {/* Hero Intro */}
        <section className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.9fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-portfolio-line bg-portfolio-surface px-3.5 py-1.5 font-mono text-xs text-portfolio-text-dim">
              <span className="h-2 w-2 rounded-full bg-portfolio-pink-strong" />
              <span>{PROFILE.statusBadge}</span>
              <span>·</span>
              <span>{PROFILE.location}</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
              Hi, I&apos;m {PROFILE.name}
            </h1>
            <p className="mt-2 font-mono text-base font-medium text-portfolio-pink-strong sm:text-lg">
              {PROFILE.roleTitle} · M.Tech Computer Science
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-portfolio-text-dim">
              {PROFILE.lede}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {CORE_STACK.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-portfolio-line bg-portfolio-surface-2 px-3 py-1 font-mono text-xs font-medium text-portfolio-text"
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              {!webglUnavailable && onSwitchTo3D && (
                <button
                  type="button"
                  onClick={onSwitchTo3D}
                  className="inline-flex items-center gap-2 rounded-2xl bg-portfolio-pink-strong px-5 py-3 text-sm font-bold text-white shadow-rose-sm transition hover:-translate-y-0.5"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Explore 3D Constellation</span>
                </button>
              )}
              <a
                href={`${baseUrl}resume.pdf`}
                download="Trishita_Acharjee_Resume.pdf"
                className="inline-flex items-center gap-2 rounded-2xl border border-portfolio-line bg-portfolio-surface px-5 py-3 text-sm font-semibold text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
              >
                <Download className="h-4 w-4" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
              <div className="absolute -inset-3 rounded-full bg-portfolio-pink/35 blur-2xl" />
              <div className="relative h-full w-full overflow-hidden rounded-full border-4 border-portfolio-pink bg-portfolio-surface shadow-rose">
                <img
                  src={`${baseUrl}avatar.jpg`}
                  alt={PROFILE.name}
                  className="h-full w-full object-cover object-[center_18%]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Projects & Research Grid */}
        <section id="projects-grid">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono text-xs font-semibold uppercase tracking-widest text-portfolio-pink-strong">
                Featured Engineering &amp; Research
              </div>
              <h2 className="mt-1 font-serif text-3xl font-bold">
                Projects &amp; Systems
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveCategory(category);
                  }}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                    activeCategory === category
                      ? 'bg-portfolio-pink-strong text-white shadow-rose-sm'
                      : 'border border-portfolio-line bg-portfolio-surface text-portfolio-text-dim hover:border-portfolio-pink-strong hover:text-portfolio-text'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="group flex flex-col justify-between rounded-3xl border border-portfolio-line bg-portfolio-surface p-6 transition hover:-translate-y-1 hover:border-portfolio-pink-strong hover:shadow-rose"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-bold text-white"
                        style={{ backgroundColor: project.accentHex }}
                      >
                        {project.code}
                      </span>
                      <span className="rounded-full bg-portfolio-surface-2 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-portfolio-pink-strong">
                        {project.category}
                      </span>
                    </div>

                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-portfolio-line px-2.5 py-1 font-mono text-[11px] text-portfolio-text-dim transition hover:border-portfolio-pink-strong hover:bg-portfolio-pink-strong hover:text-white"
                    >
                      <span>Code</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <h3 className="mt-4 font-serif text-xl font-bold text-portfolio-text">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-portfolio-text-dim">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg bg-portfolio-surface-2 px-2 py-0.5 font-mono text-[11px] text-portfolio-text-dim"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectProject(project);
                    }}
                    className="w-full rounded-xl border border-portfolio-line bg-portfolio-bg-soft py-2 font-mono text-xs font-semibold text-portfolio-pink-strong transition hover:border-portfolio-pink-strong hover:bg-portfolio-pink-strong hover:text-white"
                  >
                    Inspect Architecture →
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* About & Quick Facts */}
        <section className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="font-mono text-xs font-semibold uppercase tracking-widest text-portfolio-pink-strong">
              A little about me
            </div>
            <h2 className="font-serif text-3xl font-bold">About</h2>
            {PROFILE.bioParagraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="text-sm leading-relaxed text-portfolio-text-dim sm:text-base"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="space-y-3">
            {PROFILE.facts.map((fact) => (
              <div
                key={fact.index}
                className="flex items-start gap-3.5 rounded-2xl border border-portfolio-line bg-portfolio-surface p-4 transition hover:border-portfolio-lilac"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-portfolio-line bg-portfolio-surface-2 font-mono text-xs font-bold text-portfolio-pink-strong">
                  {fact.index}
                </span>
                <div>
                  <div className="font-serif text-base font-semibold text-portfolio-text">
                    {fact.title}
                  </div>
                  <div className="text-xs text-portfolio-text-dim sm:text-sm">
                    {fact.subtitle}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Technical Skills */}
        <section>
          <div className="font-mono text-xs font-semibold uppercase tracking-widest text-portfolio-pink-strong">
            What I work with
          </div>
          <h2 className="mt-1 font-serif text-3xl font-bold">Technical Skills</h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-portfolio-line bg-portfolio-surface p-5"
              >
                <h3 className="font-serif text-lg font-semibold text-portfolio-pink-strong">
                  {group.title}
                </h3>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-portfolio-surface-2 px-3 py-1 text-xs font-semibold text-portfolio-text"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Experience Timeline */}
        <section>
          <div className="font-mono text-xs font-semibold uppercase tracking-widest text-portfolio-pink-strong">
            Where I&apos;ve worked
          </div>
          <h2 className="mt-1 font-serif text-3xl font-bold">Experience</h2>

          <div className="mt-8 space-y-8 border-l-2 border-portfolio-line pl-6">
            {EXPERIENCES.map((exp) => (
              <div key={exp.organization} className="relative">
                <span className="absolute -left-[33px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-portfolio-surface bg-portfolio-pink-strong ring-2 ring-portfolio-pink-strong" />
                <div className="font-mono text-xs text-portfolio-text-dim">
                  {exp.period}
                </div>
                <h3 className="mt-1 font-serif text-xl font-bold text-portfolio-text">
                  {exp.role}
                </h3>
                <div className="text-sm font-semibold text-portfolio-pink-strong">
                  {exp.organization} · {exp.location}
                </div>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-portfolio-text-dim">
                  {exp.description}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {exp.highlights.map((h) => (
                    <li
                      key={h}
                      className="text-xs leading-relaxed text-portfolio-text-dim"
                    >
                      • {h}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Giving Back */}
        <section className="overflow-hidden rounded-3xl border border-portfolio-line bg-portfolio-surface">
          <div className="relative flex min-h-[280px] flex-col justify-between bg-portfolio-plum-header p-8 text-white">
            <img
              src={`${baseUrl}giving-back.png`}
              alt="Giving back inspiration"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative z-10 font-serif text-sm font-semibold opacity-90">
              {PROFILE.name} — {PROFILE.roleTitle}
            </div>
            <blockquote className="relative z-10 max-w-2xl">
              <p className="font-serif text-2xl italic leading-snug sm:text-3xl">
                {PROFILE.givingBack.quote}
              </p>
              <footer className="mt-2 text-sm text-white/80">
                {PROFILE.givingBack.attribution}
              </footer>
            </blockquote>
          </div>

          <div className="p-8 text-center">
            <h3 className="font-serif text-2xl font-bold">
              {PROFILE.givingBack.heading}
            </h3>
            <div className="mx-auto mt-4 max-w-2xl space-y-3 text-sm leading-relaxed text-portfolio-text-dim">
              {PROFILE.givingBack.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section
          id="contact-section"
          className="relative overflow-hidden rounded-3xl border border-portfolio-line bg-portfolio-surface p-8 text-center sm:p-12"
        >
          <h2 className="font-serif text-3xl font-bold">Open to Opportunities</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-portfolio-text-dim">
            I&apos;m currently exploring opportunities in software engineering, AI/ML,
            data, and related technology roles. Open to recruitment conversations,
            collaborations, and interesting technical work.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 rounded-2xl bg-portfolio-pink-strong px-6 py-3 text-sm font-bold text-white shadow-rose-sm transition hover:-translate-y-0.5"
            >
              <Mail className="h-4 w-4" />
              <span>Email me →</span>
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl border border-portfolio-line px-6 py-3 text-sm font-semibold text-portfolio-text transition hover:border-portfolio-lilac hover:text-portfolio-pink-strong"
            >
              <Github className="h-4 w-4" />
              <span>GitHub</span>
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-portfolio-text-dim">
            <span>{PROFILE.email}</span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 rounded-lg border border-portfolio-line px-2.5 py-1 transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-portfolio-pink-strong" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy email</span>
                </>
              )}
            </button>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-portfolio-pink-strong" />
              <span>{PROFILE.location}</span>
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
