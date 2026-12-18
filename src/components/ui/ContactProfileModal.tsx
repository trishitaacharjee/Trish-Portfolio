import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Github, Mail, MapPin, X } from 'lucide-react';
import { EXPERIENCES, PROFILE, SKILL_GROUPS } from '../../data/portfolioData';

interface ContactProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactProfileModal({ isOpen, onClose }: ContactProfileModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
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
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="contact-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile and contact modal"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-xl border border-portfolio-line bg-portfolio-surface/80 text-portfolio-text-dim transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-portfolio-pink shadow-rose-sm">
                <img
                  src={`${baseUrl}avatar.jpg`}
                  alt={PROFILE.name}
                  className="h-full w-full object-cover object-[center_18%]"
                />
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-portfolio-surface-2 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-portfolio-pink-strong">
                  <MapPin className="h-3 w-3" />
                  <span>{PROFILE.location}</span>
                </div>
                <h2 className="mt-1.5 font-serif text-2xl font-bold text-portfolio-text">
                  {PROFILE.name}
                </h2>
                <p className="font-mono text-xs text-portfolio-text-dim">
                  {PROFILE.roleTitle} · M.Tech CS @ Ramaiah Institute of Technology
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-portfolio-text-dim">
              {PROFILE.bioParagraphs.slice(0, 2).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            {/* Experience snapshot */}
            <div className="mt-6">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-portfolio-pink-strong">
                Experience
              </h3>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {EXPERIENCES.map((exp) => (
                  <div
                    key={exp.organization}
                    className="rounded-2xl border border-portfolio-line bg-portfolio-surface/75 p-3.5"
                  >
                    <div className="font-mono text-[11px] text-portfolio-text-dim">
                      {exp.period}
                    </div>
                    <div className="mt-0.5 font-serif text-base font-bold text-portfolio-text">
                      {exp.role}
                    </div>
                    <div className="text-xs font-semibold text-portfolio-pink-strong">
                      {exp.organization}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills snapshot */}
            <div className="mt-5">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-portfolio-pink-strong">
                Key Skills
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SKILL_GROUPS.flatMap((g) => g.skills)
                  .slice(0, 16)
                  .map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-portfolio-surface-2 px-2.5 py-1 font-mono text-[11px] text-portfolio-text"
                    >
                      {skill}
                    </span>
                  ))}
              </div>
            </div>

            {/* Contact Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-portfolio-line pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-portfolio-pink-strong px-4 py-2.5 text-xs font-bold text-white shadow-rose-sm transition hover:opacity-95"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{PROFILE.email}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-portfolio-line bg-portfolio-surface px-3 py-2.5 font-mono text-xs text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-portfolio-pink-strong" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-portfolio-line bg-portfolio-surface px-3.5 py-2.5 text-xs font-semibold text-portfolio-text transition hover:border-portfolio-pink-strong hover:text-portfolio-pink-strong"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub Profile</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
