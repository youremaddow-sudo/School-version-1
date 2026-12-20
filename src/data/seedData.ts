import type {
  Account,
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  ClassItem,
  ExamReminder,
  ExamSheet,
  ScheduleDayKey,
  Student,
  Teacher,
  TeacherAttendanceRecord,
  TeacherScheduleSlot,
  WeekOption,
  WeekdayKey,
} from '../types';

export const ASSETS = {
  loginBg: '/src/assets/images/fatuga_login_bg_1797754470562.jpg',
  heroBanner: '/src/assets/images/fatuga_hero_banner_1797754471721.jpg',
};

export const WEEKDAYS: WeekdayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export const WEEKS: WeekOption[] = [
  { id: 'w1', label: 'Week 1', range: 'Nov 30 – Dec 4' },
  { id: 'w2', label: 'Week 2', range: 'Dec 7 – Dec 11' },
  { id: 'w3', label: 'Week 3', range: 'Dec 14 – Dec 18' },
  { id: 'w4', label: 'Week 4', range: 'Dec 21 – Dec 25' },
];

export const SEED_TEACHERS: Teacher[] = [
  { id: 't1', name: 'Amina Hassan Warsame', subject: 'Mathematics', phone: '+252 61 512 9041', homeClassId: 'c10a' },
  { id: 't2', name: 'Dawit Bekele Tadesse', subject: 'Biology & Chemistry', phone: '+251 91 234 5518', homeClassId: 'c10b' },
  { id: 't3', name: 'Fadumo Abdi Farah', subject: 'Geography', phone: '+252 63 440 8821', homeClassId: 'c8a' },
  { id: 't4', name: 'Mekonnen Alemu Girma', subject: 'Primary Studies', phone: '+251 92 781 3340', homeClassId: 'c4a' },
  { id: 't5', name: 'Halimo Omar Duale', subject: 'Early Childhood', phone: '+252 61 890 1204', homeClassId: 'ckg1a' },
  { id: 't6', name: 'Yonas Tesfaye Kebede', subject: 'Physics & ICT', phone: '+251 91 667 0921', homeClassId: 'c10c' },
];

export const SEED_CLASSES: ClassItem[] = [
  { id: 'ckg1a', level: 'KG', grade: 'KG 1', section: 'A', shift: 'Morning', teacherId: 't5' },
  { id: 'c4a', level: 'Primary', grade: 'Grade 4', section: 'A', shift: 'Morning', teacherId: 't4' },
  { id: 'c4b', level: 'Primary', grade: 'Grade 4', section: 'B', shift: 'Afternoon', teacherId: 't3' },
  { id: 'c8a', level: 'Primary', grade: 'Grade 8', section: 'A', shift: 'Morning', teacherId: 't3' },
  { id: 'c10a', level: 'Secondary', grade: 'Grade 10', section: 'A', shift: 'Morning', teacherId: 't1' },
  { id: 'c10b', level: 'Secondary', grade: 'Grade 10', section: 'B', shift: 'Morning', teacherId: 't2' },
  { id: 'c10c', level: 'Secondary', grade: 'Grade 10', section: 'C', shift: 'Afternoon', teacherId: 't6' },
];

