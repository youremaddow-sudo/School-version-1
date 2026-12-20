import { Globe } from 'lucide-react';
import { LANGUAGES } from '../i18n';
import type { Language } from '../types';

interface LanguageSwitcherProps {
  language: Language;
  onChange: (lang: Language) => void;
  tone?: 'dark' | 'light';
}

export function LanguageSwitcher({ language, onChange, tone = 'light' }: LanguageSwitcherProps) {
  const isDark = tone === 'dark';

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-[14px] p-1 ${
        isDark
          ? 'fatuga-glass-pill text-[#FAF8F3]'
          : 'border border-[#D4A94A]/30 bg-white/90 text-[#142220] shadow-[0_6px_18px_-12px_rgba(6,78,59,0.2)]'
      }`}
      role="group"
      aria-label="Language switcher"
    >
      <span
        className={`flex items-center justify-center px-1.5 ${
          isDark ? 'text-[#E6C675]' : 'text-[#0F766E]'
        }`}
        aria-hidden="true"
      >
        <Globe size={14} strokeWidth={1.5} />
      </span>
      {LANGUAGES.map((opt) => {
        const active = opt.code === language;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => onChange(opt.code)}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-[10px] px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
              active
                ? isDark
                  ? 'bg-[#D4A94A] text-[#0E1F1C] shadow-sm'
                  : 'bg-[#064E3B] text-[#FAF8F3] shadow-sm'
                : isDark
                  ? 'text-[#FAF8F3]/80 hover:bg-white/10 hover:text-white'
                  : 'text-[#4A5C59] hover:bg-[#F2EEE4] hover:text-[#142220]'
            }`}
          >
            {opt.nativeName}
          </button>
        );
      })}
    </div>
  );
}
