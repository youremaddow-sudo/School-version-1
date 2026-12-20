import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  BarChart3,
  Pencil,
  PieChart as PieChartIcon,
  Plus,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WEEKS, computeStudentAttendanceStats } from '../../data/seedData';
import type { TranslationDict } from '../../i18n';
import type {
  AttendanceRecord,
  ClassItem,
  ClassLevel,
  ExamSheet,
  ShiftType,
  Student,
  Teacher,
} from '../../types';

interface ClassesScreenProps {
  t: TranslationDict;
  classes: ClassItem[];
  teachers: Teacher[];
  students: Student[];
  attendance: AttendanceRecord;
  exams: ExamSheet[];
  onAddClass: (newClass: Omit<ClassItem, 'id'>) => void;
  onUpdateClass: (updatedClass: ClassItem) => void;
  onDeleteClass: (classId: string) => void;
  onSelectClass: (classId: string) => void;
}

export function ClassesScreen({
  t,
  classes,
  teachers,
  students,
  attendance,
  exams,
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onSelectClass,
}: ClassesScreenProps) {
  const [levelFilter, setLevelFilter] = useState<'all' | ClassLevel>('all');
  const [chartMode, setChartMode] = useState<'comparison' | 'trend' | 'health'>('comparison');
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [level, setLevel] = useState<ClassLevel>('Secondary');
  const [grade, setGrade] = useState('Grade 9');
  const [section, setSection] = useState('A');
  const [shift, setShift] = useState<ShiftType>('Morning');
  const [teacherId, setTeacherId] = useState(teachers[0]?.id ?? '');

  const teacherMap = useMemo(() => new Map(teachers.map((tr) => [tr.id, tr])), [teachers]);

  const filtered = levelFilter === 'all' ? classes : classes.filter((c) => c.level === levelFilter);

  // Per-class metrics (live attendance %, W1–W4 trend, exam avg, engagement label)
  const classMetrics = useMemo(() => {
    const map = new Map<
      string,
      {
        count: number;
        attPct: number;
        examAvg: number | null;
        absentCount: number;
        lateCount: number;
        weekly: { label: string; pct: number }[];
        rating: 'Excellent' | 'Good' | 'Needs follow-up';
        score: number;
      }
    >();

    classes.forEach((cls) => {
      const clsStudents = students.filter((s) => s.classId === cls.id);
      let absentCount = 0;
      let lateCount = 0;
      let sumPct = 0;

      clsStudents.forEach((st) => {
        const stat = computeStudentAttendanceStats(attendance, st.id);
        sumPct += stat.percent;
        absentCount += stat.absentCount;
        lateCount += stat.lateCount;
      });
      const attPct = clsStudents.length > 0 ? Math.round(sumPct / clsStudents.length) : 100;

      const weekly = WEEKS.map((w) => {
        if (clsStudents.length === 0) return { label: w.label.replace('Week ', 'W'), pct: 0 };
        const wSum = clsStudents.reduce(
          (acc, st) => acc + computeStudentAttendanceStats(attendance, st.id, w.id).percent,
          0
        );
        return {
          label: w.label.replace('Week ', 'W'),
          pct: Math.round(wSum / clsStudents.length),
        };
      });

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
      const rating: 'Excellent' | 'Good' | 'Needs follow-up' =
        attPct >= 93 ? 'Excellent' : attPct >= 85 ? 'Good' : 'Needs follow-up';
      const score = examAvg !== null ? Math.round(attPct * 0.6 + examAvg * 0.4) : attPct;

      map.set(cls.id, {
        count: clsStudents.length,
        attPct,
        examAvg,
        absentCount,
        lateCount,
        weekly,
        rating,
        score,
      });
    });

    return map;
  }, [classes, students, attendance, exams]);

  const comparisonData = useMemo(
    () =>
      filtered.map((cls) => {
        const m = classMetrics.get(cls.id);
        return {
          classId: cls.id,
          name: `${cls.grade.replace('Grade ', 'G')} ${cls.section}`,
          fullName: `${cls.grade} · ${cls.section}`,
          Attendance: m?.attPct ?? 0,
          Exams: m?.examAvg ?? 0,
          Score: m?.score ?? 0,
          students: m?.count ?? 0,
          rating: m?.rating ?? 'Good',
        };
      }),
    [filtered, classMetrics]
  );

  // Executive KPI summary for filtered classes
  const summaryStats = useMemo(() => {
    if (filtered.length === 0) {
      return { avgAtt: 0, avgExam: 0, topClass: null as ClassItem | null, topScore: 0, followUp: 0 };
    }
    let attSum = 0;
    let examSum = 0;
    let examCount = 0;
    let followUp = 0;
    let topClass: ClassItem | null = null;
    let topScore = -1;

    filtered.forEach((cls) => {
      const m = classMetrics.get(cls.id);
      if (!m) return;
      attSum += m.attPct;
      if (m.examAvg !== null) {
        examSum += m.examAvg;
        examCount += 1;
      }
      if (m.rating === 'Needs follow-up') followUp += 1;
      if (m.score > topScore) {
        topScore = m.score;
        topClass = cls;
      }
    });

    return {
      avgAtt: Math.round(attSum / filtered.length),
      avgExam: examCount > 0 ? Math.round(examSum / examCount) : 0,
      topClass,
      topScore: Math.max(0, topScore),
      followUp,
    };
  }, [filtered, classMetrics]);

  // Multi-class weekly attendance trend data (top 5 filtered classes)
  const trendClasses = useMemo(() => filtered.slice(0, 5), [filtered]);
  const trendPalette = ['#064E3B', '#0F766E', '#D4A94A', '#1E3A5F', '#9A6B2F'];
  const weeklyTrendData = useMemo(() => {
    return WEEKS.map((w, wIdx) => {
      const row: Record<string, string | number> = { week: w.label.replace('Week ', 'W') };
      trendClasses.forEach((cls) => {
        const m = classMetrics.get(cls.id);
        row[cls.id] = m?.weekly[wIdx]?.pct ?? 0;
      });
      return row;
    });
  }, [trendClasses, classMetrics]);

  // Health tier donut + leaderboard ranking
  const healthSlices = useMemo(() => {
    let exc = 0;
    let good = 0;
    let low = 0;
    filtered.forEach((cls) => {
      const r = classMetrics.get(cls.id)?.rating;
      if (r === 'Excellent') exc += 1;
      else if (r === 'Good') good += 1;
      else low += 1;
    });
    return [
      { name: t.classes.ratingExcellent, value: exc, color: '#064E3B' },
      { name: t.classes.ratingGood, value: good, color: '#D4A94A' },
      { name: t.classes.needsFollowUp, value: low, color: '#B91C1C' },
    ].filter((s) => s.value > 0);
  }, [filtered, classMetrics, t]);

  const rankedClasses = useMemo(
    () =>
      filtered
        .slice()
        .sort((a, b) => (classMetrics.get(b.id)?.score ?? 0) - (classMetrics.get(a.id)?.score ?? 0)),
    [filtered, classMetrics]
  );

  // Group classes by grade preserving logical order
  const gradeOrder: string[] = [];
  const grouped = new Map<string, ClassItem[]>();
  for (const cls of filtered) {
    if (!grouped.has(cls.grade)) {
      grouped.set(cls.grade, []);
      gradeOrder.push(cls.grade);
    }
    grouped.get(cls.grade)!.push(cls);
  }

  const openAddPanel = () => {
    setEditingClass(null);
    setConfirmDelete(false);
    setLevel('Secondary');
    setGrade('Grade 11');
    setSection('A');
    setShift('Morning');
    setTeacherId(teachers[0]?.id ?? '');
    setPanelOpen(true);
  };

  const openEditPanel = (cls: ClassItem) => {
    setEditingClass(cls);
    setConfirmDelete(false);
    setLevel(cls.level);
    setGrade(cls.grade);
    setSection(cls.section);
    setShift(cls.shift);
    setTeacherId(cls.teacherId);
    setPanelOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!grade.trim() || !teacherId) return;
    if (editingClass) {
      onUpdateClass({
        ...editingClass,
        level,
        grade: grade.trim(),
        section: section.trim().toUpperCase(),
        shift,
        teacherId,
      });
    } else {
      onAddClass({
        level,
        grade: grade.trim(),
        section: section.trim().toUpperCase(),
        shift,
        teacherId,
      });
    }
    setPanelOpen(false);
    setEditingClass(null);
    setConfirmDelete(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[13.5px] text-[#4A5C59]">{t.classes.subtitle}</p>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-[14px] border border-[#D4A94A]/25 bg-white p-1">
            {(['all', 'KG', 'Primary', 'Secondary'] as const).map((lv) => {
              const active = levelFilter === lv;
              const label =
                lv === 'all'
                  ? t.classes.allLevels
                  : lv === 'KG'
                    ? t.classes.kg
                    : lv === 'Primary'
                      ? t.classes.primary
                      : t.classes.secondary;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevelFilter(lv)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors ${
                    active ? 'bg-[#064E3B] text-[#FAF8F3]' : 'text-[#4A5C59] hover:bg-[#F2EEE4]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={openAddPanel}
            className="fatuga-gold-btn flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-[14px] px-5 py-2.5 text-xs font-semibold transition-transform duration-150 active:scale-[0.98]"
          >
            <Plus size={15} strokeWidth={2} />
            <span>{t.classes.addClass.replace(/^\+\s*/, '')}</span>
          </button>
        </div>
      </div>

      {/* Upgraded Class Engagement & Evaluation Visual Suite */}
      <section className="fatuga-card fatuga-rise overflow-hidden rounded-[20px] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#142220]/8 pb-4">
          <div>
            <h2 className="font-serif-display text-[28px] font-semibold leading-tight text-[#064E3B]">
              {t.classes.engagementTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#6E7F7C]">{t.classes.engagementSubtitle}</p>
          </div>

          {/* Interactive Chart Mode Switcher */}
          <div className="inline-flex items-center gap-1 rounded-[14px] border border-[#D4A94A]/30 bg-[#FAF8F3] p-1">
            {([
              { id: 'comparison', label: t.classes.tabComparison, icon: BarChart3 },
              { id: 'trend', label: t.classes.tabTrend, icon: TrendingUp },
              { id: 'health', label: t.classes.tabHealth, icon: PieChartIcon },
            ] as const).map((tab) => {
              const Icon = tab.icon;
              const active = chartMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChartMode(tab.id)}
                  className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-[0.97] ${
                    active
                      ? 'bg-[#064E3B] text-[#FAF8F3] shadow-sm'
                      : 'text-[#4A5C59] hover:bg-white hover:text-[#064E3B]'
                  }`}
                >
                  <Icon size={13} strokeWidth={1.7} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Executive Mini Summary Strip */}
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-[14px] border border-[#064E3B]/10 bg-[#FAF8F3] p-3.5 transition-transform duration-200 hover:-translate-y-0.5">
            <div className="text-[11px] font-medium text-[#6E7F7C]">{t.classes.avgAttendance}</div>
            <div className="font-mono-num mt-1 text-2xl font-semibold text-[#064E3B]">
              {summaryStats.avgAtt}%
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E2D5]">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${summaryStats.avgAtt}%`,
                  background: 'linear-gradient(90deg, #064E3B 0%, #0F766E 100%)',
                }}
              />
            </div>
          </div>

          <div className="rounded-[14px] border border-[#D4A94A]/25 bg-[#FAF8F3] p-3.5 transition-transform duration-200 hover:-translate-y-0.5">
            <div className="text-[11px] font-medium text-[#6E7F7C]">{t.classes.avgExams}</div>
            <div className="font-mono-num mt-1 text-2xl font-semibold text-[#92400E]">
              {summaryStats.avgExam}%
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E2D5]">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${summaryStats.avgExam}%`,
                  background: 'linear-gradient(90deg, #D4A94A 0%, #B48322 100%)',
                }}
              />
            </div>
          </div>

          <div className="rounded-[14px] border border-[#D4A94A]/35 bg-gradient-to-br from-[#064E3B] to-[#0F766E] p-3.5 text-[#FAF8F3] transition-transform duration-200 hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#E6C675]">
              <span>{t.classes.topClass}</span>
              <Award size={13} strokeWidth={1.7} />
            </div>
            <div className="font-serif-display mt-1 truncate text-xl font-semibold">
              {summaryStats.topClass
                ? `${summaryStats.topClass.grade} · ${summaryStats.topClass.section}`
                : '—'}
            </div>
            <div className="font-mono-num mt-0.5 text-[11px] text-[#FAF8F3]/80">
              {summaryStats.topScore}% {t.classes.engagementScore}
            </div>
          </div>

          <div className="rounded-[14px] border border-[#142220]/10 bg-[#FAF8F3] p-3.5 transition-transform duration-200 hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6E7F7C]">
              <span>{t.classes.needsFollowUp}</span>
              <AlertCircle
                size={13}
                strokeWidth={1.7}
                className={summaryStats.followUp > 0 ? 'text-[#B91C1C]' : 'text-[#065F46]'}
              />
            </div>
            <div
              className={`font-mono-num mt-1 text-2xl font-semibold ${
                summaryStats.followUp > 0 ? 'text-[#B91C1C]' : 'text-[#065F46]'
              }`}
            >
              {summaryStats.followUp}
            </div>
            <div className="mt-1 text-[11px] text-[#6E7F7C]">
              {summaryStats.followUp === 0 ? t.classes.ratingExcellent : t.classes.targetLine}
            </div>
          </div>
        </div>

        {/* Dynamic Chart Body (keyed so tab switch smoothly zooms/rises) */}
        <div key={chartMode} className="fatuga-screen-enter">
          {chartMode === 'comparison' && (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5C59]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#064E3B]" aria-hidden="true" />
                    {t.classes.avgAttendance} %
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D4A94A]" aria-hidden="true" />
                    {t.classes.avgExams} %
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 rounded-full bg-[#1E3A5F]" aria-hidden="true" />
                    {t.classes.engagementScore} %
                  </span>
                </div>
                <span className="font-mono-num text-[11px] text-[#6E7F7C]">
                  {t.classes.targetLine}
                </span>
              </div>

              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={comparisonData}
                    margin={{ top: 12, right: 16, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="fatugaClassAttGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0F766E" />
                        <stop offset="100%" stopColor="#064E3B" />
                      </linearGradient>
                      <linearGradient id="fatugaClassExamGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E6C675" />
                        <stop offset="100%" stopColor="#C19130" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(20,34,32,0.06)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#4A5C59', fontSize: 12, fontWeight: 500 }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fill: '#6E7F7C', fontSize: 11 }}
                    />
                    <ReferenceLine
                      y={85}
                      stroke="#D4A94A"
                      strokeDasharray="5 5"
                      strokeOpacity={0.7}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(212,169,74,0.08)' }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const row = payload[0].payload as (typeof comparisonData)[number];
                        return (
                          <div className="rounded-[14px] border border-[#D4A94A]/50 bg-[#064E3B]/95 px-4 py-3 text-xs text-[#FAF8F3] shadow-xl backdrop-blur-md">
                            <div className="font-serif-display text-base font-semibold text-[#E6C675]">
                              {row.fullName}
                            </div>
                            <div className="mt-1.5 flex flex-col gap-1 font-mono-num text-[11.5px]">
                              <div className="flex items-center justify-between gap-5">
                                <span className="text-[#FAF8F3]/75">{t.classes.avgAttendance}</span>
                                <span className="font-semibold text-[#6EE7B7]">{row.Attendance}%</span>
                              </div>
                              <div className="flex items-center justify-between gap-5">
                                <span className="text-[#FAF8F3]/75">{t.classes.avgExams}</span>
                                <span className="font-semibold text-[#E6C675]">{row.Exams}%</span>
                              </div>
                              <div className="mt-1 flex items-center justify-between gap-5 border-t border-white/15 pt-1">
                                <span className="text-[#FAF8F3]/85">{t.classes.engagementScore}</span>
                                <span className="font-semibold text-white">{row.Score}%</span>
                              </div>
                              <div className="text-[10.5px] text-[#FAF8F3]/65">
                                {row.students} {t.classes.studentsCount}
                              </div>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Bar
                      dataKey="Attendance"
                      fill="url(#fatugaClassAttGrad)"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={28}
                      isAnimationActive
                      animationDuration={800}
                    />
                    <Bar
                      dataKey="Exams"
                      fill="url(#fatugaClassExamGrad)"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={28}
                      isAnimationActive
                      animationDuration={950}
                    />
                    <Line
                      type="monotone"
                      dataKey="Score"
                      stroke="#1E3A5F"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#FAF8F3', stroke: '#1E3A5F', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#D4A94A', stroke: '#064E3B', strokeWidth: 2 }}
                      isAnimationActive
                      animationDuration={1100}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {chartMode === 'trend' && (
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-[#4A5C59]">
                {trendClasses.map((cls, idx) => (
                  <span key={cls.id} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: trendPalette[idx % trendPalette.length] }}
                      aria-hidden="true"
                    />
                    {cls.grade.replace('Grade ', 'G')} {cls.section}
                  </span>
                ))}
              </div>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={weeklyTrendData}
                    margin={{ top: 12, right: 16, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(20,34,32,0.06)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="week"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#4A5C59', fontSize: 12, fontWeight: 500 }}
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
                      formatter={(val, name) => {
                        const cls = classes.find((c) => c.id === name);
                        return [`${String(val)}%`, cls ? `${cls.grade} ${cls.section}` : String(name)];
                      }}
                    />
                    {trendClasses.map((cls, idx) => {
                      const color = trendPalette[idx % trendPalette.length];
                      return (
                        <Area
                          key={cls.id}
                          type="monotone"
                          dataKey={cls.id}
                          stroke={color}
                          strokeWidth={2.2}
                          fill={color}
                          fillOpacity={0.07}
                          activeDot={{ r: 5, fill: '#D4A94A', stroke: color, strokeWidth: 2 }}
                          isAnimationActive
                          animationDuration={850}
                        />
                      );
                    })}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {chartMode === 'health' && (
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="flex flex-col items-center gap-3 lg:col-span-4">
                <div className="relative h-[210px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={healthSlices}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={4}
                        isAnimationActive
                        animationDuration={850}
                      >
                        {healthSlices.map((s) => (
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
                    <span className="font-mono-num text-3xl font-semibold text-[#064E3B]">
                      {filtered.length}
                    </span>
                    <span className="text-[11px] text-[#6E7F7C]">{t.home.totalClasses}</span>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-3 text-xs">
                  {healthSlices.map((s) => (
                    <span key={s.name} className="inline-flex items-center gap-1.5 text-[#4A5C59]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      <span>{s.name}</span>
                      <span className="font-mono-num font-semibold text-[#142220]">{s.value}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 lg:col-span-8">
                {rankedClasses.map((cls, rankIdx) => {
                  const m = classMetrics.get(cls.id);
                  const score = m?.score ?? 0;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => onSelectClass(cls.id)}
                      style={{ animationDelay: `${rankIdx * 45}ms` }}
                      className="fatuga-card-pop group flex cursor-pointer items-center gap-4 rounded-[14px] border border-[#142220]/8 bg-[#FAF8F3] px-4 py-3 text-start transition-all duration-200 hover:border-[#D4A94A]/50 hover:bg-white hover:shadow-sm"
                    >
                      <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#064E3B]/10 text-xs font-semibold text-[#064E3B]">
                        {rankIdx + 1}
                      </span>
                      <div className="min-w-[115px]">
                        <div className="text-xs font-semibold text-[#064E3B]">
                          {cls.grade} · {cls.section}
                        </div>
                        <div className="text-[10.5px] text-[#6E7F7C]">
                          {m?.count ?? 0} {t.classes.studentsCount}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAE4D7]">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${Math.max(8, score)}%`,
                              background:
                                rankIdx === 0
                                  ? 'linear-gradient(90deg, #064E3B 0%, #0F766E 50%, #D4A94A 100%)'
                                  : 'linear-gradient(90deg, #064E3B 0%, #0F766E 100%)',
                            }}
                          />
                        </div>
                      </div>
                      <div className="font-mono-num text-end text-xs">
                        <div className="font-semibold text-[#064E3B]">{score}%</div>
                        <div className="text-[10px] text-[#6E7F7C]">
                          {m?.attPct ?? 0}% / {m?.examAvg ?? 0}%
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Grouped by Grade with Per-Class Mini Sparklines & Ratings */}
      <div className="flex flex-col gap-7">
        {gradeOrder.map((gradeName) => {
          const items = grouped.get(gradeName) ?? [];
          return (
            <section key={gradeName} className="flex flex-col gap-3.5">
              <div className="flex items-baseline gap-3 border-b border-[#D4A94A]/28 pb-2.5">
                <h2 className="font-serif-display text-[26px] font-semibold text-[#064E3B]">
                  {gradeName}
                </h2>
                <span className="text-xs text-[#6E7F7C]">
                  {items[0].level} · {items.length} {t.classes.section.toLowerCase()}
                  {items.length > 1 ? 's' : ''}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {items
                  .slice()
                  .sort((a, b) => a.section.localeCompare(b.section))
                  .map((cls, cardIdx) => {
                    const m = classMetrics.get(cls.id);
                    const teacher = teacherMap.get(cls.teacherId);
                    const attPct = m?.attPct ?? 100;
                    const ringRadius = 17;
                    const ringCirc = 2 * Math.PI * ringRadius;
                    const ringOffset = ringCirc - (attPct / 100) * ringCirc;
                    const ratingLabel =
                      m?.rating === 'Excellent'
                        ? t.classes.ratingExcellent
                        : m?.rating === 'Good'
                          ? t.classes.ratingGood
                          : t.classes.needsFollowUp;
                    const ratingColor =
                      m?.rating === 'Excellent'
                        ? 'text-[#065F46]'
                        : m?.rating === 'Good'
                          ? 'text-[#92400E]'
                          : 'text-[#991B1B]';

                    return (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => onSelectClass(cls.id)}
                        style={{ animationDelay: `${Math.min(cardIdx * 70, 420)}ms` }}
                        className="fatuga-card fatuga-card-hover fatuga-card-pop group flex cursor-pointer flex-col justify-between gap-4 rounded-[18px] p-6 text-start"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs text-[#6E7F7C]">
                            <span>
                              {cls.shift === 'Morning' ? t.classes.morning : t.classes.afternoon}
                              {' · '}
                              <span className={`font-semibold ${ratingColor}`}>{ratingLabel}</span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span
                                role="button"
                                tabIndex={0}
                                aria-label={`Edit ${cls.grade} ${cls.section}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditPanel(cls);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    openEditPanel(cls);
                                  }
                                }}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] border border-transparent text-[#4A5C59] transition-colors hover:border-[#D4A94A]/40 hover:bg-[#FAF8F3] hover:text-[#064E3B]"
                              >
                                <Pencil size={13} strokeWidth={1.6} />
                              </span>
                              <ArrowUpRight
                                size={16}
                                strokeWidth={1.5}
                                className="text-[#0F766E] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                              />
                            </div>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-3">
                            <div>
                              <div className="font-serif-display text-[30px] font-semibold leading-none text-[#064E3B]">
                                {cls.grade} · {cls.section}
                              </div>
                              <div className="mt-2 text-xs text-[#4A5C59]">
                                {teacher?.name ?? '—'}
                              </div>
                            </div>

                            {/* Crisp Circular Attendance Ring */}
                            <div className="relative h-11 w-11 shrink-0">
                              <svg className="h-11 w-11 -rotate-90" viewBox="0 0 42 42">
                                <circle
                                  cx="21"
                                  cy="21"
                                  r={ringRadius}
                                  fill="none"
                                  stroke="#EAE4D7"
                                  strokeWidth="3.5"
                                />
                                <circle
                                  cx="21"
                                  cy="21"
                                  r={ringRadius}
                                  fill="none"
                                  stroke={
                                    m?.rating === 'Needs follow-up'
                                      ? '#B91C1C'
                                      : m?.rating === 'Good'
                                        ? '#D4A94A'
                                        : '#064E3B'
                                  }
                                  strokeWidth="3.5"
                                  strokeLinecap="round"
                                  strokeDasharray={ringCirc}
                                  strokeDashoffset={ringOffset}
                                  className="transition-all duration-700"
                                />
                              </svg>
                              <span className="font-mono-num absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-[#064E3B]">
                                {attPct}%
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Live Weekly Attendance Spark-bars (W1–W4) */}
                        <div className="rounded-[12px] bg-[#FAF8F3] p-3">
                          <div className="mb-2 flex items-center justify-between text-[11px]">
                            <span className="font-medium text-[#4A5C59]">
                              {t.classes.attendanceTrend}
                            </span>
                            <span className="font-mono-num font-semibold text-[#064E3B]">
                              {attPct}%
                              {m?.examAvg !== null && m?.examAvg !== undefined
                                ? ` · ${t.classes.engagementScore} ${m.score}%`
                                : ''}
                            </span>
                          </div>

                          <div className="flex h-11 items-end gap-2">
                            {(m?.weekly ?? []).map((wk) => (
                              <div key={wk.label} className="flex flex-1 flex-col items-center gap-1">
                                <div className="flex h-7 w-full items-end overflow-hidden rounded-[6px] bg-[#EAE4D7]">
                                  <div
                                    className="w-full rounded-[6px] transition-all duration-500"
                                    style={{
                                      height: `${Math.max(12, wk.pct)}%`,
                                      background:
                                        'linear-gradient(180deg, #D4A94A 0%, #0F766E 45%, #064E3B 100%)',
                                    }}
                                  />
                                </div>
                                <span className="font-mono-num text-[9.5px] text-[#6E7F7C]">
                                  {wk.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-[#142220]/6 pt-3.5 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#4A5C59]">
                            <Users size={14} strokeWidth={1.5} className="text-[#0F766E]" />
                            <span className="font-mono-num font-semibold text-[#142220]">
                              {m?.count ?? 0}
                            </span>{' '}
                            {t.classes.studentsCount}
                          </span>
                          <span className="font-mono-num text-[11px] text-[#6E7F7C]">
                            {m?.absentCount ?? 0} absent · {m?.lateCount ?? 0} late
                          </span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Add Class Side Panel */}
      {panelOpen && (
        <div className="fatuga-fade-in fixed inset-0 z-40 flex justify-end bg-[#071C19]/45 backdrop-blur-[3px]">
          <button
            type="button"
            aria-label={t.classes.cancel}
            onClick={() => setPanelOpen(false)}
            className="flex-1 cursor-default"
          />
          <aside className="fatuga-drawer-in flex h-full w-full max-w-[420px] flex-col justify-between border-s border-[#D4A94A]/35 bg-[#FAF8F3] p-7 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
                <h2 className="font-serif-display text-[28px] font-semibold text-[#064E3B]">
                  {editingClass ? `${editingClass.grade} · ${editingClass.section}` : t.classes.panelTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label={t.classes.cancel}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              <form id="add-class-form" onSubmit={handleSave} className="mt-6 flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">{t.classes.level}</label>
                  <select
                    value={level}
                    onChange={(e) => {
                      const next = e.target.value as ClassLevel;
                      setLevel(next);
                      setGrade(
                        next === 'KG' ? 'KG 2' : next === 'Primary' ? 'Grade 5' : 'Grade 11'
                      );
                    }}
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  >
                    <option value="KG">{t.classes.kg}</option>
                    <option value="Primary">{t.classes.primary}</option>
                    <option value="Secondary">{t.classes.secondary}</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">{t.classes.grade}</label>
                    <input
                      type="text"
                      required
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.classes.section}
                    </label>
                    <select
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">{t.classes.shift}</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['Morning', 'Afternoon'] as const).map((sh) => (
                      <button
                        key={sh}
                        type="button"
                        onClick={() => setShift(sh)}
                        className={`h-11 cursor-pointer rounded-[12px] border text-xs font-semibold transition-colors ${
                          shift === sh
                            ? 'border-[#064E3B] bg-[#064E3B] text-[#FAF8F3]'
                            : 'border-[#142220]/14 bg-white text-[#4A5C59] hover:bg-[#F2EEE4]'
                        }`}
                      >
                        {sh === 'Morning' ? t.classes.morning : t.classes.afternoon}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A5C59]">
                    {t.classes.teacher}
                  </label>
                  <select
                    value={teacherId}
                    onChange={(e) => setTeacherId(e.target.value)}
                    className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                  >
                    {teachers.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.name} ({tr.subject})
                      </option>
                    ))}
                  </select>
                </div>
              </form>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#D4A94A]/25 pt-5">
              {editingClass && (
                <div className="flex items-center justify-between">
                  {confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteClass(editingClass.id);
                        setPanelOpen(false);
                        setEditingClass(null);
                        setConfirmDelete(false);
                      }}
                      className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#991B1B] px-3 text-xs font-semibold text-white"
                    >
                      <Trash2 size={13} strokeWidth={1.7} />
                      <span>{t.reminders.confirmDelete}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={students.some((s) => s.classId === editingClass.id)}
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-2 text-xs font-medium text-[#991B1B] hover:bg-[#FDECEC] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Trash2 size={13} strokeWidth={1.6} />
                      <span>
                        {t.reminders.deleteReminder}
                        {students.some((s) => s.classId === editingClass.id)
                          ? ` (${students.filter((s) => s.classId === editingClass.id).length} ${t.classes.studentsCount})`
                          : ''}
                      </span>
                    </button>
                  )}
                </div>
              )}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="h-11 flex-1 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white text-xs font-semibold text-[#4A5C59] hover:bg-[#F2EEE4]"
                >
                  {t.classes.cancel}
                </button>
                <button
                  type="submit"
                  form="add-class-form"
                  className="fatuga-gold-btn h-11 flex-1 cursor-pointer rounded-[12px] text-xs font-semibold"
                >
                  {t.classes.saveClass}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