export const SEED_STUDENTS: Student[] = [
  { id: 's1', code: 'FS-1001', fullName: 'Hodan Mohamed Ali', gender: 'Female', birthDate: '2010-04-12', classId: 'c10a', guardianName: 'Mohamed Ali Nur', guardianPhone: '+252 61 548 2190' },
  { id: 's2', code: 'FS-1002', fullName: 'Biniam Getachew Assefa', gender: 'Male', birthDate: '2010-08-23', classId: 'c10a', guardianName: 'Getachew Assefa', guardianPhone: '+251 91 124 8832' },
  { id: 's3', code: 'FS-1003', fullName: 'Zahra Ibrahim Yusuf', gender: 'Female', birthDate: '2010-01-30', classId: 'c10a', guardianName: 'Ibrahim Yusuf Jama', guardianPhone: '+252 63 402 9174' },
  { id: 's4', code: 'FS-1004', fullName: 'Abel Hailemariam Desta', gender: 'Male', birthDate: '2010-06-14', classId: 'c10a', guardianName: 'Hailemariam Desta', guardianPhone: '+251 92 310 5541' },
  { id: 's5', code: 'FS-1005', fullName: 'Abdirahman Said Mire', gender: 'Male', birthDate: '2009-11-05', classId: 'c10a', guardianName: 'Said Mire Hersi', guardianPhone: '+252 61 889 3412' },
  { id: 's6', code: 'FS-1006', fullName: 'Selamawit Girma Wolde', gender: 'Female', birthDate: '2010-03-19', classId: 'c10a', guardianName: 'Girma Wolde', guardianPhone: '+251 91 456 7209' },
  { id: 's7', code: 'FS-1007', fullName: 'Nimco Abdullahi Barre', gender: 'Female', birthDate: '2010-09-07', classId: 'c10a', guardianName: 'Abdullahi Barre', guardianPhone: '+252 63 771 0438' },
  { id: 's8', code: 'FS-1008', fullName: 'Nahom Tadele Mengistu', gender: 'Male', birthDate: '2010-02-27', classId: 'c10a', guardianName: 'Tadele Mengistu', guardianPhone: '+251 93 602 1198' },
  { id: 's9', code: 'FS-1009', fullName: 'Liban Yusuf Awale', gender: 'Male', birthDate: '2009-12-16', classId: 'c10a', guardianName: 'Yusuf Awale', guardianPhone: '+252 61 329 7650' },
  { id: 's10', code: 'FS-1010', fullName: 'Tigist Mulugeta Bekele', gender: 'Female', birthDate: '2010-05-03', classId: 'c10a', guardianName: 'Mulugeta Bekele', guardianPhone: '+251 91 785 4421' },

  { id: 's11', code: 'FS-1011', fullName: 'Sagal Omar Isse', gender: 'Female', birthDate: '2010-07-11', classId: 'c10b', guardianName: 'Omar Isse Warsame', guardianPhone: '+252 61 213 4401' },
  { id: 's12', code: 'FS-1012', fullName: 'Bereket Kassahun Lemma', gender: 'Male', birthDate: '2010-03-04', classId: 'c10b', guardianName: 'Kassahun Lemma', guardianPhone: '+251 91 398 1120' },
  { id: 's13', code: 'FS-1013', fullName: 'Mustafe Ahmed Cilmi', gender: 'Male', birthDate: '2009-10-21', classId: 'c10b', guardianName: 'Ahmed Cilmi', guardianPhone: '+252 63 502 1984' },
  { id: 's14', code: 'FS-1014', fullName: 'Rahel Solomon Tekle', gender: 'Female', birthDate: '2010-08-09', classId: 'c10b', guardianName: 'Solomon Tekle', guardianPhone: '+251 92 440 8712' },

  { id: 's15', code: 'FS-1015', fullName: 'Faysal Nur Aden', gender: 'Male', birthDate: '2010-02-14', classId: 'c10c', guardianName: 'Nur Aden Jama', guardianPhone: '+252 61 612 7820' },
  { id: 's16', code: 'FS-1016', fullName: 'Hiwot Asfaw Kebede', gender: 'Female', birthDate: '2010-06-29', classId: 'c10c', guardianName: 'Asfaw Kebede', guardianPhone: '+251 91 810 4429' },

  { id: 's17', code: 'FS-0801', fullName: 'Yasmin Hassan Guled', gender: 'Female', birthDate: '2012-05-15', classId: 'c8a', guardianName: 'Hassan Guled', guardianPhone: '+252 61 904 1182' },
  { id: 's18', code: 'FS-0802', fullName: 'Samuel Worku Dibaba', gender: 'Male', birthDate: '2012-09-22', classId: 'c8a', guardianName: 'Worku Dibaba', guardianPhone: '+251 91 505 3391' },

  { id: 's19', code: 'FS-0401', fullName: 'Ilhan Abdi Warsame', gender: 'Female', birthDate: '2016-01-19', classId: 'c4a', guardianName: 'Abdi Warsame', guardianPhone: '+252 63 329 5510' },
  { id: 's20', code: 'FS-0402', fullName: 'Dawit Yoseph Negash', gender: 'Male', birthDate: '2016-04-08', classId: 'c4a', guardianName: 'Yoseph Negash', guardianPhone: '+251 92 184 9920' },
  { id: 's21', code: 'FS-0403', fullName: 'Kaltun Jama Roble', gender: 'Female', birthDate: '2016-07-25', classId: 'c4b', guardianName: 'Jama Roble', guardianPhone: '+252 61 730 2841' },

  { id: 's22', code: 'FS-0011', fullName: 'Ayaan Mahad Shire', gender: 'Female', birthDate: '2020-02-11', classId: 'ckg1a', guardianName: 'Mahad Shire', guardianPhone: '+252 61 408 6612' },
  { id: 's23', code: 'FS-0012', fullName: 'Eyob Daniel Fikru', gender: 'Male', birthDate: '2020-06-03', classId: 'ckg1a', guardianName: 'Daniel Fikru', guardianPhone: '+251 91 992 0175' },
];

