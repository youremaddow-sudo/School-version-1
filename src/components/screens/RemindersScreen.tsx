import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  BellRing,
  CalendarDays,
  Clock,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  ASSETS,
  formatReminderTime,
  getReminderCountdown,
  getReminderDateTime,
} from '../../data/seedData';
import type { TranslationDict } from '../../i18n';
import type { ClassItem, ExamReminder, ExamReminderType, Role } from '../../types';

interface RemindersScreenProps {
  t: TranslationDict;
  role: Role;
  classes: ClassItem[];
  allowedClassIds: string[]; // For teacher: assigned class IDs; for student: [own classId]
  reminders: ExamReminder[];
  onAddReminder: (reminder: Omit<ExamReminder, 'id'>) => void;
  onUpdateReminder: (reminder: ExamReminder) => void;
  onDeleteReminder: (id: string) => void;
}

const EXAM_TYPES: ExamReminderType[] = ['Final', 'Midterm', 'Quiz', 'Practical', 'Other'];

export function RemindersScreen({
  t,
  role,
  classes,
  allowedClassIds,
  reminders,
  onAddReminder,
  onUpdateReminder,
  onDeleteReminder,
}: RemindersScreenProps) {
  const isAdmin = role === 'admin';
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'past'>('upcoming');
  const [typeFilter, setTypeFilter] = useState<'all' | ExamReminderType>('all');
  const [classFilter, setClassFilter] = useState<string>('all');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<ExamReminder | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Drawer form fields
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('All Subjects');
  const [examType, setExamType] = useState<ExamReminderType>('Final');
  const [classId, setClassId] = useState('all');
  const [date, setDate] = useState('2026-12-23');
  const [startTime, setStartTime] = useState('08:30');
  const [endTime, setEndTime] = useState('10:30');
  const [room, setRoom] = useState('');
  const [notes, setNotes] = useState('');
  const [published, setPublished] = useState(true);

  // Pure client-side clock tick every 30s so countdown stays live without polling Firestore
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  // Strict RBAC visibility: Admin sees all; Teacher/Student see ONLY published reminders targeting 'all' or their allowed classes
  const roleScopedReminders = useMemo(() => {
    const base = isAdmin
      ? reminders
      : reminders.filter(
          (r) => r.published && (r.classId === 'all' || allowedClassIds.includes(r.classId))
        );
    return base
      .slice()
      .sort((a, b) => getReminderDateTime(a).getTime() - getReminderDateTime(b).getTime());
  }, [reminders, isAdmin, allowedClassIds]);

  const upcomingCount = useMemo(
    () =>
      roleScopedReminders.filter((r) => getReminderCountdown(r, nowMs).status !== 'past').length,
    [roleScopedReminders, nowMs]
  );

  const nextExam = useMemo(
    () =>
      roleScopedReminders.find((r) => getReminderCountdown(r, nowMs).status !== 'past') ?? null,
    [roleScopedReminders, nowMs]
  );

  const nextCountdown = nextExam ? getReminderCountdown(nextExam, nowMs) : null;

  const filteredReminders = useMemo(() => {
    return roleScopedReminders.filter((r) => {
      const cd = getReminderCountdown(r, nowMs);
      if (statusFilter === 'upcoming' && cd.status === 'past') return false;
      if (statusFilter === 'past' && cd.status !== 'past') return false;
      if (typeFilter !== 'all' && r.examType !== typeFilter) return false;
      if (isAdmin && classFilter !== 'all' && r.classId !== classFilter) return false;
      return true;
    });
  }, [roleScopedReminders, nowMs, statusFilter, typeFilter, isAdmin, classFilter]);

  const openCreateDrawer = () => {
    setEditing(null);
    setTitle('');
    setSubject('All Subjects');
    setExamType('Final');
    setClassId('all');
    setDate('2026-12-23');
    setStartTime('08:30');
    setEndTime('10:30');
    setRoom('');
    setNotes('');
    setPublished(true);
    setDrawerOpen(true);
  };

  const openEditDrawer = (rem: ExamReminder) => {
    setEditing(rem);
    setTitle(rem.title);
    setSubject(rem.subject);
    setExamType(rem.examType);
    setClassId(rem.classId);
    setDate(rem.date);
    setStartTime(rem.startTime);
    setEndTime(rem.endTime ?? '');
    setRoom(rem.room ?? '');
    setNotes(rem.notes ?? '');
    setPublished(rem.published);
    setDrawerOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !title.trim() || !date || !startTime) return;
    const payload = {
      title: title.trim(),
      subject: subject.trim() || 'General',
      examType,
      classId: classId || 'all',
      date,
      startTime,
      endTime: endTime.trim() || undefined,
      room: room.trim() || undefined,
      notes: notes.trim() || undefined,
      published,
    };
    if (editing) {
      onUpdateReminder({ ...editing, ...payload });
    } else {
      onAddReminder(payload);
    }
    setDrawerOpen(false);
    setEditing(null);
  };

  const formatTargetClass = (cid: string): string => {
    if (cid === 'all') return t.reminders.allClasses;
    const cls = classMap.get(cid);
    return cls ? `${cls.grade} — ${t.classes.section} ${cls.section}` : cid;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-[13.5px] text-[#4A5C59]">{t.reminders.subtitle}</p>
          {!isAdmin && (
            <span className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#D4A94A]/35 bg-[#FEF4E2] px-3 py-1 text-[11px] font-semibold text-[#92400E]">
              <Lock size={12} strokeWidth={1.7} />
              <span>{t.reminders.readOnlyBadge}</span>
            </span>
          )}
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreateDrawer}
            className="fatuga-gold-btn flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-[14px] px-5 py-2.5 text-xs font-semibold transition-transform duration-150 active:scale-[0.98]"
          >
            <Plus size={15} strokeWidth={2} />
            <span>{t.reminders.addReminder.replace(/^\+\s*/, '')}</span>
          </button>
        )}
      </div>

      {/* Read-only notice for Teachers & Students */}
      {!isAdmin && (
        <div className="fatuga-rise rounded-[14px] border border-[#D4A94A]/30 bg-white/80 px-5 py-3 text-xs text-[#4A5C59]">
          {t.reminders.readOnlyNotice}
        </div>
      )}

      {/* Hero Countdown Card for Nearest Upcoming Exam */}
      <section className="fatuga-rise fatuga-hero-gradient relative overflow-hidden rounded-[20px] border border-[#D4A94A]/35 px-8 py-8 text-[#FAF8F3] shadow-[0_24px_50px_-24px_rgba(6,78,59,0.5)]">
        <img
          src={ASSETS.heroBanner}
          alt=""
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22 mix-blend-luminosity"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(110deg, rgba(6,78,59,0.94) 0%, rgba(15,118,110,0.72) 55%, rgba(30,58,95,0.88) 100%)',
          }}
        />

        {nextExam && nextCountdown ? (
          <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#E6C675]">
                <BellRing size={14} strokeWidth={1.7} className="fatuga-bell-ring" />
                <span>
                  {t.reminders.nextExamLabel} · {t.reminders.types[nextExam.examType]}
                </span>
              </div>
              <h2 className="font-serif-display mt-2.5 text-[36px] font-semibold leading-[1.1] text-[#FAF8F3]">
                {nextExam.title}
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#FAF8F3]/85">
                <span className="inline-flex items-center gap-1.5 font-mono-num">
                  <CalendarDays size={14} strokeWidth={1.6} className="text-[#E6C675]" />
                  {nextExam.date}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-num">
                  <Clock size={14} strokeWidth={1.6} className="text-[#E6C675]" />
                  {formatReminderTime(nextExam.startTime)}
                  {nextExam.endTime ? ` – ${formatReminderTime(nextExam.endTime)}` : ''}
                </span>
                <span>{formatTargetClass(nextExam.classId)}</span>
                {nextExam.room && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} strokeWidth={1.6} className="text-[#E6C675]" />
                    {nextExam.room}
                  </span>
                )}
              </div>
              {nextExam.notes && (
                <p className="mt-3 text-[13px] leading-relaxed text-[#FAF8F3]/78">{nextExam.notes}</p>
              )}
            </div>

            <div className="flex flex-col items-start gap-2 lg:items-end">
              <span className="text-[11px] font-medium tracking-wide text-[#E6C675]">
                {nextCountdown.status === 'today' ? t.reminders.startsToday : t.reminders.countdownTitle}
              </span>
              <div className="flex items-center gap-3">
                {[
                  { value: nextCountdown.days, label: t.reminders.days },
                  { value: nextCountdown.hours, label: t.reminders.hours },
                  { value: nextCountdown.minutes, label: t.reminders.minutes },
                ].map((unit, uIdx) => (
                  <div
                    key={unit.label}
                    className={`fatuga-glass-pill fatuga-card-pop flex min-w-[78px] flex-col items-center rounded-[16px] px-4 py-3 transition-transform duration-200 hover:-translate-y-1 hover:scale-105 ${
                      uIdx === 0 ? 'fatuga-delay-1' : uIdx === 1 ? 'fatuga-delay-2' : 'fatuga-delay-3'
                    }`}
                  >
                    <span className="font-mono-num text-[30px] font-semibold leading-none text-[#FAF8F3]">
                      {String(unit.value).padStart(2, '0')}
                    </span>
                    <span className="mt-1.5 text-[10.5px] font-medium text-[#E6C675]">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex items-center justify-between gap-4 py-4">
            <div>
              <div className="text-xs font-medium text-[#E6C675]">{t.reminders.nextExamLabel}</div>
              <h2 className="font-serif-display mt-1 text-[30px] font-semibold text-[#FAF8F3]">
                {t.reminders.noReminders}
              </h2>
            </div>
            <BellRing size={32} strokeWidth={1.3} className="text-[#E6C675]/65" />
          </div>
        )}
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 rounded-[14px] border border-[#D4A94A]/25 bg-white p-1">
            {([
              { id: 'upcoming', label: `${t.reminders.filterUpcoming} (${upcomingCount})` },
              { id: 'all', label: `${t.reminders.filterAll} (${roleScopedReminders.length})` },
              { id: 'past', label: t.reminders.filterPast },
            ] as const).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-[10px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'bg-[#064E3B] text-[#FAF8F3]' : 'text-[#4A5C59] hover:bg-[#F2EEE4]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | ExamReminderType)}
            className="h-10 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-xs font-medium text-[#142220] focus:border-[#0F766E] focus:outline-none"
          >
            <option value="all">{t.reminders.allTypes}</option>
            {EXAM_TYPES.map((tp) => (
              <option key={tp} value={tp}>
                {t.reminders.types[tp]}
              </option>
            ))}
          </select>
        </div>

        {isAdmin && (
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="h-10 min-w-[190px] rounded-[12px] border border-[#D4A94A]/35 bg-white px-3 text-xs font-semibold text-[#064E3B] focus:border-[#0F766E] focus:outline-none"
          >
            <option value="all">{t.reminders.allClasses}</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.grade} — {t.classes.section} {cls.section}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Reminders List */}
      {filteredReminders.length === 0 ? (
        <div className="fatuga-card flex flex-col items-center justify-center gap-3 rounded-[18px] py-20 text-center">
          <BellRing size={28} strokeWidth={1.3} className="text-[#D4A94A]" />
          <p className="text-sm text-[#6E7F7C]">{t.reminders.noReminders}</p>
        </div>
      ) : (
        <section
          key={`${statusFilter}-${typeFilter}-${classFilter}`}
          className="grid grid-cols-1 gap-5 md:grid-cols-2"
        >
          {filteredReminders.map((rem, idx) => {
            const cd = getReminderCountdown(rem, nowMs);
            const isPast = cd.status === 'past';
            const isToday = cd.status === 'today';
            const badgeStyle =
              rem.examType === 'Final'
                ? 'bg-[#064E3B] text-[#E6C675]'
                : rem.examType === 'Midterm'
                  ? 'bg-[#1E3A5F] text-[#FAF8F3]'
                  : rem.examType === 'Practical'
                    ? 'bg-[#0F766E] text-[#FAF8F3]'
                    : 'bg-[#F2EEE4] text-[#064E3B]';
            const staggerDelay = Math.min(idx * 65, 450);

            return (
              <article
                key={rem.id}
                style={{ animationDelay: `${staggerDelay}ms` }}
                className={`fatuga-card fatuga-card-hover fatuga-card-pop flex flex-col justify-between gap-4 rounded-[18px] p-6 ${
                  isPast ? 'opacity-70' : ''
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-[8px] px-2.5 py-1 text-[10.5px] font-semibold ${badgeStyle}`}
                      >
                        {t.reminders.types[rem.examType]}
                      </span>
                      <span className="text-xs font-medium text-[#6E7F7C]">
                        {formatTargetClass(rem.classId)}
                      </span>
                      {isAdmin && !rem.published && (
                        <span className="inline-flex items-center gap-1 rounded-[8px] bg-[#FEF4E2] px-2 py-0.5 text-[10.5px] font-semibold text-[#92400E]">
                          <EyeOff size={11} strokeWidth={1.7} />
                          {t.reminders.hiddenStatus}
                        </span>
                      )}
                    </div>

                    <div
                      className={`font-mono-num shrink-0 rounded-[10px] px-2.5 py-1 text-[11px] font-semibold ${
                        isPast
                          ? 'bg-[#F2EEE4] text-[#6E7F7C]'
                          : isToday
                            ? 'bg-[#FEF4E2] text-[#92400E]'
                            : 'bg-[#E6F4EE] text-[#065F46]'
                      }`}
                    >
                      {isPast
                        ? t.reminders.completed
                        : isToday
                          ? `${t.reminders.startsToday} · ${cd.hours}h ${cd.minutes}m`
                          : `${cd.days}${t.reminders.days[0]} ${cd.hours}h`}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-serif-display text-[25px] font-semibold leading-snug text-[#064E3B]">
                      {rem.title}
                    </h3>
                    <div className="mt-1 text-xs font-medium text-[#0F766E]">{rem.subject}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-[12px] bg-[#FAF8F3] p-3.5 text-xs text-[#4A5C59]">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={14} strokeWidth={1.5} className="shrink-0 text-[#0F766E]" />
                      <span className="font-mono-num font-semibold text-[#142220]">{rem.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={14} strokeWidth={1.5} className="shrink-0 text-[#0F766E]" />
                      <span className="font-mono-num font-semibold text-[#142220]">
                        {formatReminderTime(rem.startTime)}
                        {rem.endTime ? ` – ${formatReminderTime(rem.endTime)}` : ''}
                      </span>
                    </div>
                    {rem.room && (
                      <div className="col-span-2 flex items-center gap-2 border-t border-[#142220]/6 pt-2">
                        <MapPin size={14} strokeWidth={1.5} className="shrink-0 text-[#D4A94A]" />
                        <span>{rem.room}</span>
                      </div>
                    )}
                  </div>

                  {rem.notes && (
                    <p className="text-[12.5px] leading-relaxed text-[#4A5C59]">{rem.notes}</p>
                  )}
                </div>

                {/* Admin-only management controls */}
                {isAdmin && (
                  <div className="flex items-center justify-between gap-2 border-t border-[#142220]/6 pt-3.5">
                    <button
                      type="button"
                      onClick={() => onUpdateReminder({ ...rem, published: !rem.published })}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#142220]/10 bg-white px-3 py-1.5 text-xs font-medium text-[#4A5C59] transition-colors hover:bg-[#F2EEE4]"
                    >
                      {rem.published ? (
                        <>
                          <Eye size={13} strokeWidth={1.6} className="text-[#065F46]" />
                          <span>{t.reminders.publishedStatus}</span>
                        </>
                      ) : (
                        <>
                          <EyeOff size={13} strokeWidth={1.6} className="text-[#92400E]" />
                          <span>{t.reminders.hiddenStatus}</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditDrawer(rem)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[10px] border border-[#D4A94A]/35 bg-[#FAF8F3] px-3 py-1.5 text-xs font-semibold text-[#064E3B] hover:bg-[#F2EEE4]"
                      >
                        <Pencil size={12} strokeWidth={1.7} />
                        <span>{t.reminders.editReminder.split(' ')[0]}</span>
                      </button>

                      {confirmDeleteId === rem.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteReminder(rem.id);
                            setConfirmDeleteId(null);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[10px] bg-[#991B1B] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          {t.reminders.confirmDelete}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(rem.id)}
                          aria-label={t.reminders.deleteReminder}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-[#DC2626]/20 text-[#991B1B] hover:bg-[#FDECEC]"
                        >
                          <Trash2 size={14} strokeWidth={1.6} />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Admin Add / Edit Reminder Drawer */}
      {isAdmin && drawerOpen && (
        <div className="fatuga-fade-in fixed inset-0 z-40 flex justify-end bg-[#071C19]/45 backdrop-blur-[3px]">
          <button
            type="button"
            aria-label={t.classes.cancel}
            onClick={() => setDrawerOpen(false)}
            className="flex-1 cursor-default"
          />
          <aside className="fatuga-drawer-in flex h-full w-full max-w-[460px] flex-col justify-between overflow-y-auto border-s border-[#D4A94A]/35 bg-[#FAF8F3] p-7 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
                <h2 className="font-serif-display text-[28px] font-semibold text-[#064E3B]">
                  {editing ? t.reminders.editReminder : t.reminders.addReminder.replace(/^\+\s*/, '')}
                </h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={t.classes.cancel}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              <form id="reminder-form" onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.reminders.titleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.reminders.titlePlaceholder}
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.reminders.subjectLabel}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={t.reminders.subjectPlaceholder}
                      className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.reminders.typeLabel}
                    </label>
                    <select
                      value={examType}
                      onChange={(e) => setExamType(e.target.value as ExamReminderType)}
                      className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                    >
                      {EXAM_TYPES.map((tp) => (
                        <option key={tp} value={tp}>
                          {t.reminders.types[tp]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.reminders.targetClassLabel}
                  </label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  >
                    <option value="all">{t.reminders.allClasses}</option>
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.grade} — {t.classes.section} {cls.section}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-3 flex flex-col gap-1.5 sm:col-span-1">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.reminders.dateLabel}
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="font-mono-num h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-xs text-[#142220] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.reminders.startTimeLabel}
                    </label>
                    <input
                      type="time"
                      required
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="font-mono-num h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-xs text-[#142220] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.reminders.endTimeLabel}
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="font-mono-num h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-xs text-[#142220] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.reminders.roomLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder={t.reminders.roomPlaceholder}
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.reminders.notesLabel}
                  </label>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.reminders.notesPlaceholder}
                    className="rounded-[12px] border border-[#142220]/14 bg-white p-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-[12px] border border-[#D4A94A]/30 bg-white px-4 py-3 text-xs font-semibold text-[#064E3B]">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="h-4 w-4 accent-[#064E3B]"
                  />
                  <span>{t.reminders.visibleLabel}</span>
                </label>
              </form>
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-[#D4A94A]/25 pt-5">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="h-11 flex-1 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white text-xs font-semibold text-[#4A5C59] hover:bg-[#F2EEE4]"
              >
                {t.classes.cancel}
              </button>
              <button
                type="submit"
                form="reminder-form"
                className="fatuga-gold-btn h-11 flex-1 cursor-pointer rounded-[12px] text-xs font-semibold"
              >
                {t.reminders.saveReminder}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
