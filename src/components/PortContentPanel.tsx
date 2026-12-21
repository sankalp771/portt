import { useState } from 'react';
import {
  Anchor,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Package,
  Send,
  Sparkles,
} from 'lucide-react';
import { PORTFOLIO_DATA, PORTS } from '../data/portfolio';
import { VersionId } from '../types/portfolio';

interface PortContentPanelProps {
  version: VersionId;
  activePortIndex: number;
  onSailToPort: (index: number) => void;
}

export function PortContentPanel({ version, activePortIndex, onSailToPort }: PortContentPanelProps) {
  const port = PORTS[activePortIndex] ?? PORTS[0];
  const portTitle = port.titles[version];
  const [selectedProjectIdx, setSelectedProjectIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const isV2 = version === '2';
  const isV3 = version === '3';

  const badgeStyle = isV2
    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/35 font-mono'
    : isV3
      ? 'bg-amber-100 text-slate-900 border border-slate-900 font-mono'
      : 'bg-sky-100 text-sky-900 border border-sky-300 font-mono';

  const pillStyle = isV2
    ? 'bg-cyan-400/10 text-cyan-100 border border-cyan-300/25 rounded-full backdrop-blur-md'
    : isV3
      ? 'bg-[#fffbeb] text-slate-900 border border-slate-900'
      : 'bg-sky-50 text-sky-900 border border-sky-200';

  const primaryBtn = isV2
    ? 'bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 font-semibold rounded-full shadow-[0_0_20px_rgba(34,211,238,0.35)]'
    : isV3
      ? 'bg-[#d95d39] hover:bg-[#c54d2b] text-white font-semibold rounded-lg border-2 border-slate-900 shadow-[2px_2px_0px_#0f172a]'
      : 'bg-sky-700 hover:bg-sky-800 text-white font-semibold rounded-xl shadow-sm';

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PORTFOLIO_DATA.email).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const activeProject = PORTFOLIO_DATA.projects[selectedProjectIdx] ?? PORTFOLIO_DATA.projects[0];

  return (
    <div className="space-y-3.5">
      {/* Port Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`px-2 py-0.5 text-[10px] rounded-full ${badgeStyle}`}>{port.code}</span>
            <span className={`text-[10px] font-mono ${isV2 ? 'text-slate-400' : isV3 ? 'text-slate-500' : 'text-slate-600'}`}>
              {port.locationLabel}
            </span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold leading-tight">{portTitle.name}</h2>
          <p className={`text-xs ${isV2 ? 'text-cyan-300/80' : isV3 ? 'text-slate-500' : 'text-slate-700'}`}>{portTitle.subtitle}</p>
        </div>
      </div>

      {/* Port 0: Origin / Hero */}
      {port.id === 'origin' && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${pillStyle}`}>
              <Sparkles className="w-3 h-3" /> {PORTFOLIO_DATA.availability}
            </span>
          </div>
          <div>
            <p className={`text-[11px] font-semibold uppercase tracking-wider ${isV2 ? 'text-cyan-400' : 'text-sky-700'}`}>
              {PORTFOLIO_DATA.role}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold mt-0.5">{PORTFOLIO_DATA.captainName}</h3>
            <p className={`text-xs sm:text-sm mt-1 leading-relaxed ${isV2 ? 'text-slate-300' : isV3 ? 'text-slate-600' : 'text-slate-700'}`}>
              {PORTFOLIO_DATA.bio}
            </p>
          </div>
          <div className={`flex items-center gap-2 text-xs ${isV2 ? 'text-slate-400' : isV3 ? 'text-slate-500' : 'text-slate-700'}`}>
            <MapPin className={`w-3.5 h-3.5 ${isV2 ? 'text-cyan-300' : isV3 ? '' : 'text-sky-700'}`} />
            <span>{PORTFOLIO_DATA.location}</span>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <a
              href="/about/"
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg ${pillStyle}`}
            >
              Full profile <ArrowRight className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={() => onSailToPort(1)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer transition-all ${primaryBtn}`}
            >
              <Anchor className="w-3.5 h-3.5" /> Set Sail to Cargo Yard <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSailToPort(2)}
              className={`px-3 py-2 text-xs rounded-lg cursor-pointer transition-all ${pillStyle}`}
            >
              View Work
            </button>
          </div>
        </div>
      )}

      {/* Port 1: Skills / Cargo Yard */}
      {port.id === 'skills' && (
        <div className="space-y-3">
          <p className={`text-xs leading-relaxed ${isV2 ? 'text-slate-300' : isV3 ? 'text-slate-600' : 'text-slate-700'}`}>
          A practical toolkit shaped by backend, applied AI, security, and application projects.
          </p>
          <div className="space-y-2.5">
            {PORTFOLIO_DATA.skills.map((group) => (
              <div
                key={group.label}
                className={`p-2.5 rounded-2xl border ${
                  isV2
                    ? 'bg-white/5 border-cyan-300/20 backdrop-blur-md'
                    : isV3
                      ? 'bg-amber-50/70 border-slate-900'
                      : 'bg-white/95 border-sky-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold flex items-center gap-1.5">
                    <Package className={`w-3.5 h-3.5 ${isV2 ? 'text-cyan-300' : isV3 ? 'opacity-75' : 'text-sky-700'}`} /> {group.label}
                  </span>
                  <span className={`text-[10px] font-mono ${isV2 ? 'text-cyan-400' : isV3 ? 'text-slate-500' : 'text-slate-600'}`}>
                    {group.cargoCode}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span key={item} className={`px-2 py-0.5 text-[11px] rounded-md ${pillStyle}`}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Port 2: Projects / Work Archipelago */}
      {port.id === 'projects' && (
        <div className="space-y-3">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {PORTFOLIO_DATA.projects.map((proj, idx) => {
              const active = idx === selectedProjectIdx;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedProjectIdx(idx)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-all ${
                    active
                      ? primaryBtn
                      : pillStyle
                  }`}
                >
                  0{idx + 1}. {proj.title.split(' ')[0]}
                </button>
              );
            })}
          </div>

          <div
            className={`p-3 rounded-2xl border space-y-2.5 ${
              isV2
                ? 'bg-white/5 border-cyan-300/25 backdrop-blur-md'
                : isV3
                  ? 'bg-[#fffbeb] border-2 border-slate-900'
                : 'bg-white/95 border-sky-200'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`text-[10px] font-mono uppercase ${isV2 ? 'text-cyan-400' : isV3 ? 'text-slate-500' : 'text-slate-600'}`}>
                  {activeProject.category} · {activeProject.year}
                </span>
                <h3 className="font-display text-base font-bold">{activeProject.title}</h3>
              </div>
              <span className={`px-2 py-0.5 text-[10px] rounded-full shrink-0 ${badgeStyle}`}>
                {activeProject.metrics}
              </span>
            </div>
            <p className={`text-xs leading-relaxed ${isV2 ? 'text-slate-300' : isV3 ? 'text-slate-600' : 'text-slate-700'}`}>
              {activeProject.summary}
            </p>
            <div className="flex flex-wrap gap-1">
              {activeProject.stack.map((tech) => (
                <span key={tech} className={`px-2 py-0.5 text-[10px] rounded-md font-mono ${pillStyle}`}>
                  {tech}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <a
                href={`/about/#project-${activeProject.id}`}
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg ${pillStyle}`}
              >
                Case study <ArrowRight className="w-3 h-3" />
              </a>
              {activeProject.liveUrl && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs ${primaryBtn}`}
                >
                  {activeProject.id === 'harkara' ? 'npm Package' : 'Live Demo'} <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {activeProject.repoUrl && (
                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg ${pillStyle}`}
                >
                  <Github className="w-3 h-3" /> Source
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Port 3: Experience / Captain's Log */}
      {port.id === 'experience' && (
        <div className="space-y-2.5">
          {PORTFOLIO_DATA.experience.map((exp, idx) => (
            <div
              key={idx}
              className={`p-2.5 rounded-2xl border ${
                isV2
                  ? 'bg-white/5 border-cyan-300/20 backdrop-blur-md'
                  : isV3
                    ? 'bg-[#fffbeb] border border-slate-900'
                : 'bg-white/95 border-sky-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-xs">{exp.role}</span>
                <span className={`text-[10px] font-mono shrink-0 ${isV2 ? 'text-cyan-400' : isV3 ? 'text-slate-500' : 'text-slate-600'}`}>
                  {exp.period}
                </span>
              </div>
              <p className={`text-[11px] mb-1.5 ${isV2 ? 'text-slate-400' : isV3 ? 'text-slate-500' : 'text-slate-700'}`}>
                {exp.company} · {exp.location}
              </p>
              <ul className={`space-y-1 text-[11px] ${isV2 ? 'text-slate-300' : isV3 ? 'text-slate-600' : 'text-slate-700'}`}>
                {exp.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="mt-1 w-1 h-1 rounded-full bg-current shrink-0 opacity-60" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Port 4: Contact / Signal Lighthouse */}
      {port.id === 'contact' && (
        <div className="space-y-3">
          <p className={`text-xs leading-relaxed ${isV2 ? 'text-slate-300' : isV3 ? 'text-slate-600' : 'text-slate-700'}`}>
            Ready to build something together? Send a note and your email app will open with it ready to send.
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className={`flex-1 inline-flex items-center justify-between px-3 py-2 text-xs rounded-lg cursor-pointer ${pillStyle}`}
            >
              <span className="inline-flex items-center gap-1.5 truncate font-mono">
                <Mail className="w-3.5 h-3.5 shrink-0" /> {PORTFOLIO_DATA.email}
              </span>
              {copied ? (
                <Check className={`${isV2 || isV3 ? 'text-emerald-500' : 'text-emerald-600'} w-3.5 h-3.5 shrink-0`} />
              ) : (
                <Copy className={`${isV2 || isV3 ? 'opacity-60' : 'text-sky-700'} w-3.5 h-3.5 shrink-0`} />
              )}
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const name = String(formData.get('name') ?? '').trim();
              const message = String(formData.get('message') ?? '').trim();
              const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
              const body = encodeURIComponent(`${message}\n\nFrom: ${name}`);
              window.location.href = `mailto:${PORTFOLIO_DATA.email}?subject=${subject}&body=${body}`;
            }}
            className="space-y-2"
          >
            <input
              type="text"
              name="name"
              required
              placeholder="Your name or company"
              className={`w-full px-3 py-1.5 text-xs rounded-lg outline-none border ${
                isV2
                  ? 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-400'
                  : isV3
                    ? 'bg-white border-slate-900 text-slate-900 placeholder:text-slate-400'
                    : 'bg-white/90 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-sky-500'
              }`}
            />
            <textarea
              rows={2}
              name="message"
              required
              placeholder="Tell me about your project or role..."
              className={`w-full px-3 py-1.5 text-xs rounded-lg outline-none border resize-none ${
                isV2
                  ? 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-400'
                  : isV3
                    ? 'bg-white border-slate-900 text-slate-900 placeholder:text-slate-400'
                    : 'bg-white/90 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-sky-500'
              }`}
            />
            <div className="flex items-center justify-between gap-2">
              <button type="submit" className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs cursor-pointer ${primaryBtn}`}>
                <Send className="w-3.5 h-3.5" /> Compose Email
              </button>
              <div className="flex items-center gap-1.5">
                {PORTFOLIO_DATA.github && (
                  <a
                    href={PORTFOLIO_DATA.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                    className={`p-2 rounded-lg ${pillStyle}`}
                  >
                    <Github className="w-3.5 h-3.5" />
                  </a>
                )}
                {PORTFOLIO_DATA.linkedin && (
                  <a
                    href={PORTFOLIO_DATA.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className={`p-2 rounded-lg ${pillStyle}`}
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

