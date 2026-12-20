import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCheck,
  Coffee,
  Lock,
  MapPin,
  Plus,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import {
  TIMETABLE_DAYS,
  TIMETABLE_ROWS,
  WEEKDAYS,
  WEEKS,
  computeTeacherAttendanceStats,
  getInitials,
} from '../../data/seedData';
import type { TranslationDict } from '../../i18n';
import type {
  AttendanceStatus,
  ClassItem,
  ScheduleDayKey,
  Teacher,
  TeacherAttendanceRecord,
  TeacherScheduleSlot,
  WeekdayKey,
} from '../../types';

interface TeachersScreenProps {
  t: TranslationDict;
  role: 'admin' | 'teacher';
  activeTeacherId?: string;
  teachers: Teacher[];
  classes: ClassItem[];
  schedules: TeacherScheduleSlot[];
  teacherAttendance: TeacherAttendanceRecord;
  onAddTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  onSaveSlot: (slot: TeacherScheduleSlot) => void;
  onDeleteSlot: (slotId: string) => void;
  onToggleTeacherAttendance: (
    weekId: string,
    teacherId: string,
    day: WeekdayKey,
    next: AttendanceStatus
  ) => void;
  onMarkAllTeachersPresent: (weekId: string, teacherIds: string[]) => void;
  onOpenClassAttendance: (classId: string) => void;
  onOpenClassExams: (classId: string) => void;
}

const STATUS_CYCLE: AttendanceStatus[] = ['P', 'A', 'L', 'E'];

function nextStatus(curr: AttendanceStatus): AttendanceStatus {
  const idx = STATUS_CYCLE.indexOf(curr);
  return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
}

