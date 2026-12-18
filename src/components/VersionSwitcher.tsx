import { THEMES } from '../data/themes';
import { VersionId } from '../types/portfolio';

interface VersionSwitcherProps {
  version: VersionId;
  onChange: (v: VersionId) => void;
}

const VERSION_IDS: VersionId[] = ['1', '2', '3'];

export function VersionSwitcher({ version, onChange }: VersionSwitcherProps) {
  const isV2 = version === '2';
  const isV3 = version === '3';

  return (
    <div
      className={`inline-flex items-center gap-1 p-1 transition-all ${
        isV2
          ? 'bg-[#0b1c33]/75 border border-cyan-300/30 rounded-full backdrop-blur-xl shadow-[0_8px_28px_rgba(6,182,212,0.16)]'
          : isV3
            ? 'bg-[#fffdf8] border-2 border-slate-900 rounded-xl shadow-[3px_3px_0px_#0f172a]'
            : 'bg-white/90 border border-white/80 rounded-full shadow-lg backdrop-blur-md'
      }`}
      role="tablist"
      aria-label="Visual theme versions"
      data-tour-target="themes"
    >
      {VERSION_IDS.map((id) => {
        const active = version === id;
        const theme = THEMES[id];
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className={`min-h-10 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              isV2
                ? active
                  ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 rounded-full shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                  : 'text-cyan-100/80 hover:text-white rounded-full'
                : isV3
                  ? active
                    ? 'bg-[#d95d39] text-white rounded-lg border border-slate-900'
                    : 'text-slate-800 hover:bg-amber-100 rounded-lg'
                  : active
                    ? 'bg-sky-700 text-white rounded-full shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 rounded-full'
            }`}
          >
            <span className="sm:hidden">V{id}</span>
            <span className="hidden sm:inline">{theme.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
