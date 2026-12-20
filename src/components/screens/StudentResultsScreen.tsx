import { useMemo } from 'react';
import { Award, BellRing, CalendarCheck, Clock, MapPin, Megaphone } from 'lucide-react';
import {
  ASSETS,
  WEEKS,
  computeStudentAttendanceStats,
  formatReminderTime,
  getInitials,
  getReminderCountdown,
  getReminderDateTime,
} from '../../data/seedData';
import type { TranslationDict } from '../../i18n';
import type {
  Announcement,
  AttendanceRecord,
  ClassItem,
  ExamReminder,
  ExamSheet,
  Role,
  Student,
} from '../../types';

interface StudentResultsScreenProps {
  t: TranslationDict;
  role: Role;
  classes: ClassItem[];
  students: Student[];
  selectedStudentId: string;
  onSelectStudentId: (id: string) => void;
  attendance: AttendanceRecord;
  exams: ExamSheet[];
  reminders: ExamReminder[];
  announcements: Announcement[];
}

export function StudentResultsScreen({
  t,
  role,
  classes,
  students,
  selectedStudentId,
  onSelectStudentId,
  attendance,
  exams,
  reminders,
  announcements,
}: StudentResultsScreenProps) {
  const student = students.find((s) => s.id === selectedStudentId) ?? students[0];
  const studentClass = classes.find((c) => c.id === student?.classId);

  const overallAttendance = useMemo(
    () => (student ? computeStudentAttendanceStats(attendance, student.id) : null),
    [attendance, student]
  );

  const weeklyStats = useMemo(
    () =>
      student
        ? WEEKS.map((w) => ({
            ...w,
            ...computeStudentAttendanceStats(attendance, student.id, w.id),
          }))
        : [],
    [attendance, student]
  );

  const publishedSheets = useMemo(
    () =>
      student
        ? exams.filter((ex) => ex.classId === student.classId && ex.status === 'published')
        : [],
    [exams, student]
  );

  const upcomingReminders = useMemo(
    () =>
      student
        ? reminders
            .filter(
              (r) =>
                r.published &&
                (r.classId === 'all' || r.classId === student.classId) &&
                getReminderCountdown(r).status !== 'past'
            )
            .sort((a, b) => getReminderDateTime(a).getTime() - getReminderDateTime(b).getTime())
            .slice(0, 3)
        : [],
    [reminders, student]
  );

  if (!student || !overallAttendance) return null;

  return (
    <div className="flex flex-col gap-6">
      {/* Subtle read-only header & switcher (locked when signed in as Student/Parent) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[13.5px] text-[#4A5C59]">{t.results.subtitle}</p>
        {role !== 'student' && (
          <div className="flex items-center gap-2.5">
            <label className="text-xs font-medium text-[#6E7F7C]">
              {t.results.studentSelector}
            </label>
            <select
              value={student.id}
              onChange={(e) => onSelectStudentId(e.target.value)}
              className="h-10 min-w-[240px] rounded-[12px] border border-[#D4A94A]/35 bg-white px-3 text-xs font-semibold text-[#064E3B] focus:border-[#0F766E] focus:outline-none"
            >
              {students.map((st) => {
                const c = classes.find((cl) => cl.id === st.classId);
                return (
                  <option key={st.id} value={st.id}>
                    {st.fullName} {c ? `(${c.grade} ${c.section})` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        )}
      </div>

      {/* Luxury Frosted Profile Banner */}
      <section className="fatuga-hero-gradient relative overflow-hidden rounded-[20px] border border-[#D4A94A]/35 px-8 py-7 text-[#FAF8F3] shadow-[0_22px_45px_-22px_rgba(6,78,59,0.5)]">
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
              'linear-gradient(115deg, rgba(6,78,59,0.92) 0%, rgba(15,118,110,0.72) 56%, rgba(30,58,95,0.86) 100%)',
          }}
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-full border-2 border-[#E6C675]/75 bg-[#064E3B]/80 font-serif-display text-2xl font-semibold tracking-wider text-[#E6C675] shadow-lg">
              {getInitials(student.fullName)}
            </div>
            <div>
              <div className="text-xs font-medium tracking-wide text-[#E6C675]">
                {t.results.termLabel} · {student.code}
              </div>
              <h2 className="font-serif-display mt-1 text-[34px] font-semibold leading-tight text-[#FAF8F3]">
                {student.fullName}
              </h2>
              <div className="mt-1.5 text-xs text-[#FAF8F3]/80">
                {studentClass ? `${studentClass.grade} — ${t.classes.section} ${studentClass.section}` : '—'}{' '}
                · {t.results.guardianLabel}: {student.guardianName} ({student.guardianPhone})
              </div>
            </div>
          </div>

          <div className="fatuga-glass-pill rounded-[16px] px-6 py-4 text-start md:text-end">
            <div className="text-[11px] font-medium text-[#E6C675]">{t.results.attendanceRate}</div>
            <div className="font-mono-num mt-1 text-[36px] font-semibold leading-none text-[#FAF8F3]">
              {overallAttendance.percent}%
            </div>
            <div className="font-mono-num mt-1 text-[11px] text-[#FAF8F3]/75">
              {overallAttendance.presentCount} / {overallAttendance.totalDays} {t.results.presentDays}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Split: Published Marks + Attendance Chart & Announcements */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Published Marks Column */}
        <section className="flex flex-col gap-5 lg:col-span-7">
          <div className="flex items-center gap-2.5">
            <Award size={19} strokeWidth={1.5} className="text-[#0F766E]" />
            <h3 className="font-serif-display text-[26px] font-semibold text-[#064E3B]">
              {t.results.publishedMarks}
            </h3>
          </div>

          {publishedSheets.length === 0 ? (
            <div className="fatuga-card rounded-[18px] p-10 text-center text-sm text-[#6E7F7C]">
              {t.results.noPublishedMarks}
            </div>
          ) : (
            publishedSheets.map((sheet) => {
              const row = sheet.marks[student.id] ?? {};
              const total = sheet.columns.reduce((acc, col) => acc + (Number(row[col.id]) || 0), 0);
              const maxTotal = sheet.columns.reduce((acc, col) => acc + col.maxScore, 0);
              const avgPct = maxTotal > 0 ? ((total / maxTotal) * 100).toFixed(1) : '0.0';

              return (
                <div key={sheet.id} className="fatuga-card overflow-hidden rounded-[18px]">
                  <div className="flex items-center justify-between border-b border-[#D4A94A]/20 bg-[#F7F4EC] px-6 py-4">
                    <div>
                      <h4 className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                        {sheet.title}
                      </h4>
                      <div className="font-mono-num text-[11px] text-[#6E7F7C]">{sheet.date}</div>
                    </div>
                    <div className="text-end">
                      <div className="font-mono-num text-xl font-semibold text-[#064E3B]">
                        {avgPct}%
                      </div>
                      <div className="font-mono-num text-[11px] text-[#6E7F7C]">
                        {t.results.total}: {total}/{maxTotal}
                      </div>
                    </div>
                  </div>

                  <table className="w-full border-collapse text-start text-[13px]">
                    <thead>
                      <tr className="border-b border-[#142220]/8 bg-[#FAF8F3] text-xs font-semibold text-[#4A5C59]">
                        <th className="px-6 py-3 text-start">{t.results.subject}</th>
                        <th className="px-4 py-3 text-end">{t.results.score}</th>
                        <th className="px-6 py-3 text-end">{t.results.max}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#142220]/6 bg-white">
                      {sheet.columns.map((col) => {
                        const score = Number(row[col.id]) || 0;
                        return (
                          <tr key={col.id}>
                            <td className="px-6 py-3 font-medium text-[#142220]">{col.label}</td>
                            <td className="font-mono-num px-4 py-3 text-end font-semibold text-[#064E3B]">
                              {score}
                            </td>
                            <td className="font-mono-num px-6 py-3 text-end text-[#6E7F7C]">
                              {col.maxScore}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })
          )}
        </section>

        {/* Weekly Attendance Chart & Announcements Column */}
        <section className="flex flex-col gap-6 lg:col-span-5">
          {/* Weekly Attendance Chart */}
          <div className="fatuga-card rounded-[18px] p-6">
            <div className="flex items-center justify-between border-b border-[#142220]/8 pb-4">
              <div className="flex items-center gap-2">
                <CalendarCheck size={18} strokeWidth={1.5} className="text-[#0F766E]" />
                <h3 className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                  {t.results.weeklyChart}
                </h3>
              </div>
              <span className="font-mono-num text-xs font-semibold text-[#0F766E]">
                {overallAttendance.percent}%
              </span>
            </div>

            <div className="mt-6 flex h-[190px] items-end justify-between gap-4 px-2">
              {weeklyStats.map((w) => (
                <div key={w.id} className="flex flex-1 flex-col items-center gap-2.5">
                  <span className="font-mono-num text-xs font-semibold text-[#064E3B]">
                    {w.percent}%
                  </span>
                  <div className="relative flex h-[132px] w-full max-w-[54px] items-end overflow-hidden rounded-[12px] bg-[#F2EEE4]">
                    <div
                      className="w-full rounded-[12px] transition-all duration-300"
                      style={{
                        height: `${Math.max(8, w.percent)}%`,
                        background:
                          'linear-gradient(180deg, #D4A94A 0%, #0F766E 45%, #064E3B 100%)',
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#4A5C59]">{w.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Exam Reminders (Read-only for student & parent) */}
          {upcomingReminders.length > 0 && (
            <div className="fatuga-card rounded-[18px] border border-[#D4A94A]/40 p-6">
              <div className="flex items-center gap-2 border-b border-[#142220]/8 pb-3.5">
                <BellRing size={17} strokeWidth={1.6} className="text-[#D4A94A]" />
                <h3 className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                  {t.screens.reminders.replace(/^[\d٠-٩]+\.\s*/, '')}
                </h3>
              </div>
              <div className="flex flex-col divide-y divide-[#142220]/6">
                {upcomingReminders.map((rem) => {
                  const cd = getReminderCountdown(rem);
                  return (
                    <div key={rem.id} className="flex items-start justify-between gap-3 py-3.5 first:pt-4 last:pb-1">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#142220]">{rem.title}</div>
                        <div className="font-mono-num mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#4A5C59]">
                          <span>{rem.date}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={11} strokeWidth={1.6} className="text-[#0F766E]" />
                            {formatReminderTime(rem.startTime)}
                          </span>
                          {rem.room && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={11} strokeWidth={1.6} className="text-[#D4A94A]" />
                              {rem.room}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="font-mono-num shrink-0 rounded-[9px] bg-[#E6F4EE] px-2.5 py-1 text-[11px] font-semibold text-[#065F46]">
                        {cd.status === 'today'
                          ? t.reminders.startsToday
                          : `${cd.days}${t.reminders.days[0]} ${cd.hours}h`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Announcements */}
          <div className="fatuga-card rounded-[18px] p-6">
            <div className="flex items-center gap-2 border-b border-[#142220]/8 pb-4">
              <Megaphone size={18} strokeWidth={1.5} className="text-[#0F766E]" />
              <h3 className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                {t.results.announcements}
              </h3>
            </div>

            <div className="flex flex-col divide-y divide-[#142220]/6">
              {announcements.map((a) => (
                <article key={a.id} className="py-4 first:pt-4 last:pb-1">
                  <div className="text-[11px] font-medium text-[#6E7F7C]">
                    {a.date} · {a.author}
                  </div>
                  <h4 className="mt-1 text-sm font-semibold text-[#142220]">{a.title}</h4>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#4A5C59]">{a.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