export function TeachersScreen({
  t,
  role,
  activeTeacherId,
  teachers,
  classes,
  schedules,
  teacherAttendance,
  onAddTeacher,
  onSaveSlot,
  onDeleteSlot,
  onToggleTeacherAttendance,
  onMarkAllTeachersPresent,
  onOpenClassAttendance,
  onOpenClassExams,
}: TeachersScreenProps) {
  const isAdmin = role === 'admin';
  // Strictly lock tab to 'timetable' if not Admin — Teacher NEVER sees Teacher Attendance!
  const [activeTab, setActiveTab] = useState<'timetable' | 'attendance'>('timetable');
  const currentTab = isAdmin ? activeTab : 'timetable';

  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(
    role === 'teacher' && activeTeacherId ? activeTeacherId : teachers[0]?.id ?? ''
  );
  const [showSaturday, setShowSaturday] = useState(true);
  const [selectedWeekId, setSelectedWeekId] = useState('w3');
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const timerRef = useRef<number | null>(null);

  // Sync teacher selection cleanly when role or teacher list changes
  useEffect(() => {
    if (role === 'teacher' && activeTeacherId) {
      setSelectedTeacherId(activeTeacherId);
    } else if (!teachers.some((tr) => tr.id === selectedTeacherId) && teachers[0]) {
      setSelectedTeacherId(teachers[0].id);
    }
  }, [role, activeTeacherId, teachers, selectedTeacherId]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const flashSaved = () => {
    setSaveState('saving');
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setSaveState('saved'), 550);
  };

  // Slot editor modal state (Admin only)
  const [editingCell, setEditingCell] = useState<{ day: ScheduleDayKey; period: number } | null>(
    null
  );
  const [slotClassId, setSlotClassId] = useState(classes[0]?.id ?? '');
  const [slotSubject, setSlotSubject] = useState('');
  const [slotRoom, setSlotRoom] = useState('');
  const [slotNotes, setSlotNotes] = useState('');

  // Add teacher drawer state (Admin only)
  const [addTeacherOpen, setAddTeacherOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newPhone, setNewPhone] = useState('+252 61 ');
  const [newHomeClassId, setNewHomeClassId] = useState(classes[0]?.id ?? '');

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);
  const teacherMap = useMemo(() => new Map(teachers.map((tr) => [tr.id, tr])), [teachers]);

  const effectiveTeacher =
    teacherMap.get(selectedTeacherId) ?? teachers[0] ?? null;

  const visibleDays = useMemo(
    () => (showSaturday ? TIMETABLE_DAYS : TIMETABLE_DAYS.slice(0, 5)),
    [showSaturday]
  );

  // Lookup map for currently viewed teacher's slots
  const slotMap = useMemo(() => {
    const map = new Map<string, TeacherScheduleSlot>();
    if (!effectiveTeacher) return map;
    schedules.forEach((s) => {
      if (s.teacherId === effectiveTeacher.id) {
        map.set(`${s.day}__${s.period}`, s);
      }
    });
    return map;
  }, [schedules, effectiveTeacher]);

  const weeklyPeriodCount = useMemo(() => {
    if (!effectiveTeacher) return 0;
    return schedules.filter((s) => s.teacherId === effectiveTeacher.id).length;
  }, [schedules, effectiveTeacher]);

  // Conflict check for modal (another teacher already booked with the SAME class at same day+period)
  const conflictingSlot = useMemo(() => {
    if (!editingCell || !slotClassId || !effectiveTeacher) return null;
    return (
      schedules.find(
        (s) =>
          s.day === editingCell.day &&
          s.period === editingCell.period &&
          s.classId === slotClassId &&
          s.teacherId !== effectiveTeacher.id
      ) ?? null
    );
  }, [editingCell, slotClassId, effectiveTeacher, schedules]);

  const openSlotEditor = (day: ScheduleDayKey, period: number) => {
    if (!isAdmin || !effectiveTeacher) return;
    const existing = slotMap.get(`${day}__${period}`);
    setEditingCell({ day, period });
    setSlotClassId(existing?.classId ?? effectiveTeacher.homeClassId ?? classes[0]?.id ?? '');
    setSlotSubject(existing?.subject ?? effectiveTeacher.subject);
    setSlotRoom(existing?.room ?? '');
    setSlotNotes(existing?.notes ?? '');
  };

  const handleSaveSlot = (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !editingCell || !effectiveTeacher || !slotClassId) return;
    const id = `${effectiveTeacher.id}__${editingCell.day}__${editingCell.period}`;
    onSaveSlot({
      id,
      teacherId: effectiveTeacher.id,
      day: editingCell.day,
      period: editingCell.period,
      classId: slotClassId,
      subject: slotSubject.trim() || effectiveTeacher.subject,
      room: slotRoom.trim() || undefined,
      notes: slotNotes.trim() || undefined,
    });
    setEditingCell(null);
  };

  const handleClearSlot = () => {
    if (!isAdmin || !editingCell || !effectiveTeacher) return;
    const existing = slotMap.get(`${editingCell.day}__${editingCell.period}`);
    if (existing) onDeleteSlot(existing.id);
    setEditingCell(null);
  };

  const handleCreateTeacher = (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newName.trim() || !newSubject.trim()) return;
    onAddTeacher({
      name: newName.trim(),
      subject: newSubject.trim(),
      phone: newPhone.trim() || '+252 61 000 0000',
      homeClassId: newHomeClassId || classes[0]?.id || '',
    });
    setNewName('');
    setNewSubject('');
    setNewPhone('+252 61 ');
    setAddTeacherOpen(false);
  };

  // Admin-only teacher attendance KPI calculations
  const { teacherTodayPct, absentTeachersToday } = useMemo(() => {
    let present = 0;
    let absent = 0;
    teachers.forEach((tr) => {
      const cell = teacherAttendance[`${selectedWeekId}__${tr.id}`]?.Fri ?? 'P';
      if (cell === 'P' || cell === 'L' || cell === 'E') present += 1;
      if (cell === 'A') absent += 1;
    });
    return {
      teacherTodayPct: teachers.length > 0 ? Math.round((present / teachers.length) * 100) : 100,
      absentTeachersToday: absent,
    };
  }, [teachers, teacherAttendance, selectedWeekId]);

  const statusConfig: Record<
    AttendanceStatus,
    { label: string; bg: string; text: string; border: string }
  > = {
    P: {
      label: t.attendance.present,
      bg: 'bg-[#E6F4EE]',
      text: 'text-[#065F46]',
      border: 'border-[#059669]/30',
    },
    A: {
      label: t.attendance.absent,
      bg: 'bg-[#FDECEC]',
      text: 'text-[#991B1B]',
      border: 'border-[#DC2626]/30',
    },
    L: {
      label: t.attendance.late,
      bg: 'bg-[#FEF4E2]',
      text: 'text-[#92400E]',
      border: 'border-[#D97706]/35',
    },
    E: {
      label: t.attendance.excused,
      bg: 'bg-[#EBF2FA]',
      text: 'text-[#1E3A5F]',
      border: 'border-[#1E3A5F]/25',
    },
  };

  const getPeriodLabel = (labelKey: string): string => {
    if (labelKey === 'breakMorning') return t.teachers.breakMorning;
    if (labelKey === 'breakLunch') return t.teachers.breakLunch;
    return t.teachers.periods[labelKey as keyof typeof t.teachers.periods] ?? labelKey;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-[13.5px] text-[#4A5C59]">
            {isAdmin ? t.teachers.subtitleAdmin : t.teachers.subtitleTeacher}
          </p>
          {!isAdmin && (
            <span className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#D4A94A]/35 bg-[#FEF4E2] px-3 py-1 text-[11px] font-semibold text-[#92400E]">
              <Lock size={12} strokeWidth={1.7} />
              <span>{t.reminders.readOnlyBadge}</span>
            </span>
          )}
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-3">
            {/* Admin-only Tab Switch */}
            <div
              className="inline-flex items-center gap-1 rounded-[14px] border border-[#D4A94A]/30 bg-white p-1"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={currentTab === 'timetable'}
                onClick={() => setActiveTab('timetable')}
                className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors ${
                  currentTab === 'timetable'
                    ? 'bg-[#064E3B] text-[#FAF8F3]'
                    : 'text-[#4A5C59] hover:bg-[#F2EEE4]'
                }`}
              >
                <CalendarClock size={14} strokeWidth={1.6} />
                <span>{t.teachers.timetableTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={currentTab === 'attendance'}
                onClick={() => setActiveTab('attendance')}
                className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors ${
                  currentTab === 'attendance'
                    ? 'bg-[#064E3B] text-[#FAF8F3]'
                    : 'text-[#4A5C59] hover:bg-[#F2EEE4]'
                }`}
              >
                <Lock size={13} strokeWidth={1.7} className={currentTab === 'attendance' ? 'text-[#E6C675]' : ''} />
                <span>{t.teachers.attendanceTab}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setNewHomeClassId(classes[0]?.id ?? '');
                setAddTeacherOpen(true);
              }}
              className="fatuga-gold-btn flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-[14px] px-4 py-2.5 text-xs font-semibold transition-transform duration-150 active:scale-[0.98]"
            >
              <Plus size={15} strokeWidth={2} />
              <span>{t.teachers.addTeacher.replace(/^\+\s*/, '')}</span>
            </button>
          </div>
        )}
      </div>

      {currentTab === 'timetable' ? (
        <>
          {/* Selected Teacher Header Card & Controls */}
          <section className="fatuga-card fatuga-rise flex flex-wrap items-center justify-between gap-4 rounded-[18px] px-6 py-5">
            <div className="flex flex-wrap items-center gap-4">
              {effectiveTeacher && (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D4A94A]/50 bg-[#064E3B] font-serif-display text-lg font-semibold text-[#E6C675]">
                  {getInitials(effectiveTeacher.name)}
                </div>
              )}

              <div className="flex flex-col gap-1">
                {isAdmin ? (
                  <select
                    value={effectiveTeacher?.id ?? ''}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    aria-label={t.teachers.selectTeacher}
                    className="h-10 min-w-[260px] rounded-[12px] border border-[#D4A94A]/40 bg-[#FAF8F3] px-3 text-sm font-semibold text-[#064E3B] focus:border-[#0F766E] focus:outline-none"
                  >
                    {teachers.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.name} — {tr.subject}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                    {effectiveTeacher?.name}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E7F7C]">
                  <span>{effectiveTeacher?.subject}</span>
                  <span>·</span>
                  <span className="font-mono-num font-semibold text-[#0F766E]">
                    {weeklyPeriodCount} {t.teachers.weeklyPeriods}
                  </span>
                  {effectiveTeacher?.homeClassId && classMap.get(effectiveTeacher.homeClassId) && (
                    <>
                      <span>·</span>
                      <span>
                        {t.teachers.assignedClasses}:{' '}
                        <strong className="text-[#142220]">
                          {classMap.get(effectiveTeacher.homeClassId)?.grade}{' '}
                          {classMap.get(effectiveTeacher.homeClassId)?.section}
                        </strong>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {!isAdmin && (
                <span className="text-xs text-[#6E7F7C]">{t.teachers.readOnlyHint}</span>
              )}
              <label className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#142220]/10 bg-[#FAF8F3] px-3 py-2 text-xs font-medium text-[#4A5C59]">
                <input
                  type="checkbox"
                  checked={showSaturday}
                  onChange={(e) => setShowSaturday(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#064E3B]"
                />
                <span>{t.teachers.includeSaturday}</span>
              </label>
            </div>
          </section>

          {/* Weekly Timetable Grid (Periods 1–6 + Break Rows) */}
          <div className="fatuga-card fatuga-rise overflow-hidden rounded-[18px]">
            <div className="spreadsheet-scroll overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-[#D4A94A]/28 bg-[#064E3B] text-[#FAF8F3]">
                    <th className="sticky start-0 z-10 w-[170px] border-e border-[#D4A94A]/25 bg-[#064E3B] px-5 py-4 text-start text-xs font-semibold">
                      {t.teachers.periodCol}
                    </th>
                    {visibleDays.map((day) => (
                      <th key={day} className="px-3 py-4 text-center text-xs font-semibold tracking-wide">
                        {t.teachers.days[day]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#142220]/8 bg-white">
                  {TIMETABLE_ROWS.map((row) => {
                    if (row.kind === 'break') {
                      return (
                        <tr key={row.id} className="bg-gradient-to-r from-[#FAF4E4] via-[#FBF7EC] to-[#FAF4E4]">
                          <td className="sticky start-0 z-10 border-e border-[#D4A94A]/25 bg-[#FAF4E4] px-5 py-2.5">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#92400E]">
                              <Coffee size={14} strokeWidth={1.6} />
                              <span>{t.teachers.breakTag}</span>
                            </div>
                            <div className="font-mono-num mt-0.5 text-[10.5px] text-[#92400E]/75">
                              {row.timeRange}
                            </div>
                          </td>
                          <td
                            colSpan={visibleDays.length}
                            className="px-4 py-2.5 text-center text-xs font-medium tracking-wide text-[#92400E]"
                          >
                            {getPeriodLabel(row.labelKey)} ·{' '}
                            <span className="font-mono-num">{row.timeRange}</span>
                          </td>
                        </tr>
                      );
                    }

                    const periodNum = row.period!;
                    return (
                      <tr key={row.id} className="transition-colors hover:bg-[#FAF8F3]/60">
                        <td className="sticky start-0 z-10 border-e border-[#D4A94A]/20 bg-[#F7F4EC] px-5 py-3.5 align-middle">
                          <div className="font-serif-display text-[17px] font-semibold leading-tight text-[#064E3B]">
                            {getPeriodLabel(row.labelKey)}
                          </div>
                          <div className="font-mono-num mt-0.5 text-[11px] text-[#6E7F7C]">
                            {row.timeRange}
                          </div>
                        </td>

                        {visibleDays.map((day) => {
                          const slot = slotMap.get(`${day}__${periodNum}`);
                          const cls = slot ? classMap.get(slot.classId) : null;

                          if (!slot) {
                            return (
                              <td key={day} className="p-2 align-top">
                                {isAdmin ? (
                                  <button
                                    type="button"
                                    onClick={() => openSlotEditor(day, periodNum)}
                                    className="flex min-h-[78px] w-full cursor-pointer flex-col items-center justify-center rounded-[12px] border border-dashed border-[#142220]/12 bg-[#FAF8F3]/60 px-2 py-3 text-[11px] text-[#6E7F7C] transition-colors hover:border-[#D4A94A]/65 hover:bg-[#FAF4E4]/60 hover:text-[#064E3B]"
                                  >
                                    <Plus size={14} strokeWidth={1.6} className="mb-0.5 opacity-60" />
                                    <span>{t.teachers.freeSlot}</span>
                                  </button>
                                ) : (
                                  <div className="flex min-h-[78px] w-full items-center justify-center rounded-[12px] bg-[#FAF8F3]/50 text-[11px] text-[#9AA8A5]">
                                    —
                                  </div>
                                )}
                              </td>
                            );
                          }

                          return (
                            <td key={day} className="p-2 align-top">
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={() =>
                                  isAdmin
                                    ? openSlotEditor(day, periodNum)
                                    : onOpenClassAttendance(slot.classId)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    if (isAdmin) openSlotEditor(day, periodNum);
                                    else onOpenClassAttendance(slot.classId);
                                  }
                                }}
                                className="group flex min-h-[78px] w-full cursor-pointer flex-col justify-between gap-1.5 rounded-[12px] border border-[#064E3B]/15 bg-gradient-to-br from-[#E6F4EE]/80 via-white to-[#F7F4EC] p-3 text-start transition-all duration-150 hover:border-[#D4A94A]/65 hover:shadow-[0_8px_18px_-12px_rgba(6,78,59,0.45)]"
                              >
                                <div className="flex items-start justify-between gap-1">
                                  <div className="text-[12.5px] font-bold leading-tight text-[#064E3B]">
                                    {cls ? `${cls.grade} · ${cls.section}` : slot.classId}
                                  </div>
                                  {!isAdmin && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenClassExams(slot.classId);
                                      }}
                                      title={t.screens.exams}
                                      className="rounded-[6px] bg-white/80 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#0F766E] hover:bg-[#064E3B] hover:text-white"
                                    >
                                      {t.exams.draft === 'Draft' ? 'Marks' : 'درجات'}
                                    </button>
                                  )}
                                </div>
                                <div className="text-[11px] font-medium text-[#0F766E]">
                                  {slot.subject}
                                </div>
                                {slot.room && (
                                  <div className="inline-flex items-center gap-1 text-[10.5px] text-[#6E7F7C]">
                                    <MapPin size={10} strokeWidth={1.6} className="text-[#D4A94A]" />
                                    <span className="truncate">{slot.room}</span>
                                  </div>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* STRICTLY ADMIN-ONLY TEACHER ATTENDANCE TAB */
        isAdmin && (
          <div className="flex flex-col gap-5">
            <div className="rounded-[14px] border border-[#064E3B]/20 bg-[#E6F4EE]/60 px-5 py-3 text-xs font-medium text-[#064E3B]">
              <span className="inline-flex items-center gap-2">
                <Lock size={13} strokeWidth={1.8} />
                <span>{t.teachers.adminOnlyPrivate}</span>
              </span>
            </div>

            {/* KPI Row */}
            <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="fatuga-card flex items-center justify-between rounded-[18px] p-5">
                <div>
                  <div className="text-xs font-medium text-[#4A5C59]">
                    {t.teachers.teacherAttendanceToday}
                  </div>
                  <div className="font-mono-num mt-2 text-[34px] font-semibold leading-none text-[#064E3B]">
                    {teacherTodayPct}%
                  </div>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#E6F4EE] text-[#064E3B]">
                  <UserCheck size={22} strokeWidth={1.7} />
                </div>
              </div>

              <div className="fatuga-card flex items-center justify-between rounded-[18px] p-5">
                <div>
                  <div className="text-xs font-medium text-[#4A5C59]">
                    {t.teachers.absentTeachers}
                  </div>
                  <div className="font-mono-num mt-2 text-[34px] font-semibold leading-none text-[#991B1B]">
                    {absentTeachersToday}
                  </div>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#FDECEC] text-[#991B1B]">
                  <UserX size={22} strokeWidth={1.6} />
                </div>
              </div>

              <div className="fatuga-card flex flex-col justify-center gap-1.5 rounded-[18px] p-5">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#064E3B]">
                  <Check size={16} strokeWidth={2} className="text-[#0F766E]" />
                  <span>
                    {saveState === 'saving' ? t.attendance.saving : t.attendance.allChangesSaved}
                  </span>
                </div>
                <p className="text-xs text-[#6E7F7C]">{t.attendance.clickTip}</p>
              </div>
            </section>

            {/* Controls */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-[#6E7F7C]">
                  {t.attendance.weekSelector}
                </label>
                <select
                  value={selectedWeekId}
                  onChange={(e) => setSelectedWeekId(e.target.value)}
                  className="h-10 min-w-[220px] rounded-[12px] border border-[#D4A94A]/35 bg-white px-3 text-xs font-semibold text-[#064E3B] focus:border-[#0F766E] focus:outline-none"
                >
                  {WEEKS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.label} ({w.range})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  onMarkAllTeachersPresent(
                    selectedWeekId,
                    teachers.map((tr) => tr.id)
                  );
                  flashSaved();
                }}
                className="fatuga-gold-btn flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[12px] px-4 text-xs font-semibold"
              >
                <CheckCheck size={16} strokeWidth={1.7} />
                <span>{t.attendance.markAllPresent}</span>
              </button>
            </div>

            {/* Teacher Attendance Spreadsheet */}
            <div className="fatuga-card overflow-hidden rounded-[18px]">
              <div className="spreadsheet-scroll overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-start text-[13px]">
                  <thead>
                    <tr className="border-b border-[#D4A94A]/22 bg-[#F7F4EC] text-xs font-semibold text-[#4A5C59]">
                      <th className="sticky start-0 z-10 w-[280px] border-e border-[#D4A94A]/20 bg-[#F7F4EC] px-6 py-4 text-start">
                        {t.teachers.teacherNameCol}
                      </th>
                      {WEEKDAYS.map((day) => (
                        <th key={day} className="px-3 py-4 text-center">
                          {t.attendance.days[day]}
                        </th>
                      ))}
                      <th className="border-s border-[#142220]/8 px-5 py-4 text-end">
                        {t.attendance.rateCol}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#142220]/6 bg-white">
                    {teachers.map((tr) => {
                      const weekRow = teacherAttendance[`${selectedWeekId}__${tr.id}`] ?? {
                        Mon: 'P',
                        Tue: 'P',
                        Wed: 'P',
                        Thu: 'P',
                        Fri: 'P',
                      };
                      const stats = computeTeacherAttendanceStats(
                        teacherAttendance,
                        tr.id,
                        selectedWeekId
                      );
                      const periods = schedules.filter((s) => s.teacherId === tr.id).length;

                      return (
                        <tr key={tr.id} className="group transition-colors hover:bg-[#FAF8F3]">
                          <td className="sticky start-0 z-10 border-e border-[#D4A94A]/18 bg-white px-6 py-3 group-hover:bg-[#FAF8F3]">
                            <div className="font-semibold text-[#142220]">{tr.name}</div>
                            <div className="text-[11px] text-[#6E7F7C]">
                              {tr.subject} · <span className="font-mono-num">{periods}</span>{' '}
                              {t.teachers.weeklyPeriods}
                            </div>
                          </td>
                          {WEEKDAYS.map((day) => {
                            const status = weekRow[day] ?? 'P';
                            const cfg = statusConfig[status];
                            return (
                              <td key={day} className="px-2.5 py-2.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onToggleTeacherAttendance(
                                      selectedWeekId,
                                      tr.id,
                                      day,
                                      nextStatus(status)
                                    );
                                    flashSaved();
                                  }}
                                  className={`h-10 w-full min-w-[96px] cursor-pointer rounded-[11px] border text-xs font-semibold transition-all duration-150 hover:brightness-97 active:scale-[0.97] ${cfg.bg} ${cfg.text} ${cfg.border}`}
                                >
                                  {cfg.label}
                                </button>
                              </td>
                            );
                          })}
                          <td className="font-mono-num border-s border-[#142220]/8 px-5 py-3 text-end text-sm font-semibold text-[#064E3B]">
                            {stats.percent}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}

      {/* Admin Edit Slot Modal */}
      {isAdmin && editingCell && effectiveTeacher && (
        <div className="fatuga-fade-in fixed inset-0 z-40 flex items-center justify-center bg-[#071C19]/45 p-6 backdrop-blur-[3px]">
          <div className="fatuga-card fatuga-rise w-full max-w-[440px] rounded-[20px] bg-[#FAF8F3] p-7">
            <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
              <div>
                <h2 className="font-serif-display text-[26px] font-semibold text-[#064E3B]">
                  {t.teachers.assignTitle}
                </h2>
                <div className="text-xs text-[#6E7F7C]">
                  {t.teachers.days[editingCell.day]} ·{' '}
                  {t.teachers.periods[`p${editingCell.period}` as keyof typeof t.teachers.periods]}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleSaveSlot} className="mt-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">
                  {t.teachers.classLabel}
                </label>
                <select
                  value={slotClassId}
                  onChange={(e) => setSlotClassId(e.target.value)}
                  className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.grade} — {t.classes.section} {cls.section}
                    </option>
                  ))}
                </select>
              </div>

              {conflictingSlot && (
                <div className="flex items-center gap-2 rounded-[10px] border border-[#D97706]/40 bg-[#FEF4E2] px-3.5 py-2.5 text-xs text-[#92400E]">
                  <AlertTriangle size={15} strokeWidth={1.7} className="shrink-0" />
                  <span>
                    {t.teachers.conflictWarning}{' '}
                    <strong>{teacherMap.get(conflictingSlot.teacherId)?.name ?? 'Teacher'}</strong>
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.teachers.subjectLabel}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={slotSubject}
                    onChange={(e) => setSlotSubject(e.target.value)}
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.teachers.roomLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={slotRoom}
                    onChange={(e) => setSlotRoom(e.target.value)}
                    placeholder="Room 101"
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">
                  {t.teachers.notesLabel}
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={slotNotes}
                  onChange={(e) => setSlotNotes(e.target.value)}
                  className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2.5 pt-2">
                {slotMap.has(`${editingCell.day}__${editingCell.period}`) ? (
                  <button
                    type="button"
                    onClick={handleClearSlot}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[12px] border border-[#DC2626]/25 px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FDECEC]"
                  >
                    <Trash2 size={13} strokeWidth={1.6} />
                    <span>{t.teachers.clearSlot}</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCell(null)}
                    className="h-10 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white px-4 text-xs font-semibold text-[#4A5C59]"
                  >
                    {t.classes.cancel}
                  </button>
                  <button
                    type="submit"
                    className="fatuga-gold-btn h-10 cursor-pointer rounded-[12px] px-5 text-xs font-semibold"
                  >
                    {t.teachers.saveSlot}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Add Teacher Slide-over Drawer */}
      {isAdmin && addTeacherOpen && (
        <div className="fatuga-fade-in fixed inset-0 z-40 flex justify-end bg-[#071C19]/45 backdrop-blur-[3px]">
          <button
            type="button"
            aria-label={t.classes.cancel}
            onClick={() => setAddTeacherOpen(false)}
            className="flex-1 cursor-default"
          />
          <aside className="fatuga-drawer-in flex h-full w-full max-w-[420px] flex-col justify-between border-s border-[#D4A94A]/35 bg-[#FAF8F3] p-7 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
                <h2 className="font-serif-display text-[28px] font-semibold text-[#064E3B]">
                  {t.teachers.addTeacherTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setAddTeacherOpen(false)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              <form id="add-teacher-form" onSubmit={handleCreateTeacher} className="mt-6 flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.teachers.teacherName}
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Dr. Hassan Omar"
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.teachers.subjectLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="e.g. Arabic & Islamic Studies"
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.teachers.phoneLabel}
                  </label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="font-mono-num h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.teachers.homeClassLabel}
                  </label>
                  <select
                    value={newHomeClassId}
                    onChange={(e) => setNewHomeClassId(e.target.value)}
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  >
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.grade} — {t.classes.section} {cls.section}
                      </option>
                    ))}
                  </select>
                </div>
              </form>
            </div>

            <div className="flex items-center gap-3 border-t border-[#D4A94A]/25 pt-5">
              <button
                type="button"
                onClick={() => setAddTeacherOpen(false)}
                className="h-11 flex-1 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white text-xs font-semibold text-[#4A5C59]"
              >
                {t.classes.cancel}
              </button>
              <button
                type="submit"
                form="add-teacher-form"
                className="fatuga-gold-btn h-11 flex-1 cursor-pointer rounded-[12px] text-xs font-semibold"
              >
                {t.teachers.saveTeacher}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
