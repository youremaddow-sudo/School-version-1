import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCheck, UserX } from 'lucide-react';
import { WEEKDAYS, WEEKS, computeStudentAttendanceStats } from '../../data/seedData';
import type { TranslationDict } from '../../i18n';
import type { AttendanceRecord, AttendanceStatus, ClassItem, Student, WeekdayKey } from '../../types';

interface AttendanceScreenProps {
  t: TranslationDict;
  classes: ClassItem[];
  selectedClassId: string;
  onSelectClassId: (id: string) => void;
  students: Student[];
  attendance: AttendanceRecord;
  onToggleCell: (weekId: string, studentId: string, day: WeekdayKey, next: AttendanceStatus) => void;
  onMarkAllPresent: (weekId: string, studentIds: string[]) => void;
}

const STATUS_CYCLE: AttendanceStatus[] = ['P', 'A', 'L', 'E'];

function nextStatus(curr: AttendanceStatus): AttendanceStatus {
  const idx = STATUS_CYCLE.indexOf(curr);
  return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
}

export function AttendanceScreen({
  t,
  classes,
  selectedClassId,
  onSelectClassId,
  students,
  attendance,
  onToggleCell,
  onMarkAllPresent,
}: AttendanceScreenProps) {
  const [selectedWeekId, setSelectedWeekId] = useState('w3');
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const timerRef = useRef<number | null>(null);

  const effectiveClassId = selectedClassId === 'all' ? classes[0]?.id ?? 'c10a' : selectedClassId;
  const classStudents = useMemo(
    () => students.filter((s) => s.classId === effectiveClassId),
    [students, effectiveClassId]
  );

  const flashSaved = () => {
    setSaveState('saving');
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setSaveState('saved'), 550);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Top KPI calculations for this class (Friday snapshot of selected week)
  const { todayPct, absentToday } = useMemo(() => {
    let present = 0;
    let absent = 0;
    classStudents.forEach((st) => {
      const cell = attendance[`${selectedWeekId}__${st.id}`]?.Fri ?? 'P';
      if (cell === 'P' || cell === 'L' || cell === 'E') present += 1;
      if (cell === 'A') absent += 1;
    });
    return {
      todayPct: classStudents.length > 0 ? Math.round((present / classStudents.length) * 100) : 100,
      absentToday: absent,
    };
  }, [classStudents, attendance, selectedWeekId]);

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

  return (
    <div className="flex flex-col gap-5">
      {/* Top KPI Cards + Autosave */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="fatuga-card flex items-center justify-between rounded-[18px] p-5">
          <div>
            <div className="text-xs font-medium text-[#4A5C59]">
              {t.attendance.classAttendanceToday}
            </div>
            <div className="font-mono-num mt-2 text-[34px] font-semibold leading-none text-[#064E3B]">
              {todayPct}%
            </div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#E6F4EE] text-[#064E3B]">
            <Check size={22} strokeWidth={1.7} />
          </div>
        </div>

        <div className="fatuga-card flex items-center justify-between rounded-[18px] p-5">
          <div>
            <div className="text-xs font-medium text-[#4A5C59]">{t.attendance.absentStudents}</div>
            <div className="font-mono-num mt-2 text-[34px] font-semibold leading-none text-[#991B1B]">
              {absentToday}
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

      {/* Toolbar: Class selector, Week selector, Mark all present */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-[#6E7F7C]">
              {t.attendance.classSelector}
            </label>
            <select
              value={effectiveClassId}
              onChange={(e) => onSelectClassId(e.target.value)}
              className="h-10 min-w-[200px] rounded-[12px] border border-[#D4A94A]/35 bg-white px-3 text-xs font-semibold text-[#064E3B] focus:border-[#0F766E] focus:outline-none"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.grade} — {t.classes.section} {cls.section}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-[#6E7F7C]">
              {t.attendance.weekSelector}
            </label>
            <select
              value={selectedWeekId}
              onChange={(e) => setSelectedWeekId(e.target.value)}
              className="h-10 min-w-[210px] rounded-[12px] border border-[#142220]/14 bg-white px-3 text-xs font-medium text-[#142220] focus:border-[#0F766E] focus:outline-none"
            >
              {WEEKS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.label} ({w.range})
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onMarkAllPresent(
              selectedWeekId,
              classStudents.map((s) => s.id)
            );
            flashSaved();
          }}
          className="fatuga-gold-btn flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-[12px] px-4 text-xs font-semibold transition-transform duration-150 active:scale-[0.98]"
        >
          <CheckCheck size={16} strokeWidth={1.7} />
          <span>{t.attendance.markAllPresent}</span>
        </button>
      </div>

      {/* Attendance Spreadsheet with Frozen Name Column */}
      <div className="fatuga-card overflow-hidden rounded-[18px]">
        <div className="spreadsheet-scroll overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-start text-[13px]">
            <thead>
              <tr className="border-b border-[#D4A94A]/22 bg-[#F7F4EC] text-xs font-semibold text-[#4A5C59]">
                <th className="sticky start-0 z-10 w-[280px] border-e border-[#D4A94A]/20 bg-[#F7F4EC] px-6 py-4 text-start">
                  {t.attendance.studentName}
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
              {classStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-14 text-center text-sm text-[#6E7F7C]">
                    {t.students.emptyState}
                  </td>
                </tr>
              ) : (
                classStudents.map((st) => {
                  const weekRow = attendance[`${selectedWeekId}__${st.id}`] ?? {
                    Mon: 'P',
                    Tue: 'P',
                    Wed: 'P',
                    Thu: 'P',
                    Fri: 'P',
                  };
                  const stats = computeStudentAttendanceStats(attendance, st.id, selectedWeekId);

                  return (
                    <tr key={st.id} className="group transition-colors hover:bg-[#FAF8F3]">
                      <td className="sticky start-0 z-10 border-e border-[#D4A94A]/18 bg-white px-6 py-3 group-hover:bg-[#FAF8F3]">
                        <div className="font-semibold text-[#142220]">{st.fullName}</div>
                        <div className="font-mono-num text-[11px] text-[#6E7F7C]">{st.code}</div>
                      </td>

                      {WEEKDAYS.map((day) => {
                        const status = weekRow[day] ?? 'P';
                        const cfg = statusConfig[status];
                        return (
                          <td key={day} className="px-2.5 py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                onToggleCell(selectedWeekId, st.id, day, nextStatus(status));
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
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