function deterministicAttendance(): AttendanceRecord {
  const rec: AttendanceRecord = {};
  const patterns: AttendanceStatus[][] = [
    ['P', 'P', 'P', 'P', 'P'],
    ['P', 'P', 'L', 'P', 'P'],
    ['P', 'P', 'P', 'A', 'P'],
    ['P', 'E', 'P', 'P', 'P'],
    ['P', 'P', 'P', 'P', 'L'],
    ['P', 'A', 'P', 'P', 'P'],
  ];

  WEEKS.forEach((w, wIdx) => {
    SEED_STUDENTS.forEach((st, sIdx) => {
      const p = patterns[(sIdx * 3 + wIdx * 2) % patterns.length];
      rec[`${w.id}__${st.id}`] = {
        Mon: p[0],
        Tue: p[1],
        Wed: p[2],
        Thu: p[3],
        Fri: p[4],
      };
    });
  });

  // Ensure Hodan (s1) has strong realistic attendance for Student Results chart
  rec['w1__s1'] = { Mon: 'P', Tue: 'P', Wed: 'P', Thu: 'P', Fri: 'P' };
  rec['w2__s1'] = { Mon: 'P', Tue: 'P', Wed: 'L', Thu: 'P', Fri: 'P' };
  rec['w3__s1'] = { Mon: 'P', Tue: 'P', Wed: 'P', Thu: 'E', Fri: 'P' };
  rec['w4__s1'] = { Mon: 'P', Tue: 'P', Wed: 'P', Thu: 'P', Fri: 'P' };

  return rec;
}

export const SEED_ATTENDANCE: AttendanceRecord = deterministicAttendance();

