import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebase';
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
} from '../data/seedData';
import type {
  Account,
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  ClassItem,
  ExamReminder,
  ExamSheet,
  Role,
  Student,
  Teacher,
  TeacherAttendanceRecord,
  TeacherScheduleSlot,
  WeekdayKey,
} from '../types';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  role: Role;
  linkedStudentId?: string;
}

/**
 * Ensures the signed-in user has a profile doc (/users/{uid}) and isolated PII doc (/users/{uid}/private/info).
 * Returns their resolved RBAC role from trusted server documents (or bootstrapped verified admin email).
 */
export async function syncUserProfile(
  uid: string,
  email: string,
  displayName: string,
  emailVerified: boolean
): Promise<UserProfileRecord> {
  const userPath = `users/${uid}`;
  const isBootAdmin = emailVerified && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;

  let existingProfile: UserProfileRecord | null = null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data();
      existingProfile = {
        uid,
        displayName: String(data.displayName || displayName).slice(0, 120),
        role: (data.role as Role) || 'student',
        linkedStudentId: data.linkedStudentId ? String(data.linkedStudentId) : undefined,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  // Determine effective role strictly from trusted checks
  let role: Role = existingProfile?.role ?? 'student';
  if (isBootAdmin) {
    role = 'admin';
  } else if (emailVerified) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (adminSnap.exists()) {
        role = 'admin';
      } else {
        const teacherSnap = await getDoc(doc(db, 'teachers', uid));
        if (teacherSnap.exists()) {
          role = 'teacher';
        }
      }
    } catch {
      // Non-admin/non-teacher stays at existing/student role
    }
  }

  const safeName = (displayName || email.split('@')[0] || 'Fatuga Member').trim().slice(0, 120);

  if (!existingProfile) {
    try {
      const profileData: Record<string, unknown> = {
        uid,
        displayName: safeName,
        role: isBootAdmin ? 'admin' : 'student',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'users', uid), profileData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
  }

  // Ensure isolated PII doc exists
  const privatePath = `users/${uid}/private/info`;
  try {
    const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    if (!privSnap.exists()) {
      await setDoc(doc(db, 'users', uid, 'private', 'info'), {
        uid,
        email: email.slice(0, 160),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }

  return {
    uid,
    displayName: existingProfile?.displayName ?? safeName,
    role,
    linkedStudentId: existingProfile?.linkedStudentId,
  };
}

/**
 * Loads school data from Firestore respecting RBAC rules and query bounds.
 */
export async function loadSchoolData(role: Role, uid: string): Promise<{
  classes: ClassItem[];
  teachers: Teacher[];
  students: Student[];
  attendance: AttendanceRecord;
  exams: ExamSheet[];
  accounts: Account[];
  announcements: Announcement[];
  examReminders: ExamReminder[];
  teacherSchedules: TeacherScheduleSlot[];
  teacherAttendance: TeacherAttendanceRecord;
  isEmpty: boolean;
}> {
  const isStaff = role === 'admin' || role === 'teacher';
  const isAdmin = role === 'admin';

  // Classes (readable by all signed-in users)
  let classes: ClassItem[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'classes'), limit(100)));
    classes = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        level: data.level,
        grade: data.grade,
        section: data.section,
        shift: data.shift,
        teacherId: data.teacherId,
      } as ClassItem;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'classes');
  }

  // Announcements (readable by all signed-in users)
  let announcements: Announcement[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'announcements'), limit(50)));
    announcements = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title,
        body: data.body,
        date: data.date,
        author: data.author,
      } as Announcement;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'announcements');
  }

  // Teachers (list allowed for staff only per security rules)
  let teachers: Teacher[] = [];
  if (isStaff) {
    try {
      const snap = await getDocs(query(collection(db, 'teachers'), limit(100)));
      const contactMap = new Map<string, string>();
      if (isAdmin) {
        const cSnap = await getDocs(query(collection(db, 'teacherContacts'), limit(100)));
        cSnap.docs.forEach((cd) => {
          contactMap.set(cd.id, String(cd.data().phone || ''));
        });
      }
      teachers = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: data.name,
          subject: data.subject,
          homeClassId: data.homeClassId,
          phone: contactMap.get(d.id) || '',
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'teachers');
    }
  }

  // Students + isolated guardians (staff sees all, student sees own ownerUid)
  let students: Student[] = [];
  try {
    const q = isStaff
      ? query(collection(db, 'students'), limit(200))
      : query(collection(db, 'students'), where('ownerUid', '==', uid), limit(10));
    const snap = await getDocs(q);

    const guardianMap = new Map<string, { guardianName: string; guardianPhone: string }>();
    const gq = isStaff
      ? query(collection(db, 'studentGuardians'), limit(200))
      : query(collection(db, 'studentGuardians'), where('ownerUid', '==', uid), limit(10));
    const gSnap = await getDocs(gq);
    gSnap.docs.forEach((gd) => {
      const gdData = gd.data();
      guardianMap.set(gd.id, {
        guardianName: String(gdData.guardianName || ''),
        guardianPhone: String(gdData.guardianPhone || ''),
      });
    });

    students = snap.docs.map((d) => {
      const data = d.data();
      const g = guardianMap.get(d.id);
      return {
        id: d.id,
        code: data.code,
        fullName: data.fullName,
        gender: data.gender,
        birthDate: data.birthDate,
        classId: data.classId,
        guardianName: g?.guardianName || '',
        guardianPhone: g?.guardianPhone || '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'students');
  }

  // Attendance
  const attendance: AttendanceRecord = {};
  try {
    const q = isStaff
      ? query(collection(db, 'attendance'), limit(400))
      : query(collection(db, 'attendance'), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    snap.docs.forEach((d) => {
      const data = d.data();
      attendance[d.id] = {
        Mon: data.Mon,
        Tue: data.Tue,
        Wed: data.Wed,
        Thu: data.Thu,
        Fri: data.Fri,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attendance');
  }

  // Exams (students MUST query published only to match security rules)
  let exams: ExamSheet[] = [];
  try {
    const q = isStaff
      ? query(collection(db, 'exams'), limit(100))
      : query(collection(db, 'exams'), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    exams = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title,
        classId: data.classId,
        status: data.status,
        date: data.date,
        columns: data.columns,
        marks: data.marks,
      } as ExamSheet;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'exams');
  }

  // Accounts directory (admin only — no passwords stored)
  let accounts: Account[] = [];
  if (isAdmin) {
    try {
      const snap = await getDocs(query(collection(db, 'accounts'), limit(200)));
      accounts = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          type: data.type,
          personId: data.personId,
          name: data.name,
          contextLabel: data.contextLabel,
          username: data.username,
          password: '••••••', // Never stored in Firestore
          status: data.status,
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'accounts');
    }
  }

  // Exam Reminders ("ذكّرني") — Admin sees all; staff/students query published only
  let examReminders: ExamReminder[] = [];
  try {
    const rq = isAdmin
      ? query(collection(db, 'examReminders'), limit(100))
      : query(collection(db, 'examReminders'), where('published', '==', true), limit(100));
    const rSnap = await getDocs(rq);
    examReminders = rSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        subject: String(data.subject || ''),
        examType: data.examType,
        classId: String(data.classId || 'all'),
        date: String(data.date || ''),
        startTime: String(data.startTime || '08:30'),
        endTime: data.endTime ? String(data.endTime) : undefined,
        room: data.room ? String(data.room) : undefined,
        notes: data.notes ? String(data.notes) : undefined,
        published: Boolean(data.published),
      } as ExamReminder;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'examReminders');
  }

  // Teacher Schedules (Admin sees all; Teacher sees own only; Student denied)
  let teacherSchedules: TeacherScheduleSlot[] = [];
  if (isStaff) {
    try {
      const sq = isAdmin
        ? query(collection(db, 'teacherSchedules'), limit(300))
        : query(collection(db, 'teacherSchedules'), where('teacherId', '==', uid), limit(100));
      const sSnap = await getDocs(sq);
      teacherSchedules = sSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          teacherId: String(data.teacherId || ''),
          day: data.day,
          period: Number(data.period) || 1,
          classId: String(data.classId || ''),
          subject: String(data.subject || ''),
          room: data.room ? String(data.room) : undefined,
          notes: data.notes ? String(data.notes) : undefined,
        } as TeacherScheduleSlot;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'teacherSchedules');
    }
  }

  // Teacher Attendance — STRICTLY ADMIN ONLY
  const teacherAttendance: TeacherAttendanceRecord = {};
  if (isAdmin) {
    try {
      const taSnap = await getDocs(query(collection(db, 'teacherAttendance'), limit(200)));
      taSnap.docs.forEach((d) => {
        const data = d.data();
        teacherAttendance[d.id] = {
          Mon: data.Mon,
          Tue: data.Tue,
          Wed: data.Wed,
          Thu: data.Thu,
          Fri: data.Fri,
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'teacherAttendance');
    }
  }

  return {
    classes,
    teachers,
    students,
    attendance,
    exams,
    accounts,
    announcements,
    examReminders,
    teacherSchedules,
    teacherAttendance,
    isEmpty: classes.length === 0 && students.length === 0,
  };
}

/**
 * Explicit admin-only action to seed initial Fatuga School sample data into Firestore.
 */
export async function seedInitialSchoolData(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  try {
    const batch = writeBatch(db);

    for (const tr of SEED_TEACHERS) {
      batch.set(doc(db, 'teachers', tr.id), {
        name: tr.name,
        subject: tr.subject,
        homeClassId: tr.homeClassId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'teacherContacts', tr.id), {
        teacherId: tr.id,
        phone: tr.phone,
        updatedAt: serverTimestamp(),
      });
    }

    for (const cls of SEED_CLASSES) {
      batch.set(doc(db, 'classes', cls.id), {
        level: cls.level,
        grade: cls.grade,
        section: cls.section,
        shift: cls.shift,
        teacherId: cls.teacherId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const st of SEED_STUDENTS) {
      batch.set(doc(db, 'students', st.id), {
        code: st.code,
        fullName: st.fullName,
        gender: st.gender,
        birthDate: st.birthDate,
        classId: st.classId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'studentGuardians', st.id), {
        studentId: st.id,
        guardianName: st.guardianName,
        guardianPhone: st.guardianPhone,
        updatedAt: serverTimestamp(),
      });
    }

    for (const sheet of SEED_EXAMS) {
      batch.set(doc(db, 'exams', sheet.id), {
        title: sheet.title,
        classId: sheet.classId,
        status: sheet.status,
        date: sheet.date,
        columns: sheet.columns,
        marks: sheet.marks,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const an of SEED_ANNOUNCEMENTS) {
      batch.set(doc(db, 'announcements', an.id), {
        title: an.title,
        body: an.body,
        date: an.date,
        author: an.author,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }

    for (const rem of SEED_EXAM_REMINDERS) {
      const payload: Record<string, unknown> = {
        title: rem.title.slice(0, 140),
        subject: rem.subject.slice(0, 80),
        examType: rem.examType,
        classId: rem.classId,
        date: rem.date,
        startTime: rem.startTime,
        published: rem.published,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (rem.endTime) payload.endTime = rem.endTime;
      if (rem.room) payload.room = rem.room.slice(0, 100);
      if (rem.notes) payload.notes = rem.notes.slice(0, 600);
      batch.set(doc(db, 'examReminders', rem.id), payload);
    }

    for (const acc of SEED_ACCOUNTS) {
      const slug = acc.name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
      batch.set(doc(db, 'accounts', acc.id), {
        type: acc.type,
        personId: acc.personId,
        name: acc.name,
        contextLabel: acc.contextLabel,
        email: `${slug}@fatugaschool.edu`,
        username: acc.username,
        status: acc.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const slot of SEED_TEACHER_SCHEDULES) {
      const slotPayload: Record<string, unknown> = {
        teacherId: slot.teacherId,
        day: slot.day,
        period: slot.period,
        classId: slot.classId,
        subject: slot.subject.slice(0, 80),
        updatedAt: serverTimestamp(),
      };
      if (slot.room) slotPayload.room = slot.room.slice(0, 80);
      if (slot.notes) slotPayload.notes = slot.notes.slice(0, 300);
      batch.set(doc(db, 'teacherSchedules', slot.id), slotPayload);
    }

    await batch.commit();

    // Attendance + Teacher Attendance batch (kept separate to stay well below 500-op batch cap)
    const attBatch = writeBatch(db);
    for (const w of WEEKS) {
      for (const tr of SEED_TEACHERS) {
        const tKey = `${w.id}__${tr.id}`;
        const tRow = SEED_TEACHER_ATTENDANCE[tKey];
        if (!tRow) continue;
        attBatch.set(doc(db, 'teacherAttendance', tKey), {
          weekId: w.id,
          teacherId: tr.id,
          Mon: tRow.Mon,
          Tue: tRow.Tue,
          Wed: tRow.Wed,
          Thu: tRow.Thu,
          Fri: tRow.Fri,
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
      }
      for (const st of SEED_STUDENTS) {
        const key = `${w.id}__${st.id}`;
        const row = SEED_ATTENDANCE[key];
        if (!row) continue;
        attBatch.set(doc(db, 'attendance', key), {
          weekId: w.id,
          studentId: st.id,
          classId: st.classId,
          Mon: row.Mon,
          Tue: row.Tue,
          Wed: row.Wed,
          Thu: row.Thu,
          Fri: row.Fri,
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await attBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed');
  }
}

export async function saveClass(cls: ClassItem): Promise<void> {
  try {
    await setDoc(doc(db, 'classes', cls.id), {
      level: cls.level,
      grade: cls.grade.slice(0, 40),
      section: cls.section.slice(0, 10),
      shift: cls.shift,
      teacherId: cls.teacherId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `classes/${cls.id}`);
  }
}

export async function updateClass(cls: ClassItem): Promise<void> {
  try {
    await updateDoc(doc(db, 'classes', cls.id), {
      level: cls.level,
      grade: cls.grade.slice(0, 40),
      section: cls.section.slice(0, 10),
      shift: cls.shift,
      teacherId: cls.teacherId,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `classes/${cls.id}`);
  }
}

export async function deleteClass(classId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'classes', classId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `classes/${classId}`);
  }
}

export async function saveStudent(student: Student): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'students', student.id), {
      code: student.code.slice(0, 24),
      fullName: student.fullName.slice(0, 120),
      gender: student.gender,
      birthDate: student.birthDate,
      classId: student.classId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'studentGuardians', student.id), {
      studentId: student.id,
      guardianName: (student.guardianName || 'Guardian').slice(0, 120),
      guardianPhone: (student.guardianPhone || '+252 61 000 0000').slice(0, 32),
      updatedAt: serverTimestamp(),
    });
    for (const w of WEEKS) {
      batch.set(doc(db, 'attendance', `${w.id}__${student.id}`), {
        weekId: w.id,
        studentId: student.id,
        classId: student.classId,
        Mon: 'P',
        Tue: 'P',
        Wed: 'P',
        Thu: 'P',
        Fri: 'P',
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `students/${student.id}`);
  }
}

export async function saveAttendanceDay(
  weekId: string,
  studentId: string,
  classId: string,
  row: Record<WeekdayKey, AttendanceStatus>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const recordId = `${weekId}__${studentId}`;
  try {
    await setDoc(
      doc(db, 'attendance', recordId),
      {
        weekId,
        studentId,
        classId,
        Mon: row.Mon,
        Tue: row.Tue,
        Wed: row.Wed,
        Thu: row.Thu,
        Fri: row.Fri,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `attendance/${recordId}`);
  }
}

export async function saveExamSheet(sheet: ExamSheet, isNew = false): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    if (isNew) {
      await setDoc(doc(db, 'exams', sheet.id), {
        title: sheet.title.slice(0, 80),
        classId: sheet.classId,
        status: sheet.status,
        date: sheet.date,
        columns: sheet.columns.slice(0, 20),
        marks: sheet.marks,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'exams', sheet.id), {
        title: sheet.title.slice(0, 80),
        status: sheet.status,
        columns: sheet.columns.slice(0, 20),
        marks: sheet.marks,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `exams/${sheet.id}`
    );
  }
}

export async function saveAccountDirectory(account: Account, email: string): Promise<void> {
  try {
    await setDoc(doc(db, 'accounts', account.id), {
      type: account.type,
      personId: account.personId,
      name: account.name.slice(0, 120),
      contextLabel: account.contextLabel.slice(0, 80),
      email: email.slice(0, 160),
      username: account.username,
      status: account.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `accounts/${account.id}`);
  }
}

export async function updateAccountDirectoryStatus(
  accountId: string,
  status: 'active' | 'disabled'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'accounts', accountId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `accounts/${accountId}`);
  }
}

export async function saveExamReminder(reminder: ExamReminder, isNew = false): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const payload: Record<string, unknown> = {
    title: reminder.title.trim().slice(0, 140),
    subject: reminder.subject.trim().slice(0, 80),
    examType: reminder.examType,
    classId: reminder.classId || 'all',
    date: reminder.date,
    startTime: reminder.startTime,
    published: reminder.published,
    updatedAt: serverTimestamp(),
  };
  if (reminder.endTime && /^\d{2}:\d{2}$/.test(reminder.endTime)) {
    payload.endTime = reminder.endTime;
  }
  if (reminder.room && reminder.room.trim()) {
    payload.room = reminder.room.trim().slice(0, 100);
  }
  if (reminder.notes && reminder.notes.trim()) {
    payload.notes = reminder.notes.trim().slice(0, 600);
  }
  try {
    if (isNew) {
      await setDoc(doc(db, 'examReminders', reminder.id), {
        ...payload,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'examReminders', reminder.id), payload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `examReminders/${reminder.id}`
    );
  }
}

export async function deleteExamReminder(reminderId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'examReminders', reminderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `examReminders/${reminderId}`);
  }
}

export async function saveTeacher(teacher: Teacher): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'teachers', teacher.id), {
      name: teacher.name.trim().slice(0, 120),
      subject: teacher.subject.trim().slice(0, 80),
      homeClassId: teacher.homeClassId || 'c10a',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'teacherContacts', teacher.id), {
      teacherId: teacher.id,
      phone: (teacher.phone || '+252 61 000 0000').trim().slice(0, 32),
      updatedAt: serverTimestamp(),
    });
    for (const w of WEEKS) {
      batch.set(doc(db, 'teacherAttendance', `${w.id}__${teacher.id}`), {
        weekId: w.id,
        teacherId: teacher.id,
        Mon: 'P',
        Tue: 'P',
        Wed: 'P',
        Thu: 'P',
        Fri: 'P',
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `teachers/${teacher.id}`);
  }
}

export async function saveTeacherScheduleSlot(slot: TeacherScheduleSlot): Promise<void> {
  const payload: Record<string, unknown> = {
    teacherId: slot.teacherId,
    day: slot.day,
    period: slot.period,
    classId: slot.classId,
    subject: slot.subject.trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };
  if (slot.room && slot.room.trim()) {
    payload.room = slot.room.trim().slice(0, 80);
  }
  if (slot.notes && slot.notes.trim()) {
    payload.notes = slot.notes.trim().slice(0, 300);
  }
  try {
    await setDoc(doc(db, 'teacherSchedules', slot.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `teacherSchedules/${slot.id}`);
  }
}

export async function deleteTeacherScheduleSlot(slotId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'teacherSchedules', slotId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `teacherSchedules/${slotId}`);
  }
}

export async function saveTeacherAttendanceDay(
  weekId: string,
  teacherId: string,
  row: Record<WeekdayKey, AttendanceStatus>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const recordId = `${weekId}__${teacherId}`;
  try {
    await setDoc(
      doc(db, 'teacherAttendance', recordId),
      {
        weekId,
        teacherId,
        Mon: row.Mon,
        Tue: row.Tue,
        Wed: row.Wed,
        Thu: row.Thu,
        Fri: row.Fri,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `teacherAttendance/${recordId}`);
  }
}


