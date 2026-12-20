import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Award, ClipboardPaste, KeyRound, Plus, Search, Users, X } from 'lucide-react';
import { computeStudentAttendanceStats } from '../../data/seedData';
import type { TranslationDict } from '../../i18n';
import type { AttendanceRecord, ClassItem, Student, Teacher } from '../../types';

interface StudentsScreenProps {
  t: TranslationDict;
  classes: ClassItem[];
  teachers: Teacher[];
  selectedClassId: string;
  onSelectClassId: (id: string) => void;
  students: Student[];
  attendance: AttendanceRecord;
  onAddStudent: (student: Omit<Student, 'id' | 'code'>) => void;
  onBulkAddStudents: (classId: string, names: string[]) => void;
  onViewStudentResults: (studentId: string) => void;
}

export function StudentsScreen({
  t,
  classes,
  teachers,
  selectedClassId,
  onSelectClassId,
  students,
  attendance,
  onAddStudent,
  onBulkAddStudents,
  onViewStudentResults,
}: StudentsScreenProps) {
  const [search, setSearch] = useState('');
  const [healthFilter, setHealthFilter] = useState<'all' | 'strong' | 'watch'>('all');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);

  // Organized registration form state
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male'>('Female');
  const [birthDate, setBirthDate] = useState('2010-05-15');
  const [formClassId, setFormClassId] = useState(selectedClassId === 'all' ? classes[0]?.id ?? 'c10a' : selectedClassId);
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('+252 61 ');

  // Paste list state
  const [pasteClassId, setPasteClassId] = useState(selectedClassId === 'all' ? classes[0]?.id ?? 'c10a' : selectedClassId);
  const [pasteText, setPasteText] = useState('');

  // Keep class selectors synced immediately when a class is added/edited/selected
  useEffect(() => {
    const preferred =
      selectedClassId !== 'all' && classes.some((c) => c.id === selectedClassId)
        ? selectedClassId
        : classes[0]?.id ?? '';
    if (!preferred) return;
    setFormClassId((curr) => (classes.some((c) => c.id === curr) && selectedClassId === 'all' ? curr : preferred));
    setPasteClassId((curr) => (classes.some((c) => c.id === curr) && selectedClassId === 'all' ? curr : preferred));
  }, [selectedClassId, classes]);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);
  const teacherMap = useMemo(() => new Map(teachers.map((tr) => [tr.id, tr])), [teachers]);

  const parsedNames = useMemo(
    () =>
      pasteText
        .split('\n')
        .map((line) => line.replace(/^[\d.\-\s•]+/, '').trim())
        .filter((line) => line.length >= 2),
    [pasteText]
  );

  // Students scoped to the selected class for health summary
  const classScopeStudents = useMemo(
    () => (selectedClassId === 'all' ? students : students.filter((s) => s.classId === selectedClassId)),
    [students, selectedClassId]
  );

  const insights = useMemo(() => {
    const total = classScopeStudents.length;
    const female = classScopeStudents.filter((s) => s.gender === 'Female').length;
    const male = total - female;
    let strong = 0;
    let watch = 0;
    let sumAtt = 0;
    classScopeStudents.forEach((st) => {
      const pct = computeStudentAttendanceStats(attendance, st.id).percent;
      sumAtt += pct;
      if (pct >= 90) strong += 1;
      else watch += 1;
    });
    const avgAtt = total > 0 ? Math.round(sumAtt / total) : 100;
    const femalePct = total > 0 ? Math.round((female / total) * 100) : 50;
    return { total, female, male, femalePct, strong, watch, avgAtt };
  }, [classScopeStudents, attendance]);

  const visibleStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return classScopeStudents.filter((st) => {
      const pct = computeStudentAttendanceStats(attendance, st.id).percent;
      if (healthFilter === 'strong' && pct < 90) return false;
      if (healthFilter === 'watch' && pct >= 90) return false;
      if (!q) return true;
      return (
        st.fullName.toLowerCase().includes(q) ||
        st.code.toLowerCase().includes(q) ||
        st.guardianName.toLowerCase().includes(q) ||
        st.guardianPhone.toLowerCase().includes(q)
      );
    });
  }, [classScopeStudents, attendance, healthFilter, search]);

  const formSelectedClass = classMap.get(formClassId);
  const formClassTeacher = formSelectedClass ? teacherMap.get(formSelectedClass.teacherId) : null;
  const formClassCount = students.filter((s) => s.classId === formClassId).length;

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    onAddStudent({
      fullName: fullName.trim(),
      gender,
      birthDate,
      classId: formClassId || classes[0].id,
      guardianName: guardianName.trim() || 'Parent / Guardian',
      guardianPhone: guardianPhone.trim() || '+252 61 000 0000',
    });
    setFullName('');
    setGuardianName('');
    setGuardianPhone('+252 61 ');
    setRegisterOpen(false);
  };

  const handleBulkSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (parsedNames.length === 0) return;
    onBulkAddStudents(pasteClassId || classes[0].id, parsedNames);
    setPasteText('');
    setPasteOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Live Roster Insights Strip */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="fatuga-card fatuga-rise fatuga-delay-1 flex flex-col justify-between gap-3 rounded-[18px] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#4A5C59]">
            <span>Gender Balance</span>
            <Users size={16} strokeWidth={1.5} className="text-[#0F766E]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-mono-num text-2xl font-semibold text-[#064E3B]">
              {insights.total}
            </span>
            <span className="text-xs text-[#6E7F7C]">
              {insights.female} {t.students.female} · {insights.male} {t.students.male}
            </span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#1E3A5F]/20">
            <div
              className="h-full bg-[#0F766E] transition-all duration-500"
              style={{ width: `${insights.femalePct}%` }}
            />
            <div
              className="h-full bg-[#D4A94A] transition-all duration-500"
              style={{ width: `${100 - insights.femalePct}%` }}
            />
          </div>
        </div>

        <div className="fatuga-card fatuga-rise fatuga-delay-2 flex flex-col justify-between gap-3 rounded-[18px] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#4A5C59]">
            <span>Attendance Health</span>
            <span className="font-mono-num text-xs font-semibold text-[#064E3B]">
              {insights.avgAtt}% avg
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 rounded-[12px] bg-[#FAF8F3] p-1">
            {(
              [
                { id: 'all', label: `All (${insights.total})` },
                { id: 'strong', label: `≥90% (${insights.strong})` },
                { id: 'watch', label: `<90% (${insights.watch})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setHealthFilter(opt.id)}
                className={`cursor-pointer whitespace-nowrap rounded-[9px] py-1.5 text-[11px] font-semibold transition-colors ${
                  healthFilter === opt.id
                    ? 'bg-[#064E3B] text-[#FAF8F3]'
                    : 'text-[#4A5C59] hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="fatuga-card fatuga-rise fatuga-delay-3 flex flex-col justify-between gap-3 rounded-[18px] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#4A5C59]">
            <span>Auto-Provisioned Logins</span>
            <KeyRound size={16} strokeWidth={1.5} className="text-[#D4A94A]" />
          </div>
          <div className="font-mono-num text-2xl font-semibold text-[#064E3B]">
            {insights.total}/{insights.total}
          </div>
          <p className="text-[11.5px] text-[#6E7F7C]">
            Every registered student receives a working 6-digit login automatically.
          </p>
        </div>
      </section>

      {/* Header Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-[#6E7F7C]">
              {t.students.classFilter}
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => {
                onSelectClassId(e.target.value);
                if (e.target.value !== 'all') {
                  setFormClassId(e.target.value);
                  setPasteClassId(e.target.value);
                }
              }}
              className="h-10 min-w-[200px] rounded-[12px] border border-[#D4A94A]/35 bg-white px-3 text-xs font-semibold text-[#064E3B] focus:border-[#0F766E] focus:outline-none"
            >
              <option value="all">{t.classes.allLevels}</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.grade} — {t.classes.section} {cls.section}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="select-none text-[11px] font-medium text-transparent" aria-hidden="true">
              Search
            </span>
            <div className="relative">
              <Search
                size={15}
                strokeWidth={1.5}
                className="pointer-events-none absolute inset-y-0 start-3 my-auto text-[#6E7F7C]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.students.searchPlaceholder}
                className="h-10 w-[260px] rounded-[12px] border border-[#142220]/12 bg-white ps-9 pe-3 text-xs text-[#142220] placeholder:text-[#6E7F7C] focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setPasteClassId(selectedClassId === 'all' ? classes[0]?.id ?? 'c10a' : selectedClassId);
              setPasteOpen(true);
            }}
            className="flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-[12px] border border-[#D4A94A]/40 bg-white px-4 text-xs font-semibold text-[#064E3B] transition-colors hover:bg-[#F2EEE4]"
          >
            <ClipboardPaste size={15} strokeWidth={1.5} />
            <span>{t.students.pasteList}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFormClassId(selectedClassId === 'all' ? classes[0]?.id ?? 'c10a' : selectedClassId);
              setRegisterOpen(true);
            }}
            className="fatuga-gold-btn flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-[12px] px-4 text-xs font-semibold transition-transform duration-150 active:scale-[0.98]"
          >
            <Plus size={15} strokeWidth={2} />
            <span>{t.students.registerStudent.replace(/^\+\s*/, '')}</span>
          </button>
        </div>
      </div>

      {/* Spreadsheet Roster Table */}
      <div className="fatuga-card fatuga-rise fatuga-delay-2 overflow-hidden rounded-[18px]">
        <div className="flex items-center justify-between border-b border-[#D4A94A]/20 bg-[#F7F4EC] px-6 py-3">
          <p className="text-xs text-[#4A5C59]">{t.students.subtitle}</p>
          <span className="font-mono-num text-xs font-semibold text-[#064E3B]">
            {visibleStudents.length} {t.classes.studentsCount}
          </span>
        </div>

        <div className="spreadsheet-scroll overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-start text-[13px]">
            <thead>
              <tr className="border-b border-[#142220]/10 bg-[#FAF8F3] text-xs font-semibold text-[#4A5C59]">
                <th className="sticky start-0 z-10 w-[260px] border-e border-[#142220]/8 bg-[#FAF8F3] px-5 py-3.5 text-start">
                  {t.students.studentName}
                </th>
                <th className="px-4 py-3.5 text-start">{t.students.idCol}</th>
                <th className="px-4 py-3.5 text-start">{t.students.gender}</th>
                <th className="px-4 py-3.5 text-start">{t.students.birthDate}</th>
                <th className="px-4 py-3.5 text-start">{t.students.classSection}</th>
                <th className="px-4 py-3.5 text-start">{t.students.guardian}</th>
                <th className="px-4 py-3.5 text-end">{t.students.attendancePct}</th>
                <th className="px-5 py-3.5 text-end">{t.students.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#142220]/6 bg-white">
              {visibleStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-14 text-center text-sm text-[#6E7F7C]">
                    {t.students.emptyState}
                  </td>
                </tr>
              ) : (
                visibleStudents.map((st) => {
                  const cls = classMap.get(st.classId);
                  const stats = computeStudentAttendanceStats(attendance, st.id);
                  return (
                    <tr key={st.id} className="group transition-colors hover:bg-[#FAF8F3]">
                      <td className="sticky start-0 z-10 border-e border-[#142220]/8 bg-white px-5 py-3 font-semibold text-[#142220] group-hover:bg-[#FAF8F3]">
                        {st.fullName}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-xs text-[#4A5C59]">{st.code}</td>
                      <td className="px-4 py-3 text-xs text-[#4A5C59]">
                        {st.gender === 'Female' ? t.students.female : t.students.male}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-xs text-[#4A5C59]">
                        {st.birthDate}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-[#064E3B]">
                        {cls ? `${cls.grade} · ${cls.section}` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs font-medium text-[#142220]">{st.guardianName}</div>
                        <div className="font-mono-num text-[11px] text-[#6E7F7C]">
                          {st.guardianPhone}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-end">
                        <div className="inline-flex items-center gap-2">
                          <div className="h-1.5 w-12 overflow-hidden rounded-full bg-[#F2EEE4]">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${stats.percent}%`,
                                backgroundColor:
                                  stats.percent >= 90
                                    ? '#064E3B'
                                    : stats.percent >= 80
                                      ? '#D4A94A'
                                      : '#B91C1C',
                              }}
                            />
                          </div>
                          <span className="font-mono-num min-w-[36px] text-xs font-semibold text-[#064E3B]">
                            {stats.percent}%
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-end">
                        <button
                          type="button"
                          onClick={() => onViewStudentResults(st.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[#D4A94A]/35 bg-[#FAF8F3] px-3 py-1.5 text-xs font-medium text-[#064E3B] transition-colors hover:bg-[#064E3B] hover:text-[#FAF8F3]"
                        >
                          <Award size={13} strokeWidth={1.6} />
                          <span>{t.students.viewResults}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Organized 3-Section Register Student Side Panel */}
      {registerOpen && (
        <div className="fatuga-fade-in fixed inset-0 z-40 flex justify-end bg-[#071C19]/45 backdrop-blur-[3px]">
          <button
            type="button"
            aria-label={t.classes.cancel}
            onClick={() => setRegisterOpen(false)}
            className="flex-1 cursor-default"
          />
          <aside className="fatuga-drawer-in flex h-full w-full max-w-[480px] flex-col justify-between border-s border-[#D4A94A]/35 bg-[#FAF8F3] p-7 shadow-2xl">
            <div className="overflow-y-auto pe-1">
              <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
                <div>
                  <h2 className="font-serif-display text-[28px] font-semibold leading-none text-[#064E3B]">
                    {t.students.formTitle}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#6E7F7C]">
                    Complete the 3 sections below to enroll and generate login credentials.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRegisterOpen(false)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              <form
                id="register-student-form"
                onSubmit={handleRegister}
                className="mt-6 flex flex-col gap-6"
              >
                {/* Section 01: Student Identity */}
                <section className="flex flex-col gap-3.5 rounded-[16px] border border-[#D4A94A]/22 bg-white p-4">
                  <div className="flex items-center gap-2 border-b border-[#142220]/6 pb-2">
                    <span className="font-mono-num text-[11px] font-semibold text-[#D4A94A]">
                      01
                    </span>
                    <span className="text-xs font-semibold text-[#064E3B]">Student Identity</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.students.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Naima Abdi Yusuf"
                      className="h-11 rounded-[12px] border border-[#142220]/14 bg-[#FAF8F3] px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-[#4A5C59]">
                        {t.students.gender}
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(['Female', 'Male'] as const).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setGender(g)}
                            className={`h-10 cursor-pointer rounded-[10px] border text-xs font-semibold transition-colors ${
                              gender === g
                                ? 'border-[#064E3B] bg-[#064E3B] text-[#FAF8F3]'
                                : 'border-[#142220]/12 bg-[#FAF8F3] text-[#4A5C59] hover:bg-[#F2EEE4]'
                            }`}
                          >
                            {g === 'Female' ? t.students.female : t.students.male}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-[#4A5C59]">
                        {t.students.birthDate}
                      </label>
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="font-mono-num h-10 rounded-[10px] border border-[#142220]/14 bg-[#FAF8F3] px-3 text-xs text-[#142220] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </section>

                {/* Section 02: Class Placement */}
                <section className="flex flex-col gap-3.5 rounded-[16px] border border-[#D4A94A]/22 bg-white p-4">
                  <div className="flex items-center gap-2 border-b border-[#142220]/6 pb-2">
                    <span className="font-mono-num text-[11px] font-semibold text-[#D4A94A]">
                      02
                    </span>
                    <span className="text-xs font-semibold text-[#064E3B]">Class Placement</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.students.classSection}
                    </label>
                    <select
                      value={formClassId}
                      onChange={(e) => setFormClassId(e.target.value)}
                      className="h-11 rounded-[12px] border border-[#142220]/14 bg-[#FAF8F3] px-3 text-sm font-medium text-[#142220] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    >
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.grade} — {t.classes.section} {cls.section} ({cls.shift})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between rounded-[11px] bg-[#FAF8F3] px-3.5 py-2.5 text-xs text-[#4A5C59]">
                    <span>
                      Teacher:{' '}
                      <strong className="font-semibold text-[#064E3B]">
                        {formClassTeacher?.name ?? '—'}
                      </strong>
                    </span>
                    <span className="font-mono-num text-[#6E7F7C]">
                      {formClassCount} enrolled
                    </span>
                  </div>
                </section>

                {/* Section 03: Guardian Contact */}
                <section className="flex flex-col gap-3.5 rounded-[16px] border border-[#D4A94A]/22 bg-white p-4">
                  <div className="flex items-center gap-2 border-b border-[#142220]/6 pb-2">
                    <span className="font-mono-num text-[11px] font-semibold text-[#D4A94A]">
                      03
                    </span>
                    <span className="text-xs font-semibold text-[#064E3B]">Guardian Contact</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.students.guardianName}
                    </label>
                    <input
                      type="text"
                      required
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="e.g. Abdi Yusuf Warsame"
                      className="h-11 rounded-[12px] border border-[#142220]/14 bg-[#FAF8F3] px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#4A5C59]">
                      {t.students.guardianPhone}
                    </label>
                    <input
                      type="tel"
                      required
                      value={guardianPhone}
                      onChange={(e) => setGuardianPhone(e.target.value)}
                      className="font-mono-num h-11 rounded-[12px] border border-[#142220]/14 bg-[#FAF8F3] px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </div>
                </section>

                {/* Auto-login note */}
                <div className="flex items-start gap-2.5 rounded-[14px] border border-[#0F766E]/25 bg-[#E6F4EE] px-4 py-3 text-xs leading-relaxed text-[#064E3B]">
                  <KeyRound size={15} strokeWidth={1.6} className="mt-0.5 shrink-0" />
                  <span>
                    A unique 6-digit <strong>username</strong> and <strong>password</strong> will be
                    automatically generated in <strong>8. Accounts &amp; Logins</strong>.
                  </span>
                </div>
              </form>
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-[#D4A94A]/25 pt-4">
              <button
                type="button"
                onClick={() => setRegisterOpen(false)}
                className="h-11 flex-1 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white text-xs font-semibold text-[#4A5C59] hover:bg-[#F2EEE4]"
              >
                {t.classes.cancel}
              </button>
              <button
                type="submit"
                form="register-student-form"
                className="fatuga-gold-btn h-11 flex-1 cursor-pointer rounded-[12px] text-xs font-semibold"
              >
                {t.students.saveStudent}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Paste a List of Names Modal */}
      {pasteOpen && (
        <div className="fatuga-fade-in fixed inset-0 z-40 flex items-center justify-center bg-[#071C19]/45 p-6 backdrop-blur-[3px]">
          <div className="fatuga-card fatuga-rise w-full max-w-[520px] rounded-[20px] bg-[#FAF8F3] p-7">
            <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
              <h2 className="font-serif-display text-[26px] font-semibold text-[#064E3B]">
                {t.students.pasteTitle}
              </h2>
              <button
                type="button"
                onClick={() => setPasteOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleBulkSubmit} className="mt-5 flex flex-col gap-4">
              <p className="text-xs leading-relaxed text-[#4A5C59]">{t.students.pasteHint}</p>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">
                  {t.students.classSection}
                </label>
                <select
                  value={pasteClassId}
                  onChange={(e) => setPasteClassId(e.target.value)}
                  className="h-10 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-xs font-semibold text-[#064E3B] focus:border-[#0F766E] focus:outline-none"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.grade} — {t.classes.section} {cls.section}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={7}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={t.students.pastePlaceholder}
                className="rounded-[14px] border border-[#142220]/14 bg-white p-3.5 text-sm leading-relaxed text-[#142220] placeholder:text-[#6E7F7C]/65 focus:border-[#0F766E] focus:outline-none"
              />

              <div className="flex items-center justify-between pt-2">
                <span className="font-mono-num text-xs font-medium text-[#0F766E]">
                  {parsedNames.length} {t.students.detectedCount}
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPasteOpen(false)}
                    className="h-10 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white px-4 text-xs font-semibold text-[#4A5C59] hover:bg-[#F2EEE4]"
                  >
                    {t.classes.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={parsedNames.length === 0}
                    className="fatuga-gold-btn h-10 cursor-pointer rounded-[12px] px-5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {t.students.addNames}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