export const SEED_EXAMS: ExamSheet[] = [
  {
    id: 'sheet-quiz1',
    title: 'Quiz 1',
    classId: 'c10a',
    status: 'published',
    date: '2026-11-18',
    columns: [
      { id: 'bio', label: 'Bio', maxScore: 25 },
      { id: 'math', label: 'Math', maxScore: 25 },
      { id: 'chem', label: 'Chemistry', maxScore: 25 },
      { id: 'geo', label: 'Geography', maxScore: 25 },
    ],
    marks: {
      s1: { bio: 23, math: 24, chem: 22, geo: 25 },
      s2: { bio: 21, math: 23, chem: 20, geo: 22 },
      s3: { bio: 24, math: 21, chem: 23, geo: 23 },
      s4: { bio: 19, math: 22, chem: 18, geo: 21 },
      s5: { bio: 20, math: 19, chem: 21, geo: 20 },
      s6: { bio: 25, math: 23, chem: 24, geo: 22 },
      s7: { bio: 22, math: 20, chem: 21, geo: 24 },
      s8: { bio: 18, math: 24, chem: 19, geo: 20 },
      s9: { bio: 21, math: 22, chem: 22, geo: 19 },
      s10: { bio: 23, math: 21, chem: 23, geo: 24 },
    },
  },
  {
    id: 'sheet-midterm',
    title: 'Midterm',
    classId: 'c10a',
    status: 'draft',
    date: '2026-12-09',
    columns: [
      { id: 'bio', label: 'Bio', maxScore: 100 },
      { id: 'math', label: 'Math', maxScore: 100 },
      { id: 'chem', label: 'Chemistry', maxScore: 100 },
      { id: 'geo', label: 'Geography', maxScore: 100 },
    ],
    marks: {
      s1: { bio: 91, math: 94, chem: 88, geo: 93 },
      s2: { bio: 84, math: 89, chem: 82, geo: 87 },
      s3: { bio: 92, math: 85, chem: 90, geo: 88 },
      s4: { bio: 79, math: 84, chem: 76, geo: 82 },
      s5: { bio: 81, math: 78, chem: 83, geo: 80 },
      s6: { bio: 95, math: 91, chem: 92, geo: 90 },
      s7: { bio: 86, math: 83, chem: 85, geo: 91 },
      s8: { bio: 77, math: 90, chem: 80, geo: 84 },
      s9: { bio: 83, math: 86, chem: 84, geo: 79 },
      s10: { bio: 89, math: 87, chem: 88, geo: 92 },
    },
  },
  {
    id: 'sheet-homework',
    title: 'Homework',
    classId: 'c10a',
    status: 'published',
    date: '2026-12-15',
    columns: [
      { id: 'bio', label: 'Bio', maxScore: 20 },
      { id: 'math', label: 'Math', maxScore: 20 },
      { id: 'chem', label: 'Chemistry', maxScore: 20 },
      { id: 'geo', label: 'Geography', maxScore: 20 },
    ],
    marks: {
      s1: { bio: 19, math: 20, chem: 18, geo: 19 },
      s2: { bio: 18, math: 19, chem: 17, geo: 18 },
      s3: { bio: 20, math: 17, chem: 19, geo: 18 },
      s4: { bio: 16, math: 18, chem: 15, geo: 17 },
      s5: { bio: 17, math: 16, chem: 18, geo: 16 },
      s6: { bio: 20, math: 19, chem: 20, geo: 18 },
      s7: { bio: 18, math: 18, chem: 17, geo: 19 },
      s8: { bio: 16, math: 19, chem: 17, geo: 16 },
      s9: { bio: 17, math: 18, chem: 18, geo: 17 },
      s10: { bio: 19, math: 17, chem: 19, geo: 19 },
    },
  },
  {
    id: 'sheet-10b-quiz',
    title: 'Quiz 1',
    classId: 'c10b',
    status: 'published',
    date: '2026-11-19',
    columns: [
      { id: 'bio', label: 'Bio', maxScore: 25 },
      { id: 'math', label: 'Math', maxScore: 25 },
      { id: 'chem', label: 'Chemistry', maxScore: 25 },
      { id: 'geo', label: 'Geography', maxScore: 25 },
    ],
    marks: {
      s11: { bio: 22, math: 23, chem: 21, geo: 24 },
      s12: { bio: 20, math: 22, chem: 19, geo: 21 },
      s13: { bio: 21, math: 20, chem: 22, geo: 20 },
      s14: { bio: 24, math: 23, chem: 23, geo: 25 },
    },
  },
];

const classLabelFor = (classId: string): string => {
  const c = SEED_CLASSES.find((item) => item.id === classId);
  return c ? `${c.grade} · Section ${c.section}` : 'General';
};

function deterministicPin(seed: number): string {
  const val = (seed * 7919 + 214731) % 899999;
  return String(100000 + val);
}

export const SEED_ACCOUNTS: Account[] = [
  ...SEED_TEACHERS.map((tr, idx): Account => ({
    id: `acc-${tr.id}`,
    type: 'teacher',
    personId: tr.id,
    name: tr.name,
    contextLabel: classLabelFor(tr.homeClassId),
    username: `200${String(101 + idx)}`,
    password: deterministicPin(idx + 11),
    status: 'active',
  })),
  ...SEED_STUDENTS.map((st, idx): Account => ({
    id: `acc-${st.id}`,
    type: 'student',
    personId: st.id,
    name: st.fullName,
    contextLabel: classLabelFor(st.classId),
    username: `300${String(101 + idx)}`,
    password: deterministicPin(idx + 53),
    status: 'active',
  })),
];

