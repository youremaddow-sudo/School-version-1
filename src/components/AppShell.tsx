import type { ReactNode } from 'react';
import {
  Award,
  BellRing,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  GraduationCap,
  Home,
  KeyRound,
  LogOut,
  Users,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { LanguageSwitcher } from './LanguageSwitcher';
import type { TranslationDict } from '../i18n';
import type { Language, Role, ScreenId } from '../types';
import { getInitials } from '../data/seedData';

interface AppShellProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onSignOut: () => void;
  role: Role;
  userName: string;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: TranslationDict;
  children: ReactNode;
}

const SCREEN_ORDER: { id: ScreenId; icon: typeof Home; tag?: 'admin' | 'readonly'; roles: Role[] }[] = [
  { id: 'home', icon: Home, roles: ['admin', 'teacher'] },
  { id: 'classes', icon: BookOpen, tag: 'admin', roles: ['admin'] },
  { id: 'students', icon: Users, tag: 'admin', roles: ['admin'] },
  { id: 'attendance', icon: CalendarCheck, roles: ['admin', 'teacher'] },
  { id: 'exams', icon: GraduationCap, roles: ['admin', 'teacher'] },
  { id: 'reminders', icon: BellRing, roles: ['admin', 'teacher', 'student'] },
  { id: 'teachers', icon: CalendarClock, roles: ['admin', 'teacher'] },
  { id: 'results', icon: Award, tag: 'readonly', roles: ['admin', 'student'] },
  { id: 'accounts', icon: KeyRound, tag: 'admin', roles: ['admin'] },
];

export function AppShell({
  activeScreen,
  onNavigate,
  onSignOut,
  role,
  userName,
  language,
  onLanguageChange,
  t,
  children,
}: AppShellProps) {
  const allowedScreens = SCREEN_ORDER.filter((item) => item.roles.includes(role));

  return (
    <div className="flex min-h-screen w-full bg-[#FAF8F3] text-[#142220]">
      {/* Consistent Blended Gradient Sidebar (flips automatically in RTL) */}
      <aside className="no-print fatuga-sidebar-gradient sticky top-0 flex h-screen w-[264px] shrink-0 flex-col justify-between border-e border-[#D4A94A]/25 px-4 py-6 text-[#FAF8F3]">
        <div className="flex flex-col gap-7">
          {/* Brand Crest */}
          <button
            type="button"
            onClick={() => onNavigate(role === 'student' ? 'results' : 'home')}
            className="flex cursor-pointer items-center gap-3 px-2 text-start transition-opacity hover:opacity-95"
          >
            <BrandMark size={42} variant="gold" />
            <div className="min-w-0">
              <div className="font-serif-display truncate text-[22px] font-semibold leading-tight tracking-wide text-[#FAF8F3]">
                {t.schoolName}
              </div>
              <div className="truncate text-[11px] font-medium tracking-wide text-[#E6C675]/85">
                {t.schoolTagline}
              </div>
            </div>
          </button>

          {/* Subtle gold hairline */}
          <div className="mx-2 h-px bg-gradient-to-r from-[#D4A94A]/50 via-[#D4A94A]/20 to-transparent" />

          {/* Role-scoped screen navigation */}
          <nav className="flex flex-col gap-1" aria-label={t.navLabel}>
            {allowedScreens.map((item) => {
              const Icon = item.icon;
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`group flex cursor-pointer items-center justify-between gap-2 rounded-[14px] px-3 py-2.5 text-start text-[13.5px] font-medium transition-all duration-200 active:scale-[0.98] ${
                    isActive
                      ? 'bg-white/15 text-[#FAF8F3] shadow-[inset_0_0_0_1px_rgba(230,198,117,0.45),0_8px_18px_-10px_rgba(0,0,0,0.4)]'
                      : 'text-[#FAF8F3]/78 hover:bg-white/10 hover:text-[#FAF8F3]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      size={17}
                      strokeWidth={1.5}
                      className={`shrink-0 transition-transform duration-200 ${
                        isActive
                          ? 'scale-110 text-[#E6C675]'
                          : 'text-[#FAF8F3]/60 group-hover:scale-110 group-hover:text-[#E6C675]/90'
                      }`}
                    />
                    <span className="truncate">{t.screens[item.id]}</span>
                  </span>
                  {item.tag && (
                    <span
                      className={`shrink-0 text-[10px] tracking-wide ${
                        isActive ? 'text-[#E6C675]' : 'text-[#FAF8F3]/45'
                      }`}
                    >
                      {item.tag === 'admin' ? t.adminOnly : t.readOnly}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Sign Out */}
        <div className="flex flex-col gap-3 pt-4">
          <div className="mx-1 h-px bg-[#D4A94A]/20" />
          <div className="flex items-center justify-between gap-2 rounded-[16px] bg-white/8 px-3 py-2.5 backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E6C675]/50 bg-[#064E3B] text-xs font-semibold text-[#E6C675]">
                {getInitials(userName)}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[#FAF8F3]">{userName}</div>
                <div className="truncate text-[11px] text-[#E6C675]/85">{t.roles[role]}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title={t.signOut}
              aria-label={t.signOut}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[#FAF8F3]/70 transition-colors hover:bg-white/12 hover:text-[#E6C675]"
            >
              <LogOut size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area on Calm Ivory Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Consistent Top Bar */}
        <header className="no-print sticky top-0 z-20 flex h-[72px] items-center justify-between gap-6 border-b border-[#D4A94A]/22 bg-[#FAF8F3]/92 px-8 backdrop-blur-md">
          <div className="flex min-w-0 items-baseline gap-3">
            <h1
              key={activeScreen}
              className="fatuga-title-enter font-serif-display truncate text-[28px] font-semibold leading-none text-[#064E3B]"
            >
              {t.screens[activeScreen]}
            </h1>
            <span className="hidden text-xs text-[#6E7F7C] lg:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden whitespace-nowrap text-xs font-medium text-[#4A5C59] lg:inline">
              {t.schoolName}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <LanguageSwitcher language={language} onChange={onLanguageChange} tone="light" />
          </div>
        </header>

        {/* Scrollable Workspace — keyed per screen for smooth luxury entrance transition */}
        <main className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col gap-6 px-8 py-7">
          <div key={activeScreen} className="fatuga-screen-enter flex flex-col gap-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
