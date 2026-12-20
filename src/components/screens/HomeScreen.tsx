import { useMemo } from 'react';
import {
  ArrowUpRight,
  BellRing,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  Clock,
  GraduationCap,
  KeyRound,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ASSETS,
  TIMETABLE_ROWS,
  WEEKS,
  computeStudentAttendanceStats,
  computeTeacherAttendanceStats,
  formatReminderTime,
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
  ScreenId,
  Student,
  Teacher,
  TeacherAttendanceRecord,
  TeacherScheduleSlot,
} from '../../types';

interface HomeScreenProps {
  t: TranslationDict;
  role: 'admin' | 'teacher';
  activeTeacherId?: string;
  userName: string;
  viewMode: 'admin' | 'teacher';
  onViewModeChange: (mode: 'admin' | 'teacher') => void;
  classes: ClassItem[];
  teachers: Teacher[];
  students: Student[];
  attendance: AttendanceRecord;
  exams: ExamSheet[];
  reminders: ExamReminder[];
  announcements: Announcement[];
  teacherSchedules: TeacherScheduleSlot[];
  teacherAttendance: TeacherAttendanceRecord;
  onOpenClassStudents: (classId: string) => void;
  onTakeAttendance: (classId?: string) => void;
  onOpenExams: (classId?: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

const CHART_COLORS = {
  emerald: '#064E3B',
  teal: '#0F766E',
  midnight: '#1E3A5F',
  gold: '#D4A94A',
  crimson: '#B91C1C',
};

export function HomeScreen({
  t,
  role,
  activeTeacherId,
  userName,
  viewMode,
  onViewModeChange,
  classes,
  teachers,
  students,
  attendance,
  exams,
  reminders,
  announcements,
  teacherSchedules,
  teacherAttendance,
  onOpenClassStudents,
  onTakeAttendance,
  onOpenExams,
  onNavigate,
}: HomeScreenProps) {
  const teacherMap = useMemo(() => new Map(teachers.map((tr) => [tr.id, tr])), [teachers]);
  const effectiveView = role === 'teacher' ? 'teacher' : viewMode;

  const teacherClasses = useMemo(
    () =>
      role === 'teacher' && activeTeacherId
        ? classes.filter((c) => c.teacherId === activeTeacherId)
        : classes.slice(0, 4),
    [role, activeTeacherId, classes]
  );

  const visibleStudents = useMemo(
    () =>
      role === 'teacher' && activeTeacherId
        ? students.filter((s) => teacherClasses.some((c) => c.id === s.classId))
        : students,
    [role, activeTeacherId, students, teacherClasses]
  );

  // Live snapshot (Week 3 Friday)
  const { todayPresent, todayAbsent, todayTotal, todayPct } = useMemo(() => {
    let p = 0;
    let a = 0;
    let tot = 0;
    visibleStudents.forEach((st) => {
      const row = attendance[`w3__${st.id}`];
      if (!row) return;
      tot += 1;
      if (row.Fri === 'P' || row.Fri === 'L' || row.Fri === 'E') p += 1;
      if (row.Fri === 'A') a += 1;
    });
    return {
      todayPresent: p,
      todayAbsent: a,
      todayTotal: tot,
      todayPct: tot > 0 ? Math.round((p / tot) * 100) : 100,
    };
  }, [visibleStudents, attendance]);

  // Weekly attendance trend across Weeks 1–4
  const weeklyTrend = useMemo(
    () =>
      WEEKS.map((w) => {
        if (students.length === 0) return { name: w.label, rate: 0, present: 0, absent: 0 };
        let sumPct = 0;
        let p = 0;
        let a = 0;
        students.forEach((st) => {
          const stat = computeStudentAttendanceStats(attendance, st.id, w.id);
          sumPct += stat.percent;
          p += stat.presentCount;
          a += stat.absentCount;
        });
        return {
          name: w.label,
          rate: Math.round(sumPct / students.length),
          present: p,
          absent: a,
        };
      }),
    [students, attendance]
  );

  // Overall attendance status breakdown donut
  const statusBreakdown = useMemo(() => {
    let p = 0;
    let l = 0;
    let e = 0;
    let a = 0;
    students.forEach((st) => {
      const stat = computeStudentAttendanceStats(attendance, st.id);
      p += stat.presentCount;
      l += stat.lateCount;
      e += stat.excusedCount;
      a += stat.absentCount;
    });
    const total = p + l + e + a;
    const rate = total > 0 ? Math.round(((p + l * 0.75 + e * 0.85) / total) * 100) : 100;
    return {
      rate,
      total,
      slices: [
        { name: t.attendance.present, value: p, color: CHART_COLORS.emerald },
        { name: t.attendance.late, value: l, color: CHART_COLORS.gold },
        { name: t.attendance.excused, value: e, color: CHART_COLORS.midnight },
        { name: t.attendance.absent, value: a, color: CHART_COLORS.crimson },
      ].filter((s) => s.value > 0),
    };
  }, [students, attendance, t]);

  // Average marks by subject across all exam sheets
  const subjectAverages = useMemo(() => {
    const agg = new Map<string, { earned: number; max: number; label: string }>();
    exams.forEach((sheet) => {
      sheet.columns.forEach((col) => {
        const key = col.label.trim().toLowerCase();
        const curr = agg.get(key) ?? { earned: 0, max: 0, label: col.label };
        Object.values(sheet.marks).forEach((row) => {
          if (typeof row[col.id] === 'number') {
            curr.earned += row[col.id];
            curr.max += col.maxScore;
          }
        });
        agg.set(key, curr);
      });
    });
    return Array.from(agg.values())
      .map((item) => ({
        subject: item.label,
        avg: item.max > 0 ? Math.round((item.earned / item.max) * 100) : 0,
      }))
      .sort((a, b) => b.avg - a.avg);
  }, [exams]);

  const schoolExamAvg = useMemo(() => {
    if (subjectAverages.length === 0) return 0;
    return Math.round(
      subjectAverages.reduce((sum, s) => sum + s.avg, 0) / subjectAverages.length
    );
  }, [subjectAverages]);

  const publishedCount = exams.filter((ex) => ex.status === 'published').length;

  // Admin-only live teacher attendance KPI (Week 3 overall / Friday)
  const adminTeacherAtt = useMemo(() => {
    if (role !== 'admin' || teachers.length === 0) {
      return { percent: 100, absentToday: 0 };
    }
    let sumPct = 0;
    let absentToday = 0;
    teachers.forEach((tr) => {
      sumPct += computeTeacherAttendanceStats(teacherAttendance, tr.id, 'w3').percent;
      const row = teacherAttendance[`w3__${tr.id}`];
      if (row && row.Fri === 'A') absentToday += 1;
    });
    return {
      percent: Math.round(sumPct / teachers.length),
      absentToday,
    };
  }, [role, teachers, teacherAttendance]);

  const periodTimeMap = useMemo(() => {
    const map = new Map<number, string>();
    TIMETABLE_ROWS.forEach((r) => {
      if (r.kind === 'period' && r.period) map.set(r.period, r.timeRange);
    });
    return map;
  }, []);

  const teacherWeeklySlots = useMemo(() => {
    if (role === 'teacher' && activeTeacherId) {
      return teacherSchedules.filter((s) => s.teacherId === activeTeacherId);
    }
    const allowedClassIds = new Set(teacherClasses.map((c) => c.id));
    return teacherSchedules.filter((s) => allowedClassIds.has(s.classId));
  }, [role, activeTeacherId, teacherSchedules, teacherClasses]);

  // Per-class comprehensive evaluation & live timetable schedule snapshot
  const classEvaluationRows = useMemo(() => {
    return classes.map((cls) => {
      const clsStudents = students.filter((s) => s.classId === cls.id);
      const attAvg =
        clsStudents.length > 0
          ? Math.round(
              clsStudents.reduce(
                (sum, st) => sum + computeStudentAttendanceStats(attendance, st.id).percent,
                0
              ) / clsStudents.length
            )
          : 100;

      const clsExams = exams.filter((ex) => ex.classId === cls.id);
      let earned = 0;
      let max = 0;
      clsExams.forEach((sh) => {
        sh.columns.forEach((col) => {
          Object.values(sh.marks).forEach((row) => {
            if (typeof row[col.id] === 'number') {
              earned += row[col.id];
              max += col.maxScore;
            }
          });
        });
      });
      const examAvg = max > 0 ? Math.round((earned / max) * 100) : null;

      const clsSlots = teacherSchedules
        .filter((sl) => sl.classId === cls.id)
        .sort((a, b) => a.period - b.period);
      const firstRange = clsSlots[0] ? periodTimeMap.get(clsSlots[0].period) : undefined;
      const scheduleLabel =
        clsSlots.length > 0 && firstRange
          ? `${firstRange} · ${clsSlots.length}/wk`
          : cls.shift === 'Morning'
            ? t.home.shiftMorning
            : t.home.shiftAfternoon;

      return {
        cls,
        teacherName: teacherMap.get(cls.teacherId)?.name ?? '—',
        studentCount: clsStudents.length,
        attAvg,
        examAvg,
        schedule: scheduleLabel,
      };
    });
  }, [classes, students, attendance, exams, teacherMap, teacherSchedules, periodTimeMap, t]);

  // Nearest upcoming exam reminder scoped to role
  const nextReminder = useMemo(() => {
    const allowedIds = teacherClasses.map((c) => c.id);
    const eligible = reminders
      .filter((r) => {
        if (!r.published && role !== 'admin') return false;
        if (role === 'teacher') {
          return r.published && (r.classId === 'all' || allowedIds.includes(r.classId));
        }
        return r.published;
      })
      .filter((r) => getReminderCountdown(r).status !== 'past')
      .sort((a, b) => getReminderDateTime(a).getTime() - getReminderDateTime(b).getTime());
    return eligible[0] ?? null;
  }, [reminders, role, teacherClasses]);

  const nextReminderCountdown = nextReminder ? getReminderCountdown(nextReminder) : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Blended Gradient Hero Banner */}
      <section className="fatuga-rise fatuga-hero-gradient relative overflow-hidden rounded-[20px] border border-[#D4A94A]/35 px-9 py-9 text-[#FAF8F3] shadow-[0_24px_50px_-24px_rgba(6,78,59,0.5)]">
        <img
          src={ASSETS.heroBanner}
          alt=""
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(108deg, rgba(6,78,59,0.92) 0%, rgba(15,118,110,0.68) 54%, rgba(30,58,95,0.82) 100%)',
          }}
        />

        <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <div className="text-xs font-medium tracking-wide text-[#E6C675]">
              {t.home.dateLabel}
            </div>
            <h2 className="font-serif-display mt-2.5 text-[42px] font-semibold leading-[1.08] text-[#FAF8F3]">
              {t.home.goodMorning}, {userName.split(' ')[0]}
            </h2>
            <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#FAF8F3]/82">
              {t.home.welcomeBack}
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end">
            {role === 'admin' && (
              <div
                className="fatuga-glass-pill inline-flex items-center gap-1 rounded-[14px] p-1"
                role="tablist"
                aria-label="Home view switch"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={effectiveView === 'admin'}
                  onClick={() => onViewModeChange('admin')}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-[10px] px-4 py-2 text-xs font-semibold transition-all duration-150 ${
                    effectiveView === 'admin'
                      ? 'bg-[#FAF8F3] text-[#064E3B] shadow-sm'
                      : 'text-[#FAF8F3]/80 hover:text-white'
                  }`}
                >
                  {t.home.adminView}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={effectiveView === 'teacher'}
                  onClick={() => onViewModeChange('teacher')}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-[10px] px-4 py-2 text-xs font-semibold transition-all duration-150 ${
                    effectiveView === 'teacher'
                      ? 'bg-[#FAF8F3] text-[#064E3B] shadow-sm'
                      : 'text-[#FAF8F3]/80 hover:text-white'
                  }`}
                >
                  {t.home.teacherView}
                </button>
              </div>
            )}

            {effectiveView === 'teacher' ? (
              <button
                type="button"
                onClick={() => onTakeAttendance(teacherClasses[0]?.id)}
                className="fatuga-gold-btn flex cursor-pointer items-center gap-2.5 rounded-[16px] px-7 py-3.5 text-sm font-semibold tracking-wide transition-transform duration-150 active:scale-[0.98]"
              >
                <CalendarCheck size={18} strokeWidth={1.7} />
                <span>{t.home.takeAttendance}</span>
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('classes')}
                  className="fatuga-glass-pill flex cursor-pointer items-center gap-2 rounded-[14px] px-5 py-2.5 text-xs font-semibold text-[#FAF8F3] transition-colors hover:bg-white/20"
                >
                  <BookOpen size={15} strokeWidth={1.5} />
                  <span>{t.home.viewAllClasses}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('accounts')}
                  className="fatuga-gold-btn flex cursor-pointer items-center gap-2 rounded-[14px] px-5 py-2.5 text-xs font-semibold transition-transform duration-150 active:scale-[0.98]"
                >
                  <KeyRound size={15} strokeWidth={1.7} />
                  <span>{t.home.viewAccounts}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Upcoming Exam Reminder Live Strip */}
      {nextReminder && nextReminderCountdown && (
        <button
          type="button"
          onClick={() => onNavigate('reminders')}
          className="fatuga-card fatuga-card-hover fatuga-rise flex w-full cursor-pointer flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#D4A94A]/45 bg-gradient-to-r from-[#FAF8F3] via-white to-[#F7F1E1] px-6 py-4 text-start"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#064E3B] text-[#E6C675]">
              <BellRing size={19} strokeWidth={1.6} />
            </div>
            <div>
              <div className="text-[11px] font-semibold tracking-wide text-[#92400E]">
                {t.reminders.nextExamLabel} · {t.reminders.types[nextReminder.examType]}
              </div>
              <div className="font-serif-display text-xl font-semibold leading-tight text-[#064E3B]">
                {nextReminder.title}
              </div>
              <div className="font-mono-num mt-0.5 text-[11.5px] text-[#4A5C59]">
                {nextReminder.date} · {formatReminderTime(nextReminder.startTime)}
                {nextReminder.room ? ` · ${nextReminder.room}` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-end">
              <div className="text-[10.5px] font-medium text-[#6E7F7C]">
                {nextReminderCountdown.status === 'today'
                  ? t.reminders.startsToday
                  : t.reminders.countdownTitle}
              </div>
              <div className="font-mono-num text-lg font-semibold text-[#064E3B]">
                {nextReminderCountdown.days > 0 ? `${nextReminderCountdown.days} ${t.reminders.days} · ` : ''}
                {nextReminderCountdown.hours} {t.reminders.hours}
              </div>
            </div>
            <ArrowUpRight size={17} strokeWidth={1.6} className="text-[#0F766E]" />
          </div>
        </button>
      )}

      {effectiveView === 'admin' ? (
        <>
          {/* Admin KPI Strip with subtle progress bars */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: t.home.totalClasses,
                value: String(classes.length),
                icon: BookOpen,
                meta: `${teachers.length} teachers · ${adminTeacherAtt.percent}% present${adminTeacherAtt.absentToday > 0 ? ` (${adminTeacherAtt.absentToday} absent)` : ''}`,
                fill: Math.min(100, classes.length * 12),
                delay: 'fatuga-delay-1',
              },
              {
                label: t.home.totalStudents,
                value: String(students.length),
                icon: Users,
                meta: `${Math.round(students.length / Math.max(1, classes.length))} avg per class`,
                fill: Math.min(100, Math.round((students.length / 40) * 100)),
                delay: 'fatuga-delay-2',
              },
              {
                label: t.home.todaysAttendance,
                value: `${todayPct}%`,
                icon: UserCheck,
                meta: `${todayPresent} / ${todayTotal} present · ${todayAbsent} absent`,
                fill: todayPct,
                delay: 'fatuga-delay-3',
              },
              {
                label: 'Exam Average',
                value: `${schoolExamAvg}%`,
                icon: GraduationCap,
                meta: `${publishedCount} / ${exams.length} sheets published`,
                fill: schoolExamAvg,
                delay: 'fatuga-delay-4',
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className={`fatuga-card fatuga-card-hover fatuga-rise ${kpi.delay} rounded-[18px] p-6`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#4A5C59]">{kpi.label}</span>
                    <Icon size={18} strokeWidth={1.5} className="text-[#0F766E]" />
                  </div>
                  <div className="font-mono-num mt-4 text-[34px] font-semibold leading-none tracking-tight text-[#064E3B]">
                    {kpi.value}
                  </div>
                  <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F2EEE4]">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${kpi.fill}%`,
                        background:
                          'linear-gradient(90deg, #064E3B 0%, #0F766E 60%, #D4A94A 100%)',
                      }}
                    />
                  </div>
                  <div className="mt-2.5 text-xs text-[#6E7F7C]">{kpi.meta}</div>
                </div>
              );
            })}
          </section>

          {/* Row 1 Charts: Weekly Attendance Trend + Attendance Status Donut */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="fatuga-card fatuga-rise fatuga-delay-2 flex flex-col gap-4 rounded-[18px] p-6 lg:col-span-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#142220]/8 pb-4">
                <div>
                  <h3 className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                    Attendance Trend
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E7F7C]">
                    School-wide weekly attendance rate across Term 1
                  </p>
                </div>
                <span className="font-mono-num text-sm font-semibold text-[#0F766E]">
                  {statusBreakdown.rate}% overall
                </span>
              </div>

              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyTrend} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fatugaAttFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0F766E" stopOpacity={0.34} />
                        <stop offset="70%" stopColor="#D4A94A" stopOpacity={0.1} />
                        <stop offset="100%" stopColor="#064E3B" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,34,32,0.07)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#4A5C59', fontSize: 12 }}
                    />
                    <YAxis
                      domain={[60, 100]}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fill: '#6E7F7C', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#064E3B',
                        border: '1px solid rgba(212,169,74,0.45)',
                        borderRadius: '12px',
                        color: '#FAF8F3',
                        fontSize: '12px',
                      }}
                      formatter={(value) => [`${String(value)}%`, 'Attendance']}
                    />
                    <Area
                      type="monotone"
                      dataKey="rate"
                      stroke="#064E3B"
                      strokeWidth={2.5}
                      fill="url(#fatugaAttFill)"
                      activeDot={{ r: 6, fill: '#D4A94A', stroke: '#064E3B', strokeWidth: 2 }}
                      isAnimationActive
                      animationDuration={900}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="fatuga-card fatuga-rise fatuga-delay-3 flex flex-col justify-between gap-4 rounded-[18px] p-6 lg:col-span-4">
              <div className="border-b border-[#142220]/8 pb-4">
                <h3 className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                  Attendance Mix
                </h3>
                <p className="mt-0.5 text-xs text-[#6E7F7C]">
                  {statusBreakdown.total} recorded student-days
                </p>
              </div>

              <div className="relative h-[185px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusBreakdown.slices}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={80}
                      paddingAngle={3}
                      isAnimationActive
                      animationDuration={850}
                    >
                      {statusBreakdown.slices.map((s) => (
                        <Cell key={s.name} fill={s.color} stroke="#FAF8F3" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#064E3B',
                        border: '1px solid rgba(212,169,74,0.45)',
                        borderRadius: '10px',
                        color: '#FAF8F3',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono-num text-2xl font-semibold text-[#064E3B]">
                    {statusBreakdown.rate}%
                  </span>
                  <span className="text-[10.5px] text-[#6E7F7C]">{t.attendance.present}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#142220]/6 pt-3 text-xs">
                {statusBreakdown.slices.map((s) => (
                  <div key={s.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[#4A5C59]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: s.color }}
                        aria-hidden="true"
                      />
                      {s.name}
                    </span>
                    <span className="font-mono-num font-semibold text-[#142220]">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Row 2: Comprehensive Exams Evaluation Chart + School Schedule & Class Overview */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="fatuga-card fatuga-rise fatuga-delay-3 flex flex-col gap-4 rounded-[18px] p-6 lg:col-span-5">
              <div className="flex items-baseline justify-between border-b border-[#142220]/8 pb-4">
                <div>
                  <h3 className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                    Exam Evaluation
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E7F7C]">Average score per subject (%)</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('exams')}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-[#064E3B]"
                >
                  <span>{t.screens.exams.replace(/^\d+\.\s*/, '')}</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} />
                </button>
              </div>

              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={subjectAverages}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,34,32,0.06)" horizontal={false} />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fill: '#6E7F7C', fontSize: 11 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="subject"
                      axisLine={false}
                      tickLine={false}
                      width={86}
                      tick={{ fill: '#142220', fontSize: 12, fontWeight: 500 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#064E3B',
                        border: '1px solid rgba(212,169,74,0.45)',
                        borderRadius: '10px',
                        color: '#FAF8F3',
                        fontSize: '12px',
                      }}
                      formatter={(value) => [`${String(value)}%`, 'Subject Avg']}
                    />
                    <Bar
                      dataKey="avg"
                      radius={[0, 10, 10, 0]}
                      barSize={24}
                      isAnimationActive
                      animationDuration={950}
                    >
                      {subjectAverages.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={
                            idx === 0
                              ? CHART_COLORS.gold
                              : idx === 1
                                ? CHART_COLORS.emerald
                                : idx === 2
                                  ? CHART_COLORS.teal
                                  : CHART_COLORS.midnight
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="fatuga-card fatuga-rise fatuga-delay-4 flex flex-col gap-4 rounded-[18px] p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#142220]/8 pb-4">
                <div>
                  <h3 className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                    {t.home.quickOverview} &amp; Schedule
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E7F7C]">
                    Attendance, exam average, and shift schedule by class
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('teachers')}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#064E3B] hover:text-[#0F766E]"
                  >
                    <CalendarClock size={14} strokeWidth={1.6} />
                    <span>{t.teachers.timetableTab}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('classes')}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-[#064E3B]"
                  >
                    <span>{t.home.viewAllClasses}</span>
                    <ArrowUpRight size={14} strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              <div className="spreadsheet-scroll overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-start text-xs">
                  <thead>
                    <tr className="border-b border-[#142220]/8 text-[11px] font-semibold text-[#6E7F7C]">
                      <th className="py-2.5 text-start">Class</th>
                      <th className="py-2.5 text-start">Schedule</th>
                      <th className="py-2.5 text-end">Students</th>
                      <th className="py-2.5 text-end">Attendance</th>
                      <th className="py-2.5 text-end">Exams</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#142220]/6">
                    {classEvaluationRows.map((row) => (
                      <tr
                        key={row.cls.id}
                        onClick={() => onOpenClassStudents(row.cls.id)}
                        className="cursor-pointer transition-colors hover:bg-[#FAF8F3]"
                      >
                        <td className="py-3 pe-3">
                          <div className="text-[13px] font-semibold text-[#142220]">
                            {row.cls.grade} · {row.cls.section}
                          </div>
                          <div className="text-[11px] text-[#6E7F7C]">{row.teacherName}</div>
                        </td>
                        <td className="py-3 pe-3 text-[#4A5C59]">
                          <span className="inline-flex items-center gap-1.5 font-mono-num">
                            <Clock size={12} strokeWidth={1.6} className="text-[#0F766E]" />
                            {row.schedule}
                          </span>
                        </td>
                        <td className="font-mono-num py-3 text-end text-[#4A5C59]">
                          {row.studentCount}
                        </td>
                        <td className="font-mono-num py-3 text-end font-semibold text-[#064E3B]">
                          {row.attAvg}%
                        </td>
                        <td className="font-mono-num py-3 text-end font-semibold text-[#0F766E]">
                          {row.examAvg !== null ? `${row.examAvg}%` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Quiet Announcements Row */}
          <section className="fatuga-card fatuga-rise fatuga-delay-4 rounded-[18px] p-6">
            <div className="mb-3 flex items-center justify-between border-b border-[#142220]/8 pb-3">
              <h3 className="font-serif-display text-2xl font-semibold text-[#064E3B]">
                {t.home.recentHighlights}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('results')}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-[#064E3B]"
              >
                <span>{t.screens.results}</span>
                <ArrowUpRight size={14} strokeWidth={1.6} />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {announcements.map((a) => (
                <article key={a.id} className="flex flex-col gap-1">
                  <div className="text-[11px] font-medium text-[#6E7F7C]">
                    {a.date} · {a.author}
                  </div>
                  <h4 className="text-sm font-semibold text-[#142220]">{a.title}</h4>
                  <p className="text-[12.5px] leading-relaxed text-[#4A5C59]">{a.body}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : (
        /* Teacher View — Assigned classes only */
        <section className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="font-serif-display text-[28px] font-semibold text-[#064E3B]">
                {t.home.todaysClasses}
              </h3>
              <p className="mt-1 text-xs text-[#6E7F7C]">
                {`${todayAbsent} ${t.home.absentToday.toLowerCase()} · ${todayPct}% ${t.home.todaysAttendance.toLowerCase()}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#4A5C59]">
              <button
                type="button"
                onClick={() => onNavigate('teachers')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[12px] border border-[#D4A94A]/45 bg-[#FAF8F3] px-3.5 py-2 text-xs font-semibold text-[#064E3B] transition-colors hover:bg-[#F2EEE4]"
              >
                <CalendarClock size={14} strokeWidth={1.6} />
                <span>{t.teachers.timetableTab}</span>
                <span className="font-mono-num text-[#0F766E]">({teacherWeeklySlots.length})</span>
              </button>
              <div>
                <span className="font-mono-num font-semibold text-[#064E3B]">{todayPct}%</span>{' '}
                {t.home.todaysAttendance} ·{' '}
                <span className="font-mono-num font-semibold text-[#B91C1C]">{todayAbsent}</span>{' '}
                {t.home.absentToday}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {teacherClasses.map((cls) => {
              const count = students.filter((s) => s.classId === cls.id).length;
              const clsSlots = teacherWeeklySlots
                .filter((s) => s.classId === cls.id)
                .sort((a, b) => a.period - b.period);
              const firstRange = clsSlots[0] ? periodTimeMap.get(clsSlots[0].period) : undefined;
              const liveTimeLabel =
                clsSlots.length > 0 && firstRange
                  ? `${firstRange} · ${clsSlots.length}/wk`
                  : cls.shift === 'Morning'
                    ? t.home.shiftMorning
                    : t.home.shiftAfternoon;
              return (
                <div
                  key={cls.id}
                  className="fatuga-card fatuga-card-hover fatuga-rise flex flex-col justify-between gap-5 rounded-[18px] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#6E7F7C]">
                      <span>
                        {cls.level} ·{' '}
                        {cls.shift === 'Morning' ? t.home.shiftMorning : t.home.shiftAfternoon}
                      </span>
                      <span className="font-mono-num">{liveTimeLabel}</span>
                    </div>
                    <h4 className="font-serif-display mt-2.5 text-[28px] font-semibold leading-tight text-[#064E3B]">
                      {cls.grade} — {t.classes.section} {cls.section}
                    </h4>
                    <div className="mt-2 text-xs text-[#4A5C59]">
                      <span className="font-mono-num font-semibold text-[#142220]">{count}</span>{' '}
                      {t.home.studentsUnit} · {teacherMap.get(cls.teacherId)?.subject ?? 'Core'}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 border-t border-[#142220]/6 pt-4">
                    <button
                      type="button"
                      onClick={() => onTakeAttendance(cls.id)}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#064E3B] px-4 py-2.5 text-xs font-semibold text-[#FAF8F3] transition-colors hover:bg-[#0F766E]"
                    >
                      <CalendarCheck size={15} strokeWidth={1.5} />
                      <span>{t.home.openAttendance}</span>
                    </button>
                    {role === 'teacher' ? (
                      <button
                        type="button"
                        onClick={() => onOpenExams(cls.id)}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-[#D4A94A]/40 bg-[#FAF8F3] px-4 py-2.5 text-xs font-semibold text-[#064E3B] transition-colors hover:bg-[#F2EEE4]"
                      >
                        <GraduationCap size={15} strokeWidth={1.5} />
                        <span>{t.screens.exams.replace(/^\d+\.\s*/, '')}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenClassStudents(cls.id)}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-[#D4A94A]/40 bg-[#FAF8F3] px-4 py-2.5 text-xs font-semibold text-[#064E3B] transition-colors hover:bg-[#F2EEE4]"
                      >
                        <Users size={15} strokeWidth={1.5} />
                        <span>{t.home.openStudents}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