export function createUniqueCredential(
  existingAccounts: Account[],
  type: 'teacher' | 'student'
): { username: string; password: string } {
  const prefix = type === 'teacher' ? '2' : '3';
  const taken = new Set(existingAccounts.map((a) => a.username));
  let username = `${prefix}${randomSixDigits().slice(1)}`;
  let guard = 0;
  while (taken.has(username) && guard < 100) {
    username = `${prefix}${randomSixDigits().slice(1)}`;
    guard += 1;
  }
  return { username, password: randomSixDigits() };
}

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'an1',
    title: 'Midterm Parent Review Day',
    body: 'Parents and guardians are invited to meet homeroom teachers on Thursday, 24 December from 09:00 to 13:00 in the Main Courtyard.',
    date: '20 Dec 2026',
    author: 'Office of the Principal',
  },
  {
    id: 'an2',
    title: 'Term 1 Science Exhibition',
    body: 'Grade 10 Sections A, B, and C will present Biology and Chemistry projects next Tuesday morning. Families are warmly welcome.',
    date: '16 Dec 2026',
    author: 'Science Department',
  },
  {
    id: 'an3',
    title: 'Winter Break Schedule',
    body: 'Classes conclude on Friday, 25 December at 12:30. Term 2 resumes smoothly on Monday, 11 January 2027.',
    date: '12 Dec 2026',
    author: 'Academic Registry',
  },
];

