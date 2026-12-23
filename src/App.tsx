/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, sendEmailVerification, signOut, type User } from 'firebase/auth';
import { AppShell } from './components/AppShell';
import { LoginScreen } from './components/screens/LoginScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { ClassesScreen } from './components/screens/ClassesScreen';
import { StudentsScreen } from './components/screens/StudentsScreen';
import { AttendanceScreen } from './components/screens/AttendanceScreen';
import { ExamsScreen } from './components/screens/ExamsScreen';
import { RemindersScreen } from './components/screens/RemindersScreen';
import { TeachersScreen } from './components/screens/TeachersScreen';
import { StudentResultsScreen } from './components/screens/StudentResultsScreen';
import { AccountsScreen } from './components/screens/AccountsScreen';
import { CheckCircle2 } from 'lucide-react';
import { BOOTSTRAPPED_ADMIN_EMAIL, auth } from './lib/firebase';
import {
  deleteClass,
  deleteExamReminder,
  deleteTeacherScheduleSlot,
  loadSchoolData,
  saveAccountDirectory,
  saveAttendanceDay,
  saveClass,
  saveExamReminder,
  saveExamSheet,
  saveStudent,
  saveTeacher,
  saveTeacherAttendanceDay,
  saveTeacherScheduleSlot,
  seedInitialSchoolData,
  syncUserProfile,
  updateAccountDirectoryStatus,
  updateClass,
} from './lib/firestoreService';
import {
  SEED_ACCOUNTS,
  SEED_ANNOUNCEMENTS,
  SEED_ATTENDANCE,
  SEED_CLASSES,
  SEED_EXAMS,
  SEED_EXAM_REMINDERS,
  SEED_STUDENTS,
  SEED_TEACHERS,
  SEED_TEACHER_ATTENDANCE,
  SEED_TEACHER_SCHEDULES,
  WEEKS,
  createUniqueCredential,
  randomSixDigits,
} from './data/seedData';
import { TRANSLATIONS, isRtlLanguage } from './i18n';
import type {
  Account,
  AdminEmailEntry,
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  ClassItem,
  ExamReminder,
  ExamSheet,
  Language,
  Role,
  ScreenId,
  Student,
  Teacher,
  TeacherAttendanceRecord,
  TeacherScheduleSlot,
  WeekdayKey,
} from './types';

const DEFAULT_ADMIN_EMAILS: AdminEmailEntry[] = [
  {
    id: 'adm-primary',
    email: BOOTSTRAPPED_ADMIN_EMAIL,
    label: 'School Principal',
    isPrimary: true,
    status: 'active',
  },
];

const LOCAL_STATE_KEY = 'fatuga_school_directory_v2';

interface LocalSnapshot {
  language: Language;
  classes: ClassItem[];
  teachers: Teacher[];
  students: Student[];
  attendance: AttendanceRecord;
  exams: ExamSheet[];
  examReminders?: ExamReminder[];
  teacherSchedules?: TeacherScheduleSlot[];
  teacherAttendance?: TeacherAttendanceRecord;
  accounts: Account[];
  adminEmails?: AdminEmailEntry[];
}

function toAccountEmail(name: string, fallbackUsername: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
  const local = slug.length >= 2 ? slug : fallbackUsername || 'member';
  return `${local}@fatugaschool.edu`;
}

function loadLocalSnapshot(): LocalSnapshot | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_STATE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LocalSnapshot;
  } catch {
    return null;
  }
}

export default function App() {
  const initial = loadLocalSnapshot();

  const [language, setLanguage] = useState<Language>(initial?.language ?? 'en');
  const [screen, setScreen] = useState<ScreenId>('login');
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [needsSeed, setNeedsSeed] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState('');
  const [cloudError, setCloudError] = useState<string | null>(null);

  const [role, setRole] = useState<Role>('admin');
  const [userName, setUserName] = useState<string>('Dr. Abdiqani Shire');
  const [activeTeacherId, setActiveTeacherId] = useState<string | undefined>(undefined);
  const [homeViewMode, setHomeViewMode] = useState<'admin' | 'teacher'>('admin');

  const [classes, setClasses] = useState<ClassItem[]>(initial?.classes ?? SEED_CLASSES);
  const [teachers, setTeachers] = useState<Teacher[]>(initial?.teachers ?? SEED_TEACHERS);
  const [students, setStudents] = useState<Student[]>(initial?.students ?? SEED_STUDENTS);
  const [attendance, setAttendance] = useState<AttendanceRecord>(
    initial?.attendance ?? SEED_ATTENDANCE
  );
  const [exams, setExams] = useState<ExamSheet[]>(initial?.exams ?? SEED_EXAMS);
  const [examReminders, setExamReminders] = useState<ExamReminder[]>(
    initial?.examReminders ?? SEED_EXAM_REMINDERS
  );
  const [teacherSchedules, setTeacherSchedules] = useState<TeacherScheduleSlot[]>(
    initial?.teacherSchedules ?? SEED_TEACHER_SCHEDULES
  );
  const [teacherAttendance, setTeacherAttendance] = useState<TeacherAttendanceRecord>(
    initial?.teacherAttendance ?? SEED_TEACHER_ATTENDANCE
  );
  const [accounts, setAccounts] = useState<Account[]>(initial?.accounts ?? SEED_ACCOUNTS);
  const [adminEmails, setAdminEmails] = useState<AdminEmailEntry[]>(
    initial?.adminEmails?.length ? initial.adminEmails : DEFAULT_ADMIN_EMAILS
  );
  const [announcements, setAnnouncements] = useState<Announcement[]>(SEED_ANNOUNCEMENTS);

  const [selectedClassId, setSelectedClassId] = useState<string>(
    (initial?.classes ?? SEED_CLASSES)[0]?.id ?? 'c10a'
  );
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    (initial?.students ?? SEED_STUDENTS)[0]?.id ?? 's1'
  );
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notifySync = (message: string) => {
    setSyncToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setSyncToast(null), 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const examSaveTimers = useRef<Record<string, number>>({});
  const t = TRANSLATIONS[language];

  // Sync HTML lang + dir (full RTL for Arabic)
  useEffect(() => {
    const dir = isRtlLanguage(language) ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  // Persist directory & edits locally so generated teacher/student logins always work immediately
  useEffect(() => {
    try {
      const payload: LocalSnapshot = {
        language,
        classes,
        teachers,
        students,
        attendance,
        exams,
        examReminders,
        teacherSchedules,
        teacherAttendance,
        accounts,
        adminEmails,
      };
      window.localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    language,
    classes,
    teachers,
    students,
    attendance,
    exams,
    examReminders,
    teacherSchedules,
    teacherAttendance,
    accounts,
    adminEmails,
  ]);

  // Keep every teacher & student account auto-generated AND live-synced whenever classes/teachers/students change
  useEffect(() => {
    setAccounts((prev) => {
      const classMap = new Map(classes.map((c) => [c.id, c]));
      const teacherMap = new Map(teachers.map((tr) => [tr.id, tr]));
      const studentMap = new Map(students.map((st) => [st.id, st]));

      let changed = false;
      const synced = prev.map((acc) => {
        if (acc.type === 'teacher') {
          const tr = teacherMap.get(acc.personId);
          if (!tr) return acc;
          const assignedCls =
            classes.find((c) => c.teacherId === tr.id) ?? classMap.get(tr.homeClassId);
          const nextContext = assignedCls
            ? `${assignedCls.grade} · Section ${assignedCls.section}`
            : tr.subject;
          if (acc.name !== tr.name || acc.contextLabel !== nextContext) {
            changed = true;
            return { ...acc, name: tr.name, contextLabel: nextContext };
          }
          return acc;
        }
        const st = studentMap.get(acc.personId);
        if (!st) return acc;
        const cls = classMap.get(st.classId);
        const nextContext = cls ? `${cls.grade} · Section ${cls.section}` : 'Student';
        if (acc.name !== st.fullName || acc.contextLabel !== nextContext) {
          changed = true;
          return { ...acc, name: st.fullName, contextLabel: nextContext };
        }
        return acc;
      });

      const existingKeys = new Set(synced.map((a) => `${a.type}:${a.personId}`));
      const additions: Account[] = [];

      for (const tr of teachers) {
        if (!existingKeys.has(`teacher:${tr.id}`)) {
          const creds = createUniqueCredential([...synced, ...additions], 'teacher');
          const cls = classes.find((c) => c.teacherId === tr.id) ?? classMap.get(tr.homeClassId);
          additions.push({
            id: `acc-${tr.id}`,
            type: 'teacher',
            personId: tr.id,
            name: tr.name,
            contextLabel: cls ? `${cls.grade} · Section ${cls.section}` : tr.subject,
            username: creds.username,
            password: creds.password,
            status: 'active',
          });
        }
      }

      for (const st of students) {
        if (!existingKeys.has(`student:${st.id}`)) {
          const creds = createUniqueCredential([...synced, ...additions], 'student');
          const cls = classMap.get(st.classId);
          additions.push({
            id: `acc-${st.id}`,
            type: 'student',
            personId: st.id,
            name: st.fullName,
            contextLabel: cls ? `${cls.grade} · Section ${cls.section}` : 'Student',
            username: creds.username,
            password: creds.password,
            status: 'active',
          });
        }
      }

      if (!changed && additions.length === 0) return prev;
      return [...synced, ...additions];
    });
  }, [teachers, students, classes]);

  // Strict RBAC: Classes visible to the current user
  const visibleClasses = useMemo(() => {
    if (role === 'teacher' && activeTeacherId) {
      return classes.filter((c) => c.teacherId === activeTeacherId);
    }
    return classes;
  }, [role, activeTeacherId, classes]);

  // Firebase Auth listener for Admin login
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) return;

      setDataLoading(true);
      try {
        const profile = await syncUserProfile(
          user.uid,
          user.email ?? '',
          user.displayName ?? '',
          user.emailVerified
        );
        // Trust strictly the server-backed Firestore role (bootstrapped admin email or /admins/{uid} or /teachers/{uid})
        // so the client never sends Admin queries that Firestore rules would reject.
        const resolvedRole: Role = profile.role;
        setCloudError(null);

        setRole(resolvedRole);
        setUserName(profile.displayName);
        setActiveTeacherId(undefined);
        setSessionActive(true);

        if (resolvedRole === 'student') {
          if (profile.linkedStudentId) setSelectedStudentId(profile.linkedStudentId);
          setScreen('results');
        } else if (resolvedRole === 'teacher') {
          setHomeViewMode('teacher');
          setScreen('home');
        } else {
          setHomeViewMode('admin');
          setScreen('home');
        }

        const data = await loadSchoolData(resolvedRole, user.uid);
        if (data.isEmpty) {
          setNeedsSeed(resolvedRole === 'admin');
        } else {
          setNeedsSeed(false);
          setClasses(data.classes);
          if (data.teachers.length > 0) setTeachers(data.teachers);
          setStudents(data.students);
          setAttendance(data.attendance);
          setExams(data.exams);
          if (data.examReminders.length > 0) setExamReminders(data.examReminders);
          if (data.teacherSchedules.length > 0) setTeacherSchedules(data.teacherSchedules);
          if (resolvedRole === 'admin' && Object.keys(data.teacherAttendance).length > 0) {
            setTeacherAttendance(data.teacherAttendance);
          }
          if (data.announcements.length > 0) setAnnouncements(data.announcements);
          if (data.classes[0]) setSelectedClassId(data.classes[0].id);
          if (data.students[0]) setSelectedStudentId(data.students[0].id);
        }
      } catch (err) {
        console.error('Failed loading Firebase session:', err);
        setCloudError(
          language === 'ar'
            ? 'تعذّر تحميل بعض البيانات من Firestore. تحقق من صلاحيات الحساب أو اتصال الإنترنت.'
            : 'Unable to load records from Firestore. Please check account permissions or network connection.'
        );
      } finally {
        setDataLoading(false);
      }
    });
    return unsub;
  }, []);

  // School 6-digit Username & Password Login (Teachers & Students)
  const handleCredentialLogin = (account: Account) => {
    setSessionActive(true);
    setUserName(account.name);
    if (account.type === 'teacher') {
      setRole('teacher');
      setActiveTeacherId(account.personId);
      setHomeViewMode('teacher');
      const teacherClass = classes.find((c) => c.teacherId === account.personId);
      if (teacherClass) setSelectedClassId(teacherClass.id);
      setScreen('home');
    } else {
      setRole('student');
      setActiveTeacherId(undefined);
      setSelectedStudentId(account.personId);
      setScreen('results');
    }
  };

  // Strict route guard preventing unauthorized screens while allowing Exam Reminders read-only for all roles
  const handleNavigate = (target: ScreenId) => {
    if (role === 'student') {
      if (target === 'results' || target === 'reminders') {
        setScreen(target);
      } else {
        setScreen('results');
      }
      return;
    }
    if (role === 'teacher') {
      if (
        target === 'home' ||
        target === 'attendance' ||
        target === 'exams' ||
        target === 'reminders' ||
        target === 'teachers'
      ) {
        setScreen(target);
      } else {
        setScreen('home');
      }
      return;
    }
    setScreen(target);
  };

  const canWriteCloud = Boolean(firebaseUser && firebaseUser.emailVerified && !needsSeed);

  const runCloudOp = (op: Promise<void>) => {
    void op
      .then(() => {
        setCloudError(null);
      })
      .catch((err) => {
        console.error('Firestore write failed:', err);
        setCloudError(
          language === 'ar'
            ? 'تعذّر حفظ التغيير في Firestore — قد تكون الصلاحيات أو الاتصال بالإنترنت بحاجة إلى مراجعة.'
            : 'Could not save change to Firestore. Please verify account permissions and connection.'
        );
      });
  };

  const handleSeedCloud = async () => {
    if (!firebaseUser) return;
    setSeeding(true);
    setCloudError(null);
    try {
      await seedInitialSchoolData();
      const data = await loadSchoolData(role, firebaseUser.uid);
      setClasses(data.classes);
      if (data.teachers.length > 0) setTeachers(data.teachers);
      setStudents(data.students);
      setAttendance(data.attendance);
      setExams(data.exams);
      if (data.examReminders.length > 0) setExamReminders(data.examReminders);
      if (data.teacherSchedules.length > 0) setTeacherSchedules(data.teacherSchedules);
      if (role === 'admin' && Object.keys(data.teacherAttendance).length > 0) {
        setTeacherAttendance(data.teacherAttendance);
      }
      if (data.announcements.length > 0) setAnnouncements(data.announcements);
      setNeedsSeed(false);
    } catch (err) {
      console.error('Failed seeding Firestore:', err);
      setCloudError(
        language === 'ar'
          ? 'فشل تحميل البيانات الأولية إلى Firestore. تأكد من تسجيل الدخول بحساب المدير الموثّق.'
          : 'Failed to seed initial data to Firestore. Make sure you are signed in as the verified Admin.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleResendVerification = async () => {
    if (!firebaseUser) return;
    try {
      await sendEmailVerification(firebaseUser);
      setVerifyNotice('Verification email sent. Check your inbox and reload once verified.');
    } catch {
      setVerifyNotice('Please wait a moment before requesting another email.');
    }
  };

  const handleSignOut = async () => {
    setSessionActive(false);
    setActiveTeacherId(undefined);
    setVerifyNotice('');
    setCloudError(null);
    if (firebaseUser) {
      await signOut(auth);
    }
    setScreen('login');
  };

  const handleAddClass = (newClass: Omit<ClassItem, 'id'>) => {
    if (role !== 'admin') return;
    const now = Date.now();
    const created: ClassItem = { ...newClass, id: `c-${now}` };
    const starterSheet: ExamSheet = {
      id: `sheet-${now}-quiz1`,
      title: 'Quiz 1',
      classId: created.id,
      status: 'draft',
      date: new Date().toISOString().slice(0, 10),
      columns: [
        { id: 'bio', label: 'Bio', maxScore: 25 },
        { id: 'math', label: 'Math', maxScore: 25 },
        { id: 'chem', label: 'Chemistry', maxScore: 25 },
        { id: 'geo', label: 'Geography', maxScore: 25 },
      ],
      marks: {},
    };
    setClasses((prev) => [...prev, created]);
    setExams((prev) => [...prev, starterSheet]);
    setSelectedClassId(created.id);
    if (canWriteCloud) {
      runCloudOp(saveClass(created));
      runCloudOp(saveExamSheet(starterSheet, true));
    }
    notifySync(
      language === 'ar'
        ? `تمت إضافة ${created.grade} (${created.section}) ومزامنته مع جميع الشاشات`
        : `${created.grade} · ${created.section} added and synced across all screens`
    );
  };

  const handleUpdateClass = (updatedClass: ClassItem) => {
    if (role !== 'admin') return;
    setClasses((prev) => prev.map((c) => (c.id === updatedClass.id ? updatedClass : c)));
    if (canWriteCloud) {
      runCloudOp(updateClass(updatedClass));
    }
    notifySync(
      language === 'ar'
        ? `تم تحديث ${updatedClass.grade} (${updatedClass.section}) في جميع الشاشات`
        : `${updatedClass.grade} · ${updatedClass.section} updated across all screens`
    );
  };

  const handleDeleteClass = (classId: string) => {
    if (role !== 'admin') return;
    if (students.some((s) => s.classId === classId)) return;
    setClasses((prev) => {
      const next = prev.filter((c) => c.id !== classId);
      if (selectedClassId === classId) {
        setSelectedClassId(next[0]?.id ?? '');
      }
      return next;
    });
    const orphanedSlots = teacherSchedules.filter((s) => s.classId === classId);
    setExams((prev) => prev.filter((ex) => ex.classId !== classId));
    setExamReminders((prev) => prev.filter((r) => r.classId !== classId));
    setTeacherSchedules((prev) => prev.filter((s) => s.classId !== classId));
    if (canWriteCloud) {
      runCloudOp(deleteClass(classId));
      for (const slot of orphanedSlots) {
        runCloudOp(deleteTeacherScheduleSlot(slot.id));
      }
    }
    notifySync(
      language === 'ar' ? 'تم حذف الفصل وتحديث جميع القوائم والجدول' : 'Class removed, timetable & lists updated'
    );
  };

  const handleAddTeacher = (newTeacher: Omit<Teacher, 'id'>) => {
    if (role !== 'admin') return;
    const id = `t-${Date.now()}`;
    const created: Teacher = { ...newTeacher, id };
    const cls = classes.find((c) => c.id === created.homeClassId);
    const creds = createUniqueCredential(accounts, 'teacher');
    const autoAccount: Account = {
      id: `acc-${id}`,
      type: 'teacher',
      personId: id,
      name: created.name,
      contextLabel: cls ? `${cls.grade} · Section ${cls.section}` : created.subject,
      username: creds.username,
      password: creds.password,
      status: 'active',
    };

    setTeachers((prev) => [...prev, created]);
    setAccounts((prev) => [autoAccount, ...prev]);
    setTeacherAttendance((prev) => {
      const copy = { ...prev };
      for (const w of WEEKS) {
        copy[`${w.id}__${id}`] = { Mon: 'P', Tue: 'P', Wed: 'P', Thu: 'P', Fri: 'P' };
      }
      return copy;
    });

    if (canWriteCloud) {
      runCloudOp(saveTeacher(created));
      runCloudOp(saveAccountDirectory(autoAccount, toAccountEmail(created.name, autoAccount.username)));
    }
    notifySync(
      language === 'ar'
        ? `تمت إضافة ${created.name} وإنشاء حساب دخوله وسجل حضوره تلقائياً`
        : `${created.name} added with auto-generated login & attendance sheet`
    );
  };

  const handleSaveScheduleSlot = (slot: TeacherScheduleSlot) => {
    if (role !== 'admin') return;
    setTeacherSchedules((prev) => {
      const idx = prev.findIndex((s) => s.id === slot.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = slot;
        return next;
      }
      return [...prev, slot];
    });
    if (canWriteCloud) {
      runCloudOp(saveTeacherScheduleSlot(slot));
    }
    notifySync(
      language === 'ar'
        ? 'تم حفظ الحصة في جدول المعلمين وتحديث الرئيسية'
        : 'Timetable slot saved and synced to Home'
    );
  };

  const handleDeleteScheduleSlot = (slotId: string) => {
    if (role !== 'admin') return;
    setTeacherSchedules((prev) => prev.filter((s) => s.id !== slotId));
    if (canWriteCloud) {
      runCloudOp(deleteTeacherScheduleSlot(slotId));
    }
    notifySync(
      language === 'ar' ? 'تم مسح الحصة من الجدول' : 'Timetable slot removed'
    );
  };

  const handleToggleTeacherAttendance = (
    weekId: string,
    teacherId: string,
    day: WeekdayKey,
    next: AttendanceStatus
  ) => {
    if (role !== 'admin') return;
    const key = `${weekId}__${teacherId}`;
    const updatedRow: Record<WeekdayKey, AttendanceStatus> = {
      ...(teacherAttendance[key] ?? { Mon: 'P', Tue: 'P', Wed: 'P', Thu: 'P', Fri: 'P' }),
      [day]: next,
    };
    setTeacherAttendance((prev) => ({ ...prev, [key]: updatedRow }));
    if (canWriteCloud) {
      runCloudOp(saveTeacherAttendanceDay(weekId, teacherId, updatedRow));
    }
  };

  const handleMarkAllTeachersPresent = (weekId: string, teacherIds: string[]) => {
    if (role !== 'admin') return;
    const allP: Record<WeekdayKey, AttendanceStatus> = {
      Mon: 'P',
      Tue: 'P',
      Wed: 'P',
      Thu: 'P',
      Fri: 'P',
    };
    setTeacherAttendance((prev) => {
      const copy = { ...prev };
      for (const tid of teacherIds) {
        copy[`${weekId}__${tid}`] = allP;
      }
      return copy;
    });
    if (canWriteCloud) {
      for (const tid of teacherIds) {
        runCloudOp(saveTeacherAttendanceDay(weekId, tid, allP));
      }
    }
  };

  const handleAddReminder = (reminder: Omit<ExamReminder, 'id'>) => {
    if (role !== 'admin') return;
    const created: ExamReminder = { ...reminder, id: `rem-${Date.now()}` };
    setExamReminders((prev) => [...prev, created]);
    if (canWriteCloud) {
      runCloudOp(saveExamReminder(created, true));
    }
    notifySync(
      language === 'ar'
        ? 'تمت إضافة تذكير الامتحان وسيظهر للمعلمين والطلاب'
        : 'Exam reminder saved and synced to teachers & students'
    );
  };

  const handleUpdateReminder = (updated: ExamReminder) => {
    if (role !== 'admin') return;
    setExamReminders((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    if (canWriteCloud) {
      runCloudOp(saveExamReminder(updated, false));
    }
    notifySync(
      language === 'ar' ? 'تم تحديث موعد الامتحان' : 'Exam reminder updated across all screens'
    );
  };

  const handleDeleteReminder = (reminderId: string) => {
    if (role !== 'admin') return;
    setExamReminders((prev) => prev.filter((r) => r.id !== reminderId));
    if (canWriteCloud) {
      runCloudOp(deleteExamReminder(reminderId));
    }
    notifySync(
      language === 'ar' ? 'تم حذف التذكير' : 'Exam reminder deleted'
    );
  };

  const handleAddStudent = (newStudent: Omit<Student, 'id' | 'code'>) => {
    if (role !== 'admin') return;
    const id = `s-${Date.now()}`;
    const code = `FS-${1001 + students.length}`;
    const created: Student = { ...newStudent, id, code };
    const cls = classes.find((c) => c.id === created.classId);
    const creds = createUniqueCredential(accounts, 'student');
    const autoAccount: Account = {
      id: `acc-${id}`,
      type: 'student',
      personId: id,
      name: created.fullName,
      contextLabel: cls ? `${cls.grade} · Section ${cls.section}` : 'Student',
      username: creds.username,
      password: creds.password,
      status: 'active',
    };

    setStudents((prev) => [...prev, created]);
    setAccounts((prev) => [autoAccount, ...prev]);
    setAttendance((prev) => {
      const copy = { ...prev };
      for (const w of WEEKS) {
        copy[`${w.id}__${id}`] = { Mon: 'P', Tue: 'P', Wed: 'P', Thu: 'P', Fri: 'P' };
      }
      return copy;
    });

    if (canWriteCloud) {
      runCloudOp(saveStudent(created));
      runCloudOp(saveAccountDirectory(autoAccount, toAccountEmail(created.fullName, autoAccount.username)));
    }
    notifySync(
      language === 'ar'
        ? `تم تسجيل ${created.fullName} وإنشاء حساب دخوله تلقائياً`
        : `${created.fullName} registered with auto-generated login`
    );
  };

  const handleBulkAddStudents = (classId: string, names: string[]) => {
    if (role !== 'admin') return;
    const now = Date.now();
    const cls = classes.find((c) => c.id === classId);
    const additions: Student[] = names.map((fullName, idx) => ({
      id: `s-${now}-${idx}`,
      code: `FS-${1001 + students.length + idx}`,
      fullName,
      gender: idx % 2 === 0 ? 'Female' : 'Male',
      birthDate: '2010-06-01',
      classId,
      guardianName: `${fullName.split(' ').slice(1).join(' ') || 'Family'} Guardian`,
      guardianPhone: '+252 61 500 0000',
    }));

    const newAccounts: Account[] = [];
    for (const st of additions) {
      const creds = createUniqueCredential([...accounts, ...newAccounts], 'student');
      newAccounts.push({
        id: `acc-${st.id}`,
        type: 'student',
        personId: st.id,
        name: st.fullName,
        contextLabel: cls ? `${cls.grade} · Section ${cls.section}` : 'Student',
        username: creds.username,
        password: creds.password,
        status: 'active',
      });
    }

    setStudents((prev) => [...prev, ...additions]);
    setAccounts((prev) => [...newAccounts, ...prev]);
    setAttendance((prev) => {
      const copy = { ...prev };
      for (const st of additions) {
        for (const w of WEEKS) {
          copy[`${w.id}__${st.id}`] = { Mon: 'P', Tue: 'P', Wed: 'P', Thu: 'P', Fri: 'P' };
        }
      }
      return copy;
    });

    if (canWriteCloud) {
      for (const st of additions) {
        runCloudOp(saveStudent(st));
      }
      for (const acc of newAccounts) {
        runCloudOp(saveAccountDirectory(acc, toAccountEmail(acc.name, acc.username)));
      }
    }
    notifySync(
      language === 'ar'
        ? `تمت إضافة ${additions.length} طالب وإنشاء حساباتهم تلقائياً`
        : `${additions.length} students added with auto-generated logins`
    );
  };

  const handleToggleAttendanceCell = (
    weekId: string,
    studentId: string,
    day: WeekdayKey,
    next: AttendanceStatus
  ) => {
    if (role === 'student') return;
    const key = `${weekId}__${studentId}`;
    const updatedRow: Record<WeekdayKey, AttendanceStatus> = {
      ...(attendance[key] ?? { Mon: 'P', Tue: 'P', Wed: 'P', Thu: 'P', Fri: 'P' }),
      [day]: next,
    };
    setAttendance((prev) => ({ ...prev, [key]: updatedRow }));

    const st = students.find((s) => s.id === studentId);
    if (canWriteCloud && st) {
      runCloudOp(saveAttendanceDay(weekId, studentId, st.classId, updatedRow));
    }
  };

  const handleMarkAllPresent = (weekId: string, studentIds: string[]) => {
    if (role === 'student') return;
    const allP: Record<WeekdayKey, AttendanceStatus> = {
      Mon: 'P',
      Tue: 'P',
      Wed: 'P',
      Thu: 'P',
      Fri: 'P',
    };
    setAttendance((prev) => {
      const copy = { ...prev };
      for (const sid of studentIds) {
        copy[`${weekId}__${sid}`] = allP;
      }
      return copy;
    });
    if (canWriteCloud) {
      for (const sid of studentIds) {
        const st = students.find((s) => s.id === sid);
        if (st) runCloudOp(saveAttendanceDay(weekId, sid, st.classId, allP));
      }
    }
  };

  const scheduleExamSave = (sheet: ExamSheet) => {
    if (!canWriteCloud || role === 'student') return;
    if (examSaveTimers.current[sheet.id]) {
      window.clearTimeout(examSaveTimers.current[sheet.id]);
    }
    examSaveTimers.current[sheet.id] = window.setTimeout(() => {
      runCloudOp(saveExamSheet(sheet, false));
    }, 1000);
  };

  const handleUpdateMark = (
    sheetId: string,
    studentId: string,
    columnId: string,
    value: number
  ) => {
    if (role === 'student') return;
    setExams((prev) =>
      prev.map((sheet) => {
        if (sheet.id !== sheetId) return sheet;
        const updated: ExamSheet = {
          ...sheet,
          marks: {
            ...sheet.marks,
            [studentId]: {
              ...(sheet.marks[studentId] ?? {}),
              [columnId]: value,
            },
          },
        };
        scheduleExamSave(updated);
        return updated;
      })
    );
  };

  const handleToggleExamStatus = (sheetId: string, status: 'draft' | 'published') => {
    if (role === 'student') return;
    setExams((prev) =>
      prev.map((sheet) => {
        if (sheet.id !== sheetId) return sheet;
        const updated: ExamSheet = { ...sheet, status };
        if (canWriteCloud) {
          runCloudOp(saveExamSheet(updated, false));
        }
        return updated;
      })
    );
  };

  const handleCreateExamSheet = (classId: string, title: string): string => {
    const id = `sheet-${Date.now()}`;
    const newSheet: ExamSheet = {
      id,
      title,
      classId,
      status: 'draft',
      date: '2026-12-20',
      columns: [
        { id: 'bio', label: 'Bio', maxScore: 25 },
        { id: 'math', label: 'Math', maxScore: 25 },
        { id: 'chem', label: 'Chemistry', maxScore: 25 },
        { id: 'geo', label: 'Geography', maxScore: 25 },
      ],
      marks: {},
    };
    setExams((prev) => [...prev, newSheet]);
    if (canWriteCloud) {
      runCloudOp(saveExamSheet(newSheet, true));
    }
    return id;
  };

  const handleAddExamColumn = (sheetId: string, label: string, maxScore: number) => {
    if (role === 'student') return;
    const colId = `col-${Date.now()}`;
    setExams((prev) =>
      prev.map((sheet) => {
        if (sheet.id !== sheetId) return sheet;
        const updated: ExamSheet = {
          ...sheet,
          columns: [...sheet.columns, { id: colId, label, maxScore }],
        };
        if (canWriteCloud) {
          runCloudOp(saveExamSheet(updated, false));
        }
        return updated;
      })
    );
  };

  const handleCreateAccount = (type: 'teacher' | 'student', personId: string) => {
    if (role !== 'admin') return;
    const nowId = `acc-${Date.now()}`;
    const creds = createUniqueCredential(accounts, type);
    if (type === 'teacher') {
      const tr = teachers.find((x) => x.id === personId);
      if (!tr) return;
      const cls = classes.find((c) => c.id === tr.homeClassId);
      const created: Account = {
        id: nowId,
        type: 'teacher',
        personId: tr.id,
        name: tr.name,
        contextLabel: cls ? `${cls.grade} · Section ${cls.section}` : tr.subject,
        username: creds.username,
        password: creds.password,
        status: 'active',
      };
      setAccounts((prev) => [created, ...prev]);
      if (canWriteCloud) {
        runCloudOp(saveAccountDirectory(created, toAccountEmail(tr.name, created.username)));
      }
    } else {
      const st = students.find((x) => x.id === personId);
      if (!st) return;
      const cls = classes.find((c) => c.id === st.classId);
      const created: Account = {
        id: nowId,
        type: 'student',
        personId: st.id,
        name: st.fullName,
        contextLabel: cls ? `${cls.grade} · Section ${cls.section}` : 'Student',
        username: creds.username,
        password: creds.password,
        status: 'active',
      };
      setAccounts((prev) => [created, ...prev]);
      if (canWriteCloud) {
        runCloudOp(saveAccountDirectory(created, toAccountEmail(st.fullName, created.username)));
      }
    }
  };

  const handleResetPassword = (accountId: string) => {
    if (role !== 'admin') return;
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === accountId ? { ...acc, password: randomSixDigits() } : acc))
    );
  };

  const handleToggleAccountStatus = (accountId: string) => {
    if (role !== 'admin') return;
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== accountId) return acc;
        const nextStatus = acc.status === 'active' ? 'disabled' : 'active';
        if (canWriteCloud) {
          runCloudOp(updateAccountDirectoryStatus(accountId, nextStatus));
        }
        return { ...acc, status: nextStatus };
      })
    );
  };

  if (!authReady) {
    return (
      <div className="fatuga-gradient-bg flex min-h-screen items-center justify-center text-[#FAF8F3]">
        <div className="font-serif-display text-2xl tracking-wide">{t.schoolName}…</div>
      </div>
    );
  }

  // Screen 1: Login (Username & Password for Teachers/Students + Google/Email for Admin)
  if (screen === 'login' || (!sessionActive && !firebaseUser)) {
    return (
      <LoginScreen
        language={language}
        onLanguageChange={setLanguage}
        t={t}
        accounts={accounts}
        onCredentialLogin={handleCredentialLogin}
      />
    );
  }

  return (
    <AppShell
      activeScreen={screen}
      onNavigate={handleNavigate}
      onSignOut={handleSignOut}
      role={role}
      userName={userName}
      language={language}
      onLanguageChange={setLanguage}
      t={t}
    >
      {firebaseUser && !firebaseUser.emailVerified && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#D4A94A]/45 bg-[#FEF4E2] px-5 py-3 text-xs text-[#92400E]">
          <span>
            Please verify your email ({firebaseUser.email}) to unlock cloud saving.{' '}
            {verifyNotice && <strong className="ms-1">{verifyNotice}</strong>}
          </span>
          <button
            type="button"
            onClick={handleResendVerification}
            className="cursor-pointer rounded-[10px] border border-[#92400E]/30 bg-white px-3 py-1.5 font-semibold text-[#92400E] hover:bg-[#FAF8F3]"
          >
            Resend verification
          </button>
        </div>
      )}

      {cloudError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-red-300 bg-red-50 px-5 py-3 text-xs text-[#991B1B]"
        >
          <span>{cloudError}</span>
          <button
            type="button"
            onClick={() => setCloudError(null)}
            className="cursor-pointer rounded-[10px] border border-red-200 bg-white px-3 py-1 font-semibold text-[#991B1B] hover:bg-red-100/60"
          >
            {language === 'ar' ? 'إغلاق' : 'Dismiss'}
          </button>
        </div>
      )}

      {firebaseUser && firebaseUser.emailVerified && needsSeed && role === 'admin' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#0F766E]/30 bg-[#E6F4EE] px-5 py-3.5 text-xs text-[#064E3B]">
          <span>
            Your Firestore database is connected and empty. Load the initial Fatuga School sample
            classes, students, attendance, and exam sheets to start saving changes in the cloud.
          </span>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedCloud}
            className="fatuga-gold-btn cursor-pointer rounded-[10px] px-4 py-2 font-semibold disabled:opacity-60"
          >
            {seeding ? 'Saving to Firestore…' : 'Load sample data to Firestore'}
          </button>
        </div>
      )}

      {dataLoading ? (
        <div className="fatuga-card flex items-center justify-center rounded-[18px] py-24 text-sm text-[#4A5C59]">
          Loading records from Firestore…
        </div>
      ) : (
        <>
          {screen === 'home' && role !== 'student' && (
            <HomeScreen
              t={t}
              role={role}
              activeTeacherId={activeTeacherId}
              userName={userName}
              viewMode={homeViewMode}
              onViewModeChange={setHomeViewMode}
              classes={classes}
              teachers={teachers}
              students={students}
              attendance={attendance}
              exams={exams}
              reminders={examReminders}
              announcements={announcements}
              teacherSchedules={teacherSchedules}
              teacherAttendance={role === 'admin' ? teacherAttendance : {}}
              onOpenClassStudents={(classId) => {
                if (role !== 'admin') return;
                setSelectedClassId(classId);
                setScreen('students');
              }}
              onTakeAttendance={(classId) => {
                if (classId) setSelectedClassId(classId);
                setScreen('attendance');
              }}
              onOpenExams={(classId) => {
                if (classId) setSelectedClassId(classId);
                setScreen('exams');
              }}
              onNavigate={handleNavigate}
            />
          )}

          {screen === 'classes' && role === 'admin' && (
            <ClassesScreen
              t={t}
              classes={classes}
              teachers={teachers}
              students={students}
              attendance={attendance}
              exams={exams}
              onAddClass={handleAddClass}
              onUpdateClass={handleUpdateClass}
              onDeleteClass={handleDeleteClass}
              onSelectClass={(classId) => {
                setSelectedClassId(classId);
                setScreen('students');
              }}
            />
          )}

          {screen === 'students' && role === 'admin' && (
            <StudentsScreen
              t={t}
              classes={classes}
              teachers={teachers}
              selectedClassId={selectedClassId}
              onSelectClassId={setSelectedClassId}
              students={students}
              attendance={attendance}
              onAddStudent={handleAddStudent}
              onBulkAddStudents={handleBulkAddStudents}
              onViewStudentResults={(studentId) => {
                setSelectedStudentId(studentId);
                setScreen('results');
              }}
            />
          )}

          {screen === 'attendance' && role !== 'student' && (
            <AttendanceScreen
              t={t}
              classes={visibleClasses}
              selectedClassId={
                visibleClasses.some((c) => c.id === selectedClassId)
                  ? selectedClassId
                  : visibleClasses[0]?.id ?? ''
              }
              onSelectClassId={setSelectedClassId}
              students={students}
              attendance={attendance}
              onToggleCell={handleToggleAttendanceCell}
              onMarkAllPresent={handleMarkAllPresent}
            />
          )}

          {screen === 'exams' && role !== 'student' && (
            <ExamsScreen
              t={t}
              classes={visibleClasses}
              selectedClassId={
                visibleClasses.some((c) => c.id === selectedClassId)
                  ? selectedClassId
                  : visibleClasses[0]?.id ?? ''
              }
              onSelectClassId={setSelectedClassId}
              students={students}
              exams={exams}
              onUpdateMark={handleUpdateMark}
              onToggleStatus={handleToggleExamStatus}
              onCreateSheet={handleCreateExamSheet}
              onAddColumn={handleAddExamColumn}
            />
          )}

          {screen === 'reminders' && (
            <RemindersScreen
              t={t}
              role={role}
              classes={classes}
              allowedClassIds={
                role === 'student'
                  ? [students.find((s) => s.id === selectedStudentId)?.classId ?? '']
                  : role === 'teacher'
                    ? visibleClasses.map((c) => c.id)
                    : classes.map((c) => c.id)
              }
              reminders={examReminders}
              onAddReminder={handleAddReminder}
              onUpdateReminder={handleUpdateReminder}
              onDeleteReminder={handleDeleteReminder}
            />
          )}

          {screen === 'teachers' && role !== 'student' && (
            <TeachersScreen
              t={t}
              role={role}
              activeTeacherId={activeTeacherId}
              teachers={teachers}
              classes={classes}
              schedules={teacherSchedules}
              teacherAttendance={role === 'admin' ? teacherAttendance : {}}
              onAddTeacher={handleAddTeacher}
              onSaveSlot={handleSaveScheduleSlot}
              onDeleteSlot={handleDeleteScheduleSlot}
              onToggleTeacherAttendance={handleToggleTeacherAttendance}
              onMarkAllTeachersPresent={handleMarkAllTeachersPresent}
              onOpenClassAttendance={(classId) => {
                setSelectedClassId(classId);
                setScreen('attendance');
              }}
              onOpenClassExams={(classId) => {
                setSelectedClassId(classId);
                setScreen('exams');
              }}
            />
          )}

          {screen === 'results' && (role === 'admin' || role === 'student') && (
            <StudentResultsScreen
              t={t}
              role={role}
              classes={classes}
              students={students}
              selectedStudentId={selectedStudentId}
              onSelectStudentId={setSelectedStudentId}
              attendance={attendance}
              exams={exams}
              reminders={examReminders}
              announcements={announcements}
            />
          )}

          {screen === 'accounts' && role === 'admin' && (
            <AccountsScreen
              t={t}
              accounts={accounts}
              adminEmails={adminEmails}
              currentFirebaseUid={firebaseUser?.uid ?? null}
              currentFirebaseEmail={firebaseUser?.email ?? null}
              teachers={teachers}
              students={students}
              classes={classes}
              onCreateAccount={handleCreateAccount}
              onResetPassword={handleResetPassword}
              onToggleStatus={handleToggleAccountStatus}
              onAddAdminEmail={(email, label, firebaseUid) => {
                setAdminEmails((prev) => {
                  if (prev.some((a) => a.email.toLowerCase() === email.toLowerCase())) return prev;
                  return [
                    ...prev,
                    {
                      id: `adm-${Date.now()}`,
                      email: email.toLowerCase(),
                      label,
                      firebaseUid,
                      status: 'active',
                    },
                  ];
                });
              }}
              onRemoveAdminEmail={(id) => {
                setAdminEmails((prev) => prev.filter((a) => a.id !== id || a.isPrimary));
              }}
            />
          )}
        </>
      )}

      {syncToast && (
        <div
          role="status"
          aria-live="polite"
          className="fatuga-rise no-print fixed bottom-6 end-6 z-50 flex items-center gap-2.5 rounded-[14px] border border-[#D4A94A]/50 bg-[#064E3B] px-5 py-3 text-xs font-semibold text-[#FAF8F3] shadow-[0_18px_40px_-14px_rgba(6,78,59,0.65)]"
        >
          <CheckCircle2 size={16} strokeWidth={1.8} className="shrink-0 text-[#E6C675]" />
          <span>{syncToast}</span>
        </div>
      )}
    </AppShell>
  );
}