export function computeStudentAttendanceStats(
  attendance: AttendanceRecord,
  studentId: string,
  weekId?: string
): { percent: number; presentCount: number; absentCount: number; lateCount: number; excusedCount: number; totalDays: number } {
  const weeks = weekId ? [weekId] : WEEKS.map((w) => w.id);
  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  let excusedCount = 0;
  let totalDays = 0;

  for (const w of weeks) {
    const row = attendance[`${w}__${studentId}`];
    if (!row) continue;
    for (const day of WEEKDAYS) {
      const s = row[day];
      if (!s) continue;
      totalDays += 1;
      if (s === 'P') presentCount += 1;
      else if (s === 'A') absentCount += 1;
      else if (s === 'L') lateCount += 1;
      else if (s === 'E') excusedCount += 1;
    }
  }

  const effectivePresent = presentCount + lateCount * 0.75 + excusedCount * 0.85;
  const percent = totalDays > 0 ? Math.round((effectivePresent / totalDays) * 100) : 100;
  return { percent, presentCount, absentCount, lateCount, excusedCount, totalDays };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function randomSixDigits(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export const SEED_EXAM_REMINDERS: ExamReminder[] = [
  {
    id: 'rem-final-start',
    title: 'Term 1 Final Exams Begin',
    subject: 'All Subjects',
    examType: 'Final',
    classId: 'all',
    date: '2026-12-22',
    startTime: '08:30',
    endTime: '11:00',
    room: 'Main Courtyard & Halls',
    notes: 'Students must arrive 20 minutes early with school ID, blue pen, and geometry set.',
    published: true,
  },
  {
    id: 'rem-10a-math',
    title: 'Mathematics Final Paper',
    subject: 'Math',
    examType: 'Final',
    classId: 'c10a',
    date: '2026-12-23',
    startTime: '09:00',
    endTime: '11:00',
    room: 'Hall A · Room 101',
    notes: 'Covers Chapters 1–6 (Algebra, Quadratics, Geometry). Scientific calculators permitted.',
    published: true,
  },
  {
    id: 'rem-10b-chem',
    title: 'Biology & Chemistry Practical',
    subject: 'Chemistry',
    examType: 'Practical',
    classId: 'c10b',
    date: '2026-12-24',
    startTime: '08:45',
    endTime: '10:30',
    room: 'Science Lab 2',
    notes: 'Wear lab coats and bring practical notebooks.',
    published: true,
  },
  {
    id: 'rem-8a-geo',
    title: 'Geography Term Assessment',
    subject: 'Geography',
    examType: 'Midterm',
    classId: 'c8a',
    date: '2026-12-26',
    startTime: '10:00',
    endTime: '11:30',
    room: 'Room 204',
    notes: 'Focus on East African topography, climate zones, and map reading.',
    published: true,
  },
  {
    id: 'rem-4a-quiz',
    title: 'Primary Reading & Numeracy Quiz',
    subject: 'Core Studies',
    examType: 'Quiz',
    classId: 'c4a',
    date: '2026-12-28',
    startTime: '09:30',
    endTime: '10:15',
    room: 'Room 105',
    notes: 'Short friendly review quiz before Winter Break.',
    published: true,
  },
];

export function getReminderDateTime(reminder: Pick<ExamReminder, 'date' | 'startTime'>): Date {
  const [y, m, d] = reminder.date.split('-').map(Number);
  const [hh, mm] = (reminder.startTime || '08:30').split(':').map(Number);
  return new Date(y || 2026, (m || 12) - 1, d || 22, hh || 8, mm || 30, 0, 0);
}

export function getReminderCountdown(
  reminder: Pick<ExamReminder, 'date' | 'startTime'>,
  nowMs: number = Date.now()
): { status: 'upcoming' | 'today' | 'past'; days: number; hours: number; minutes: number; diffMs: number } {
  const target = getReminderDateTime(reminder);
  const diffMs = target.getTime() - nowMs;
  if (diffMs <= 0) {
    return { status: 'past', days: 0, hours: 0, minutes: 0, diffMs };
  }
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const nowDate = new Date(nowMs);
  const isSameDay =
    nowDate.getFullYear() === target.getFullYear() &&
    nowDate.getMonth() === target.getMonth() &&
    nowDate.getDate() === target.getDate();
  return {
    status: isSameDay ? 'today' : 'upcoming',
    days,
    hours,
    minutes,
    diffMs,
  };
}

export function formatReminderTime(timeStr?: string): string {
  if (!timeStr) return '—';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export const TIMETABLE_DAYS: ScheduleDayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface TimetableRowItem {
  kind: 'period' | 'break';
  period?: number;
  id: string;
  labelKey: string;
  timeRange: string;
}

export const TIMETABLE_ROWS: TimetableRowItem[] = [
  { kind: 'period', period: 1, id: 'p1', labelKey: 'p1', timeRange: '08:00 – 08:45' },
  { kind: 'period', period: 2, id: 'p2', labelKey: 'p2', timeRange: '08:45 – 09:30' },
  { kind: 'break', id: 'b1', labelKey: 'breakMorning', timeRange: '09:30 – 09:50' },
  { kind: 'period', period: 3, id: 'p3', labelKey: 'p3', timeRange: '09:50 – 10:35' },
  { kind: 'period', period: 4, id: 'p4', labelKey: 'p4', timeRange: '10:35 – 11:20' },
  { kind: 'break', id: 'b2', labelKey: 'breakLunch', timeRange: '11:20 – 11:50' },
  { kind: 'period', period: 5, id: 'p5', labelKey: 'p5', timeRange: '11:50 – 12:35' },
  { kind: 'period', period: 6, id: 'p6', labelKey: 'p6', timeRange: '12:35 – 13:20' },
];

export const SEED_TEACHER_SCHEDULES: TeacherScheduleSlot[] = [
  // Amina Hassan Warsame (t1) — Mathematics
  { id: 't1__Mon__1', teacherId: 't1', day: 'Mon', period: 1, classId: 'c10a', subject: 'Math', room: 'Room 101' },
  { id: 't1__Mon__3', teacherId: 't1', day: 'Mon', period: 3, classId: 'c10b', subject: 'Math', room: 'Room 102' },
  { id: 't1__Mon__5', teacherId: 't1', day: 'Mon', period: 5, classId: 'c8a', subject: 'Math', room: 'Room 204' },
  { id: 't1__Tue__2', teacherId: 't1', day: 'Tue', period: 2, classId: 'c10a', subject: 'Math', room: 'Room 101' },
  { id: 't1__Tue__4', teacherId: 't1', day: 'Tue', period: 4, classId: 'c10c', subject: 'Math', room: 'Room 103' },
  { id: 't1__Wed__1', teacherId: 't1', day: 'Wed', period: 1, classId: 'c10b', subject: 'Math', room: 'Room 102' },
  { id: 't1__Wed__6', teacherId: 't1', day: 'Wed', period: 6, classId: 'c10a', subject: 'Math Review', room: 'Room 101' },
  { id: 't1__Thu__2', teacherId: 't1', day: 'Thu', period: 2, classId: 'c10c', subject: 'Math', room: 'Room 103' },
  { id: 't1__Thu__5', teacherId: 't1', day: 'Thu', period: 5, classId: 'c10a', subject: 'Math Lab', room: 'Room 101' },
  { id: 't1__Fri__1', teacherId: 't1', day: 'Fri', period: 1, classId: 'c10a', subject: 'Math Quiz Prep', room: 'Room 101' },
  { id: 't1__Fri__3', teacherId: 't1', day: 'Fri', period: 3, classId: 'c8a', subject: 'Geometry', room: 'Room 204' },
  { id: 't1__Sat__2', teacherId: 't1', day: 'Sat', period: 2, classId: 'c10a', subject: 'Exam Tutoring', room: 'Hall A' },

  // Dawit Bekele Tadesse (t2) — Biology & Chemistry
  { id: 't2__Mon__2', teacherId: 't2', day: 'Mon', period: 2, classId: 'c10b', subject: 'Biology', room: 'Lab 1' },
  { id: 't2__Mon__4', teacherId: 't2', day: 'Mon', period: 4, classId: 'c10a', subject: 'Chemistry', room: 'Lab 2' },
  { id: 't2__Tue__1', teacherId: 't2', day: 'Tue', period: 1, classId: 'c10b', subject: 'Chemistry', room: 'Lab 2' },
  { id: 't2__Tue__5', teacherId: 't2', day: 'Tue', period: 5, classId: 'c10c', subject: 'Biology', room: 'Lab 1' },
  { id: 't2__Wed__2', teacherId: 't2', day: 'Wed', period: 2, classId: 'c10a', subject: 'Biology', room: 'Lab 1' },
  { id: 't2__Thu__3', teacherId: 't2', day: 'Thu', period: 3, classId: 'c10b', subject: 'Lab Practical', room: 'Lab 2' },
  { id: 't2__Fri__2', teacherId: 't2', day: 'Fri', period: 2, classId: 'c10a', subject: 'Chemistry', room: 'Lab 2' },

  // Fadumo Abdi Farah (t3) — Geography
  { id: 't3__Mon__1', teacherId: 't3', day: 'Mon', period: 1, classId: 'c8a', subject: 'Geography', room: 'Room 204' },
  { id: 't3__Mon__6', teacherId: 't3', day: 'Mon', period: 6, classId: 'c4b', subject: 'Social Studies', room: 'Room 106' },
  { id: 't3__Tue__3', teacherId: 't3', day: 'Tue', period: 3, classId: 'c10a', subject: 'Geography', room: 'Room 101' },
  { id: 't3__Wed__4', teacherId: 't3', day: 'Wed', period: 4, classId: 'c8a', subject: 'Map Reading', room: 'Room 204' },
  { id: 't3__Thu__1', teacherId: 't3', day: 'Thu', period: 1, classId: 'c4b', subject: 'Geography', room: 'Room 106' },
  { id: 't3__Fri__4', teacherId: 't3', day: 'Fri', period: 4, classId: 'c10b', subject: 'Geography', room: 'Room 102' },

  // Mekonnen Alemu Girma (t4) — Primary Studies
  { id: 't4__Mon__2', teacherId: 't4', day: 'Mon', period: 2, classId: 'c4a', subject: 'Reading', room: 'Room 105' },
  { id: 't4__Tue__1', teacherId: 't4', day: 'Tue', period: 1, classId: 'c4a', subject: 'Numeracy', room: 'Room 105' },
  { id: 't4__Wed__3', teacherId: 't4', day: 'Wed', period: 3, classId: 'c4a', subject: 'Science', room: 'Room 105' },
  { id: 't4__Thu__4', teacherId: 't4', day: 'Thu', period: 4, classId: 'c4a', subject: 'Reading', room: 'Room 105' },
  { id: 't4__Fri__2', teacherId: 't4', day: 'Fri', period: 2, classId: 'c4a', subject: 'Art & Ethics', room: 'Room 105' },

  // Halimo Omar Duale (t5) — Early Childhood
  { id: 't5__Mon__1', teacherId: 't5', day: 'Mon', period: 1, classId: 'ckg1a', subject: 'Phonics', room: 'KG Studio' },
  { id: 't5__Tue__2', teacherId: 't5', day: 'Tue', period: 2, classId: 'ckg1a', subject: 'Story Time', room: 'KG Studio' },
  { id: 't5__Wed__1', teacherId: 't5', day: 'Wed', period: 1, classId: 'ckg1a', subject: 'Counting', room: 'KG Studio' },
  { id: 't5__Thu__2', teacherId: 't5', day: 'Thu', period: 2, classId: 'ckg1a', subject: 'Creative Play', room: 'KG Studio' },
  { id: 't5__Fri__1', teacherId: 't5', day: 'Fri', period: 1, classId: 'ckg1a', subject: 'Review', room: 'KG Studio' },

  // Yonas Tesfaye Kebede (t6) — Physics & ICT
  { id: 't6__Mon__4', teacherId: 't6', day: 'Mon', period: 4, classId: 'c10c', subject: 'Physics', room: 'Lab 3' },
  { id: 't6__Tue__3', teacherId: 't6', day: 'Tue', period: 3, classId: 'c10c', subject: 'ICT', room: 'Computer Lab' },
  { id: 't6__Wed__5', teacherId: 't6', day: 'Wed', period: 5, classId: 'c10a', subject: 'ICT', room: 'Computer Lab' },
  { id: 't6__Thu__6', teacherId: 't6', day: 'Thu', period: 6, classId: 'c10c', subject: 'Physics Lab', room: 'Lab 3' },
  { id: 't6__Fri__3', teacherId: 't6', day: 'Fri', period: 3, classId: 'c10b', subject: 'ICT', room: 'Computer Lab' },
];

function deterministicTeacherAttendance(): TeacherAttendanceRecord {
  const rec: TeacherAttendanceRecord = {};
  const patterns: AttendanceStatus[][] = [
    ['P', 'P', 'P', 'P', 'P'],
    ['P', 'P', 'P', 'L', 'P'],
    ['P', 'P', 'P', 'P', 'P'],
    ['P', 'E', 'P', 'P', 'P'],
    ['P', 'P', 'P', 'P', 'A'],
  ];
  WEEKS.forEach((w, wIdx) => {
    SEED_TEACHERS.forEach((tr, tIdx) => {
      const p = patterns[(tIdx * 2 + wIdx) % patterns.length];
      rec[`${w.id}__${tr.id}`] = {
        Mon: p[0],
        Tue: p[1],
        Wed: p[2],
        Thu: p[3],
        Fri: p[4],
      };
    });
  });
  return rec;
}

export const SEED_TEACHER_ATTENDANCE: TeacherAttendanceRecord = deterministicTeacherAttendance();

export function computeTeacherAttendanceStats(
  attendance: TeacherAttendanceRecord,
  teacherId: string,
  weekId?: string
): { percent: number; presentCount: number; absentCount: number; lateCount: number; excusedCount: number; totalDays: number } {
  const weeks = weekId ? [weekId] : WEEKS.map((w) => w.id);
  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  let excusedCount = 0;
  let totalDays = 0;

  for (const w of weeks) {
    const row = attendance[`${w}__${teacherId}`];
    if (!row) continue;
    for (const day of WEEKDAYS) {
      const s = row[day];
      if (!s) continue;
      totalDays += 1;
      if (s === 'P') presentCount += 1;
      else if (s === 'A') absentCount += 1;
      else if (s === 'L') lateCount += 1;
      else if (s === 'E') excusedCount += 1;
    }
  }

  const effectivePresent = presentCount + lateCount * 0.75 + excusedCount * 0.85;
  const percent = totalDays > 0 ? Math.round((effectivePresent / totalDays) * 100) : 100;
  return { percent, presentCount, absentCount, lateCount, excusedCount, totalDays };
}


